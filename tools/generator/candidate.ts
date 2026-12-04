// One generator candidate (BRIEF §5 "Generátor"): a level built from the port and band parameters and a single
// seeded xorshift32 stream. The order of the draws is part of the content: changing it changes every level.

import {
  COLOR_IDS,
  DIRECTIONS,
  type Bands,
  type CarData,
  type ColorId,
  type FerryData,
  type GateData,
  type Level,
  type Mechanic,
  type OneWayData,
  type Port,
  type Tier,
} from '../../src/content/types.ts'
import { validateLevel } from '../../src/content/validate.ts'
import { compileRules, hasClearPath, startBoard } from '../../src/game/logic/rules.ts'
import { fisherYates, xorshift32 } from '../../src/game/logic/random.ts'

const SEED_BASE = 20261126
const SEED_LEVEL_STEP = 65537
const GRID_MIN = 2
const GRID_MAX = 6
/** At most this many cells beyond the vehicles and the gate and one-way cells. */
const SPARE_CELLS_MAX = 3
const EXTRA_FERRIES_MAX = 4
const FERRIES_TOTAL = 14
const FERRIES_PER_BERTH = 7
const CAPACITY_MAX = 4
const ICE_MAX = 3

/** Port colour group of each tier (BRIEF §5 `port.json`): lessons use the normal count, hard levels the hard one. */
export const COLOR_GROUP: Record<Tier, keyof Port['colors']> = {
  teach: 'normal',
  relax: 'relax',
  normal: 'normal',
  hard: 'hard',
  final: 'hard',
}

/** Seed of a candidate: `(20261126 + levelNumber * 65537 + candidateIndex) >>> 0`, a zero seed becomes 1. */
export const candidateSeed = (campaignNumber: number, candidateIndex: number): number =>
  (SEED_BASE + campaignNumber * SEED_LEVEL_STEP + candidateIndex) >>> 0 || 1

export const candidateIndexOf = (campaignNumber: number, seed: number): number =>
  (seed - SEED_BASE - campaignNumber * SEED_LEVEL_STEP) >>> 0

export interface LevelTarget {
  port: Port
  bands: Bands
  tier: Tier
  /** Number of the level in the campaign (seeds). */
  campaignNumber: number
}

/** Generator fallbacks that change the candidates themselves (BRIEF §5 steps 2 and 4). */
export interface CandidateOptions {
  fewerColors: boolean
  fewerKinds: boolean
}

/** Number of mechanic kinds (vans excluded) of the tier, capped by what the port has. */
export function mechanicKinds(target: LevelTarget, fewerKinds: boolean): number {
  const others = target.port.mechanics.filter((mechanic) => mechanic !== 'vans').length
  const kinds = Math.min(target.bands.mechanicKinds[target.tier], others)
  return fewerKinds ? Math.max(1, kinds - 1) : kinds
}

interface Ferry {
  color: ColorId
  capacity: number
  /** Car units of its colour that the ferry takes: the capacity, or for a tide ferry possibly the low capacity. */
  units: number
  pair: string | null
  low: number | null
  van: boolean
}

