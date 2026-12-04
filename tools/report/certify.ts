// Certification of one stored level (BRIEF §5 "Certifikace v CI"): the solver measures it again and the result
// must equal its metadata and fit the band of its tier (with its one-way lane count) after the concessions written in it.

import { tierAt } from '../../src/content/load.ts'
import type { Bands, Level, Port } from '../../src/content/types.ts'
import { bandProblems, tierBand } from '../generator/band.ts'
import { countRiskyStates, exactP, exploreLevel, formatFraction, fractionValue, sampleOrder } from '../solver/explore.ts'
import { fingerprint } from '../solver/fingerprint.ts'
import { idleMechanics } from '../solver/influence.ts'

export interface CertifyInput {
  port: Port
  bands: Bands
  levelNumber: number
  /** Already validated against the schema and the port (`Content.loadLevel`). */
  level: Level
}

export interface Certificate {
  problems: string[]
  fingerprint: string
  /** Measured again; `null` above the state limit. */
  measured: {
    p: number
    fraction: string
    k: number
    solutions: string
    targetOccupancy: number
    states: number
    riskyStates: number
    sampleOrder: number[]
  } | null
}

export function certifyLevel({ port, bands, levelNumber, level }: CertifyInput): Certificate {
  const problems: string[] = []
  const tier = tierAt(bands, port, levelNumber)
  if (level.tier !== tier) problems.push(`tier ${level.tier ?? 'missing'}, position ${levelNumber} of the rhythm is ${tier}`)
  const exploration = exploreLevel(level)
  if (!exploration) return { problems: [...problems, 'more states than the solver limit'], fingerprint: fingerprint(level), measured: null }
  const { root } = exploration
  const fraction = exactP(root)
  const measured = {
    p: fractionValue(fraction),
    fraction: formatFraction(fraction),
    k: root.k,
    solutions: root.solutions.toString(),
    targetOccupancy: root.peak,
    states: exploration.states,
    riskyStates: countRiskyStates(root),
    sampleOrder: sampleOrder(root) ?? [],
  }
  if (root.solutions === 0n) problems.push('no winning order')
  const metrics = level.metrics
  if (!metrics) problems.push('metrics missing')
  else {
    for (const key of ['p', 'k', 'solutions', 'targetOccupancy'] as const) {
      if (metrics[key] !== measured[key]) problems.push(`metrics.${key} ${metrics[key]}, measured ${measured[key]}`)
    }
  }
  const band = tierBand(bands, port, tier, level.concessions ?? [])
  problems.push(...bandProblems({ ...measured, cars: level.cars.length, oneway: level.oneway?.length ?? 0, solutions: root.solutions }, band))
  if (root.solutions > 0n) {
    const idle = idleMechanics(level, exploration, tier)
    if (idle.length > 0) problems.push(`mechanics without effect: ${idle.join(', ')}`)
  }
  return { problems, fingerprint: fingerprint(level), measured }
}
