// The band a level must meet (BRIEF §5 "Vlnovitá obtížnost"): bands.json for the port's band group and tier, with
// the concessions written in the level applied. Shared by the generator and `levels:verify`.

import type { Bands, Concession, Port, Range, Tier } from '../../src/content/types.ts'

/** Concession 3 widens both P bounds by this much, never below `P_FLOOR`. */
const P_WIDENING = 0.05
const P_FLOOR = 0.001
/** The standard queue has 5 places; a certified level is winnable with at most 4 of them occupied. */
export const TARGET_OCCUPANCY_MAX = 4

export interface Band {
  k: Range
  p: Range
  cars: Required<Range>
  minSolutions: number
  /** Number of one-way lanes, after concession 5. */
  oneway: Required<Range>
}

/** Concession 5 lowers both bounds of the one-way lane count by 1; it only applies when the minimum stays at least 1. */
export const onewayConcessionApplies = (bands: Bands, tier: Tier): boolean => bands.mechanicCounts.oneway[tier].min > 1

export function tierBand(bands: Bands, port: Port, tier: Tier, concessions: readonly Concession[]): Band {
  const band = bands.bands[port.bands].tiers[tier]
  const widen = concessions.filter((step) => step === 3).length * P_WIDENING
  const p: Range = {}
  // Rounded, so that 0.2 + 0.05 + 0.05 is the bound 0.3 and not a binary neighbour of it.
  const round = (bound: number) => Math.round(bound * 1e9) / 1e9
  if (band.p.min !== undefined) p.min = Math.max(P_FLOOR, round(band.p.min - widen))
  if (band.p.max !== undefined) p.max = Math.min(1, round(band.p.max + widen))
  const fewerOneWays = concessions.includes(5) ? 1 : 0
  const { min, max } = bands.mechanicCounts.oneway[tier]
  return { k: band.k, p, cars: band.cars, minSolutions: band.minSolutions, oneway: { min: min - fewerOneWays, max: max - fewerOneWays } }
}

const inRange = (value: number, { min, max }: Range) => (min === undefined || value >= min) && (max === undefined || value <= max)

export interface MeasuredLevel {
  cars: number
  /** One-way lanes of the level, 0 without them. */
  oneway: number
  p: number
  k: number
  solutions: bigint
  targetOccupancy: number
}

/** Why the measured level is outside the band, empty when it fits. */
export function bandProblems(measured: MeasuredLevel, band: Band): string[] {
  const problems: string[] = []
  const show = ({ min, max }: Range) => `${min ?? '…'}–${max ?? '…'}`
  if (!inRange(measured.cars, band.cars)) problems.push(`${measured.cars} cars, band ${show(band.cars)}`)
  if (measured.oneway > 0 && !inRange(measured.oneway, band.oneway)) {
    problems.push(`${measured.oneway} one-way lanes, band ${show(band.oneway)}`)
  }
  if (!inRange(measured.p, band.p)) problems.push(`P ${measured.p}, band ${show(band.p)}`)
  if (!inRange(measured.k, band.k)) problems.push(`K ${measured.k}, band ${show(band.k)}`)
  if (measured.solutions < BigInt(band.minSolutions)) problems.push(`${measured.solutions} solutions, at least ${band.minSolutions}`)
  if (measured.targetOccupancy > TARGET_OCCUPANCY_MAX) {
    problems.push(`target occupancy ${measured.targetOccupancy}, at most ${TARGET_OCCUPANCY_MAX}`)
  }
  return problems
}