/** The candidate level with its generator metadata except metrics, or `null` when the draws cannot make one. */
export function buildCandidate(target: LevelTarget, candidateIndex: number, options: CandidateOptions): Level | null {
  const { port, bands, tier } = target
  const seed = candidateSeed(target.campaignNumber, candidateIndex)
  const next = xorshift32(seed)
  const between = (min: number, max: number) => min + (next() % (max - min + 1))
  const choose = <T>(items: readonly T[], count: number): T[] | null =>
    items.length < count ? null : fisherYates(items, next).slice(0, count)

  // Mechanic kinds: the port's own order shuffled, the first k, the new mechanic always among them.
  const others = port.mechanics.filter((mechanic) => mechanic !== 'vans')
  const kinds = mechanicKinds(target, options.fewerKinds)
  const selected = fisherYates(others, next).slice(0, kinds)
  if (port.newMechanic !== null && port.newMechanic !== 'vans' && kinds > 0 && !selected.includes(port.newMechanic)) {
    selected[kinds - 1] = port.newMechanic
  }
  // A car only drives along its arrow, so a one-way lane acts only on a switch car (decision of 4 Dec 2026): a level
  // with one-way lanes gets switches as a helper beyond its kinds. The extra draw comes last, so candidates without
  // this case stay as they were.
  if (selected.includes('oneway') && !selected.includes('switches') && port.mechanics.includes('switches')) {
    selected.push('switches')
  }
  const count = new Map<Mechanic, number>()
  for (const mechanic of [...(port.mechanics.includes('vans') ? (['vans'] as const) : []), ...selected]) {
    const range = bands.mechanicCounts[mechanic][tier]
    count.set(mechanic, between(range.min, range.max))
  }
  const has = (mechanic: Mechanic) => count.get(mechanic) ?? 0

  // Ferries: one per colour, 0–4 repeated colours, shuffled, split between the berths.
  const colors = port.colors[COLOR_GROUP[tier]] - (options.fewerColors ? 1 : 0)
  const palette = COLOR_IDS.slice(0, colors)
  const total = Math.min(FERRIES_TOTAL, colors + between(0, EXTRA_FERRIES_MAX))
  const ferryColors = fisherYates([...palette, ...Array.from({ length: total - colors }, () => palette[next() % colors])], next)
  const left = between(Math.max(1, total - FERRIES_PER_BERTH), Math.min(FERRIES_PER_BERTH, total - 1))
  const ferries: Ferry[] = ferryColors.map((color) => {
    const capacity = between(1, CAPACITY_MAX)
    return { color, capacity, units: capacity, pair: null, low: null, van: false }
  })

  // Pairs: one ferry on each berth with the same code.
  const pairLeft = choose(ferries.slice(0, left), has('pairs'))
  const pairRight = choose(ferries.slice(left), has('pairs'))
  if (!pairLeft || !pairRight) return null
  pairLeft.forEach((ferry, index) => {
    const code = String.fromCharCode(65 + index)
    ferry.pair = code
    pairRight[index].pair = code
  })

  // Tide ferries: a low capacity 1–2 below, and the colour's cars fill either capacity.
  const period = between(2, 3)
  const tideFerries = choose(ferries.filter((ferry) => ferry.capacity >= 2), has('tide'))
  if (!tideFerries) return null
  for (const ferry of tideFerries) {
    ferry.low = ferry.capacity - between(1, Math.min(2, ferry.capacity - 1))
    if (next() % 2 === 1) ferry.units = ferry.low
  }

  // Vans: different ferries of capacity 2 or more, each takes one van instead of two one-place cars.
  const vanFerries = choose(ferries.filter((ferry) => ferry.low === null && ferry.capacity >= 2), has('vans'))
  if (!vanFerries) return null
  for (const ferry of vanFerries) ferry.van = true

  // Capacities move one by one until the number of vehicles is in the band of the tier.
  const band = bands.bands[port.bands].tiers[tier].cars
  const vehicles = () => ferries.reduce((sum, ferry) => sum + ferry.units, 0) - vanFerries.length
  const adjustable = ferries.filter((ferry) => ferry.low === null)
  while (vehicles() > band.max || vehicles() < band.min) {
    const lower = vehicles() > band.max
    const options = adjustable.filter((ferry) => (lower ? ferry.capacity > (ferry.van ? 2 : 1) : ferry.capacity < CAPACITY_MAX))
    if (options.length === 0) return null
    const ferry = options[next() % options.length]
    ferry.capacity += lower ? -1 : 1
    ferry.units = ferry.capacity
  }

  // Vehicles in a shuffled ID order, then cells: vehicles first, gate cells, one-way cells.
  const fleet = fisherYates(
    ferries.flatMap((ferry) => [
      ...(ferry.van ? [{ color: ferry.color, size: 2 as const }] : []),
      ...Array.from({ length: ferry.units - (ferry.van ? 2 : 0) }, () => ({ color: ferry.color, size: 1 as const })),
    ]),
    next,
  )
  const needed = fleet.length + has('gates') + has('oneway')
  const grids: [number, number][] = []
  for (let width = GRID_MIN; width <= GRID_MAX; width++) {
    for (let height = GRID_MIN; height <= GRID_MAX; height++) {
      if (width * height >= needed && width * height <= needed + SPARE_CELLS_MAX) grids.push([width, height])
    }
  }
  if (grids.length === 0) return null
  const [width, height] = grids[next() % grids.length]
  const cells = fisherYates(
    Array.from({ length: width * height }, (_, index) => [index % width, Math.floor(index / width)] as const),
    next,
  )
  const cars: CarData[] = fleet.map(({ color, size }, id) => [...cells[id], DIRECTIONS[next() % 4], color, size])
  const gates: GateData[] = cells
    .slice(fleet.length, fleet.length + has('gates'))
    .map(([x, y]) => [x, y, (next() % 2) as 0 | 1, (next() % 2) as 0 | 1])
  const oneway: OneWayData[] = cells
    .slice(fleet.length + has('gates'), needed)
    .map(([x, y]) => [x, y, DIRECTIONS[next() % 4]])

  const carIds = cars.map((_, id) => id)
  const switchCars = choose(carIds, has('switches'))
  const iceCars = choose(carIds, has('ice'))
  if (!switchCars || !iceCars) return null
  const switches = Object.fromEntries(switchCars.sort((a, b) => a - b).map((id) => [String(id), (next() % 2) as 0 | 1]))
  const ice = Object.fromEntries(iceCars.sort((a, b) => a - b).map((id) => [String(id), between(1, ICE_MAX)]))

  const berths: Level['berths'] = [ferries.slice(0, left).map(ferryData), ferries.slice(left).map(ferryData)]
  const level: Level = { grid: [width, height], cars, berths }
  if (has('gates')) level.gates = gates
  if (has('switches')) level.switches = switches
  if (has('tarp')) {
    // A covered car must not have a free way out at the start.
    const atStart: Level = has('oneway') ? { ...level, oneway } : level
    const rules = compileRules(atStart)
    const board = startBoard(rules, atStart)
    const tarps = choose(carIds.filter((id) => !hasClearPath(rules, board, id)), has('tarp'))
    if (!tarps) return null
    level.tarps = tarps.sort((a, b) => a - b)
  }
  if (has('ice')) level.ice = ice
  if (has('tide')) level.tide = { period: period as 2 | 3 }
  if (has('oneway')) level.oneway = oneway
  level.tier = tier
  level.seed = seed
  const checked: Level = options.fewerColors ? { ...level, concessions: [2] } : level
  return validateLevel(checked, 'candidate', { port }).length === 0 ? level : null
}

function ferryData(ferry: Ferry): FerryData {
  if (ferry.low !== null) return [ferry.color, ferry.capacity, ferry.pair, ferry.low]
  return ferry.pair === null ? [ferry.color, ferry.capacity] : [ferry.color, ferry.capacity, ferry.pair]
}
