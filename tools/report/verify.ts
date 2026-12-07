// `npm run levels:verify`: certifies every stored level of the campaign (BRIEF §5 "Certifikace v CI") in worker
// threads, checks what spans levels (unique fingerprints, the wave of P in each port) and writes
// tools/report/levels.md. Any mismatch ends with exit code 1.

import { readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { ContentError, campaignLevelNumber, loadContent, tierAt } from '../../src/content/load.ts'
import type { Content, Level } from '../../src/content/types.ts'
import { diskContentModules } from '../economy/diskContent.ts'
import { certifyLevel, type Certificate } from './certify.ts'
import { levelsReport, type ReportedLevel, type VersionOneLevel } from './levelsReport.ts'

interface Job {
  portId: string
  levelNumber: number
}

interface Result extends Job {
  level: Level | null
  certificate: Certificate | null
  problems: string[]
}

const loadDisk = (requireAllLevels: boolean): Content => loadContent(diskContentModules(), { requireAllLevels })

async function certifyJob(content: Content, { portId, levelNumber }: Job): Promise<Result> {
  const { port } = content.ports.find((entry) => entry.port.id === portId)!
  try {
    const level = await content.loadLevel(portId, levelNumber)
    const certificate = certifyLevel({ port, bands: content.bands, levelNumber, level })
    return { portId, levelNumber, level, certificate, problems: certificate.problems }
  } catch (error) {
    if (error instanceof ContentError) return { portId, levelNumber, level: null, certificate: null, problems: [...error.problems] }
    throw error
  }
}

if (!isMainThread) {
  const content = loadDisk(false)
  parentPort!.on('message', async (job: Job) => parentPort!.postMessage(await certifyJob(content, job)))
} else {
  await main()
}

async function main() {
  let content: Content
  try {
    content = loadDisk(true)
  } catch (error) {
    if (!(error instanceof ContentError)) throw error
    process.stderr.write(`${error.message}\n`)
    process.exit(1)
  }
  const started = performance.now()
  const jobs: Job[] = content.ports.flatMap(({ port }) =>
    Array.from({ length: content.levelsPerPort }, (_, index) => ({ portId: port.id, levelNumber: index + 1 })),
  )
  const results = await runInWorkers(jobs)
  const key = (job: Job) => `${job.portId}:${job.levelNumber}`
  const byKey = new Map(results.map((result) => [key(result), result]))

  // Across levels: unique fingerprints and the wave (a breather is easier than the nearest earlier hard level).
  const owners = new Map<string, string>()
  for (const job of jobs) {
    const result = byKey.get(key(job))!
    if (!result.certificate) continue
    const owner = owners.get(result.certificate.fingerprint)
    if (owner) result.problems.push(`same puzzle as ${owner} after renaming colours or mirroring`)
    else owners.set(result.certificate.fingerprint, key(job))
  }
  for (const { port } of content.ports) {
    let hardP: number | null = null
    for (let levelNumber = 1; levelNumber <= content.levelsPerPort; levelNumber++) {
      const result = byKey.get(key({ portId: port.id, levelNumber }))!
      const p = result.certificate?.measured?.p ?? null
      const tier = tierAt(content.bands, port, levelNumber)
      if (tier === 'hard') hardP = p
      if (tier === 'relax' && hardP !== null && p !== null && !(p > hardP)) {
        result.problems.push(`breather P ${p} is not above the earlier hard level's P ${hardP}`)
      }
    }
  }

  const reported: ReportedLevel[] = jobs.map((job) => {
    const result = byKey.get(key(job))!
    const { port } = content.ports.find((entry) => entry.port.id === job.portId)!
    return {
      port,
      levelNumber: job.levelNumber,
      campaignNumber: campaignLevelNumber(content, job.portId, job.levelNumber),
      tier: tierAt(content.bands, port, job.levelNumber),
      level: result.level,
      measured: result.certificate?.measured ?? null,
      problems: result.problems,
    }
  })
  const vansBefore = JSON.parse(readFileSync(new URL('./vans-v1.json', import.meta.url), 'utf8')) as Record<string, VersionOneLevel>
  writeFileSync(new URL('./levels.md', import.meta.url), levelsReport(content, reported, vansBefore))

  const failed = results.filter((result) => result.problems.length > 0)
  for (const result of failed) process.stderr.write(`${key(result)}: ${result.problems.join('; ')}\n`)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  process.stdout.write(`${results.length - failed.length}/${results.length} levels certified in ${seconds} s\n`)
  if (failed.length > 0) process.exit(1)
}

/** One worker per core takes the next level as soon as it has certified the previous one. */
async function runInWorkers(jobs: Job[]): Promise<Result[]> {
  const queue = [...jobs]
  const results: Result[] = []
  const workerCount = Math.min(availableParallelism(), jobs.length)
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      const worker = new Worker(new URL(import.meta.url))
      let pending: { resolve: (result: Result) => void; reject: (error: unknown) => void } | null = null
      worker.on('message', (result: Result) => pending?.resolve(result))
      worker.on('error', (error) => pending?.reject(error))
      try {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const next = job
          results.push(await new Promise<Result>((resolve, reject) => {
            pending = { resolve, reject }
            worker.postMessage(next)
          }))
        }
      } finally {
        await worker.terminate()
      }
    }),
  )
  return results
}
