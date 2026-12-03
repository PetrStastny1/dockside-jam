// Builds the validated campaign content from the raw modules that `import.meta.glob` finds (src/content/index.ts).
// Tests pass the same shape read from disk or from fixtures, so a new port folder needs no code change.

import type { Bands, CampaignPort, Content, Economy, Fleet, Level, Port, Tier } from './types.ts'
import { validateBands, validateCampaign, validateEconomy, validateFleet, validateLevel, validatePort } from './validate.ts'

export interface ContentModules {
  campaign: unknown
  /** Eager glob of `./ports/*\/port.json`, keyed by that relative path. */
  ports: Record<string, unknown>
  /** Lazy glob of `./ports/*\/levels/*.json`, keyed by that relative path. */
  levels: Record<string, () => Promise<unknown>>
  economy: unknown
  bands: unknown
  fleet: unknown
}

export interface LoadOptions {
  /** Every port must have a level file for each position of its rhythm. Off until the levels exist (WP04). */
  requireAllLevels: boolean
}

export class ContentError extends Error {
  readonly problems: readonly string[]

  constructor(problems: readonly string[]) {
    super(`Invalid content:\n${problems.join('\n')}`)
    this.name = 'ContentError'
    this.problems = problems
  }
}

const PORT_PATH = /^\.\/ports\/([^/]+)\/port\.json$/
const LEVEL_PATH = /^\.\/ports\/([^/]+)\/levels\/([^/]+)$/
const LEVEL_FILE = /^(\d{2})\.json$/

/** Key of a level in the profile and in reward `sourceId`s. */
export const levelKey = (portId: string, levelNumber: number) => `${portId}:${levelNumber}`

/** Level number shown to the player and used in seeds: `(portIndex − 1) × levelsPerPort + levelNumber`. */
export function campaignLevelNumber(content: Pick<Content, 'ports' | 'levelsPerPort'>, portId: string, levelNumber: number): number {
  const entry = content.ports.find((candidate) => candidate.port.id === portId)
  if (!entry) throw new RangeError(`Unknown port ${portId}`)
  return (entry.index - 1) * content.levelsPerPort + levelNumber
}

/**
 * Tier of a level position (1-based). A `teach` position of the default rhythm in a port without a new mechanic
 * is a breather; a band's own rhythm is taken as written.
 */
export function tierAt(bands: Bands, port: Port, levelNumber: number): Tier {
  const band = bands.bands[port.bands]
  const tier = (band.rhythm ?? bands.rhythm)[levelNumber - 1]
  if (tier === undefined) throw new RangeError(`${port.id} has no level ${levelNumber}`)
  return tier === 'teach' && !band.rhythm && port.newMechanic === null ? 'relax' : tier
}

export function loadContent(modules: ContentModules, options: LoadOptions): Content {
  const problems = [
    ...validateCampaign(modules.campaign),
    ...validateEconomy(modules.economy),
    ...validateBands(modules.bands),
    ...validateFleet(modules.fleet),
  ]
  if (problems.length > 0) throw new ContentError(problems)
  const campaign = modules.campaign as string[]
  const economy = modules.economy as Economy
  const bands = modules.bands as Bands
  const fleet = modules.fleet as Fleet
  const levelsPerPort = bands.rhythm.length

  const portsById = new Map<string, unknown>()
  for (const [path, port] of Object.entries(modules.ports)) {
    const folder = PORT_PATH.exec(path)?.[1]
    if (folder === undefined) problems.push(`${path}: not a port file`)
    else portsById.set(folder, port)
  }
  for (const folder of portsById.keys()) {
    if (!campaign.includes(folder)) problems.push(`ports/${folder}: missing in campaign.json`)
  }

  const levelLoaders = new Map<string, () => Promise<unknown>>()
  const levelNumbers = new Map<string, number[]>()
  for (const [path, loader] of Object.entries(modules.levels)) {
    const [, folder, file] = LEVEL_PATH.exec(path) ?? []
    const levelNumber = Number(LEVEL_FILE.exec(file ?? '')?.[1])
    if (folder === undefined || !(levelNumber >= 1 && levelNumber <= levelsPerPort)) {
      problems.push(`${path}: level files are named 01.json–${String(levelsPerPort).padStart(2, '0')}.json`)
      continue
    }
    if (!portsById.has(folder)) problems.push(`${path}: the port has no port.json`)
    levelLoaders.set(levelKey(folder, levelNumber), loader)
    levelNumbers.set(folder, [...(levelNumbers.get(folder) ?? []), levelNumber])
  }

  const ports: CampaignPort[] = []
  campaign.forEach((portId, index) => {
    if (!portsById.has(portId)) {
      problems.push(`campaign.json: port "${portId}" has no ports/${portId}/port.json`)
      return
    }
    const portProblems = validatePort(portsById.get(portId), portId)
    problems.push(...portProblems)
    const numbers = (levelNumbers.get(portId) ?? []).sort((a, b) => a - b)
    if (options.requireAllLevels && numbers.length !== levelsPerPort) {
      problems.push(`ports/${portId}/levels: must have exactly ${levelsPerPort} levels, has ${numbers.length}`)
    }
    if (portProblems.length === 0) ports.push({ port: portsById.get(portId) as Port, index: index + 1, levelNumbers: numbers })
  })

  const skinIds = [...fleet.skins.map((skin) => skin.id), ...ports.map(({ port }) => port.ferrySkin.id)]
  const duplicateSkins = skinIds.filter((id, index) => skinIds.indexOf(id) !== index)
  if (duplicateSkins.length > 0) problems.push(`ferry skins: duplicate ids ${duplicateSkins.join(', ')}`)
  const grantedSkins = [
    ...economy.login.days.flatMap((day) => (day.firstCycleSkin ? [day.firstCycleSkin] : [])),
    ...economy.offers.flatMap((offer) => offer.grant.skins),
  ]
  for (const id of grantedSkins) if (!skinIds.includes(id)) problems.push(`economy.json: skin "${id}" does not exist`)
  for (const level of economy.chests.port.levels) {
    if (level > levelsPerPort) problems.push(`economy.json chests.port.levels: ${level} is beyond the ${levelsPerPort} levels of a port`)
  }
  if (problems.length > 0) throw new ContentError(problems)

  return {
    ports,
    levelsPerPort,
    economy,
    bands,
    fleet,
    async loadLevel(portId, levelNumber) {
      const key = levelKey(portId, levelNumber)
      const loader = levelLoaders.get(key)
      const entry = ports.find((candidate) => candidate.port.id === portId)
      if (!loader || !entry) throw new ContentError([`level ${key} does not exist`])
      const level = await loader()
      const levelProblems = validateLevel(level, `level ${key}`, { port: entry.port })
      if (levelProblems.length > 0) throw new ContentError(levelProblems)
      return level as Level
    },
  }
}
