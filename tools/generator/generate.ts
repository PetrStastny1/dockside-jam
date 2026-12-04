// Generation of one level (BRIEF §5 "Generátor"): the first candidate that fits the band of its tier, with the
// concessions 1–5 applied in order when none does.

import type { Concession, Level, LevelMetrics } from '../../src/content/types.ts'
import { compileRules, startBoard } from '../../src/game/logic/rules.ts'
import { solve } from '../../src/game/logic/solver.ts'
import { exactP, exploreLevel, fractionValue, STATE_LIMIT } from '../solver/explore.ts'
import { fingerprint } from '../solver/fingerprint.ts'
import { idleMechanics } from '../solver/influence.ts'
import { bandProblems, onewayConcessionApplies, tierBand, type MeasuredLevel } from './band.ts'
import { buildCandidate, mechanicKinds, type CandidateOptions, type LevelTarget } from './candidate.ts'

const FIRST_CANDIDATES = 10_000
const ALL_CANDIDATES = 50_000

export interface GenerationInput extends LevelTarget {
  /** Fingerprints of every other level of the campaign. */
  fingerprints: ReadonlySet<string>
  /** P of the nearest earlier hard level of the port; a breather must be easier (BRIEF §5 wave). */
  previousHardP: number | null
}

export interface Generated {
  level: Level
  /** Candidates evaluated in all rounds together. */
  tried: number
}

interface Round {
  concession: Concession | null
  from: number
  to: number
  options: CandidateOptions
}

function rounds(input: LevelTarget): Round[] {
  const plain = { fewerColors: false, fewerKinds: false, fewerOneWays: false }
  const list: Round[] = [
    { concession: null, from: 0, to: FIRST_CANDIDATES, options: plain },
    { concession: 1, from: FIRST_CANDIDATES, to: ALL_CANDIDATES, options: plain },
  ]
  let options = plain
  if (input.tier === 'relax' || input.tier === 'normal') {
    options = { ...options, fewerColors: true }
    list.push({ concession: 2, from: 0, to: ALL_CANDIDATES, options })
  }
  list.push({ concession: 3, from: 0, to: ALL_CANDIDATES, options }, { concession: 3, from: 0, to: ALL_CANDIDATES, options })
  if (input.tier !== 'teach' && mechanicKinds(input, false) > 1) {
    options = { ...options, fewerKinds: true }
    list.push({ concession: 4, from: 0, to: ALL_CANDIDATES, options })
  }
  if (input.port.mechanics.includes('oneway') && onewayConcessionApplies(input.bands, input.tier)) {
    list.push({ concession: 5, from: 0, to: ALL_CANDIDATES, options: { ...options, fewerOneWays: true } })
  }
  return list
}

/** Candidates the generator evaluated for a level accepted at `index` after `concessions` (for the report). */
export function candidatesTried(target: LevelTarget, concessions: readonly Concession[], index: number): number {
  const used = rounds(target).slice(0, concessions.length + 1)
  const last = used[used.length - 1]
  return used.slice(0, -1).reduce((sum, round) => sum + round.to - round.from, 0) + index - last.from + 1
}

/** A built candidate with its metrics; `rejected` once it failed a check that no concession changes. */
interface Measured extends MeasuredLevel {
  level: Level
  rejected: boolean
}

function measure(input: GenerationInput, index: number, options: CandidateOptions): Measured | null {
  const level = buildCandidate(input, index, options)
  if (!level) return null
  // Most candidates have no winning order. The depth-first solver proves that hundreds of times faster than the
  // whole graph, and the graph of such a level has no solution either, so the result is the same.
  const rules = compileRules(level)
  if (solve(rules, startBoard(rules, level), STATE_LIMIT).result === 'none') return null
  const exploration = exploreLevel(level)
  if (!exploration || exploration.root.solutions === 0n) return null
  const { root } = exploration
  return { level, cars: level.cars.length, oneway: level.oneway?.length ?? 0, p: root.p, k: root.k, solutions: root.solutions, targetOccupancy: root.peak, rejected: false }
}

/** Throws with the level number when no candidate passes even after every concession. */
export function generateLevel(input: GenerationInput): Generated {
  const cache = new Map<string, Map<number, Measured | null>>()
  const concessions: Concession[] = []
  let tried = 0
  for (const round of rounds(input)) {
    if (round.concession !== null) concessions.push(round.concession)
    const band = tierBand(input.bands, input.port, input.tier, concessions)
    const optionsKey = `${round.options.fewerColors}:${round.options.fewerKinds}:${round.options.fewerOneWays}`
    const measured = cache.get(optionsKey) ?? new Map<number, Measured | null>()
    cache.set(optionsKey, measured)
    for (let index = round.from; index < round.to; index++) {
      tried++
      if (!measured.has(index)) measured.set(index, measure(input, index, round.options))
      const candidate = measured.get(index)
      if (!candidate || candidate.rejected || bandProblems(candidate, band).length > 0) continue
      if (input.tier === 'relax' && input.previousHardP !== null && !(candidate.p > input.previousHardP)) continue
      const exploration = exploreLevel(candidate.level)!
      const p = fractionValue(exactP(exploration.root))
      if (
        idleMechanics(candidate.level, exploration, input.tier).length > 0 ||
        input.fingerprints.has(fingerprint(candidate.level))
      ) {
        candidate.rejected = true
        continue
      }
      if (bandProblems({ ...candidate, p }, band).length > 0) continue
      const metrics: LevelMetrics = {
        p,
        k: candidate.k,
        solutions: candidate.solutions.toString(),
        targetOccupancy: candidate.targetOccupancy,
      }
      const level: Level = { ...candidate.level, metrics }
      if (concessions.length > 0) level.concessions = [...concessions]
      return { level, tried }
    }
  }
  throw new Error(`level ${input.campaignNumber} (${input.port.id} ${input.tier}): no candidate passed after all concessions`)
}
