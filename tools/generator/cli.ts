// `npm run levels:generate -- --port <portId> [--level 3,5]`: generates the port's levels in ascending order and
// writes each file as soon as it is accepted. Levels without a `seed` are fixed (PROTOTYPE.md) and stay untouched.

import { parseArgs } from 'node:util'
import { campaignLevelNumber, tierAt } from '../../src/content/load.ts'
import type { Level } from '../../src/content/types.ts'
import { diskContent } from '../economy/diskContent.ts'
import { exploreLevel } from '../solver/explore.ts'
import { fingerprint } from '../solver/fingerprint.ts'
import { candidateIndexOf } from './candidate.ts'
import { generateLevel } from './generate.ts'
import { readStoredLevels, writeLevel } from './levelFiles.ts'

const { values } = parseArgs({ options: { port: { type: 'string' }, level: { type: 'string' } } })
const content = diskContent()
const entry = content.ports.find(({ port }) => port.id === values.port)
if (!entry) throw new Error(`--port must be one of ${content.ports.map(({ port }) => port.id).join(', ')}`)
const { port } = entry
const numbers = values.level
  ? values.level.split(',').map(Number)
  : Array.from({ length: content.levelsPerPort }, (_, index) => index + 1)

const stored = readStoredLevels()
const own = new Map(stored.filter((file) => file.portId === port.id).map((file) => [file.levelNumber, file.level as Level]))
const fixed = new Set([...own].filter(([, level]) => level.seed === undefined).map(([number]) => number))
const toGenerate = numbers.filter((number) => !fixed.has(number)).sort((a, b) => a - b)
const fingerprints = new Set(
  stored
    .filter((file) => file.portId !== port.id || !toGenerate.includes(file.levelNumber))
    .map((file) => fingerprint(file.level as Level)),
)

const pOf = (level: Level) => level.metrics?.p ?? (exploreLevel(level)?.root.p as number)

for (const levelNumber of toGenerate) {
  const tier = tierAt(content.bands, port, levelNumber)
  const campaignNumber = campaignLevelNumber(content, port.id, levelNumber)
  let previousHardP: number | null = null
  for (let earlier = levelNumber - 1; earlier >= 1 && tier === 'relax'; earlier--) {
    if (tierAt(content.bands, port, earlier) !== 'hard') continue
    const hard = own.get(earlier)
    if (!hard) throw new Error(`level ${campaignNumber}: generate the hard level ${earlier} of ${port.id} first`)
    previousHardP = pOf(hard)
    break
  }
  const started = performance.now()
  const { level, tried } = generateLevel({ port, bands: content.bands, tier, campaignNumber, fingerprints, previousHardP })
  writeLevel(port.id, levelNumber, level)
  own.set(levelNumber, level)
  fingerprints.add(fingerprint(level))
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  process.stdout.write(
    `${port.id} ${levelNumber} (${campaignNumber}) ${tier}: candidate ${candidateIndexOf(campaignNumber, level.seed as number)}, ` +
      `tried ${tried}, concessions ${level.concessions?.join(',') ?? '-'}, P ${level.metrics?.p.toFixed(4)}, K ${level.metrics?.k}, ${seconds} s\n`,
  )
}
