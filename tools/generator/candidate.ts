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
  type Direction,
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
  const vans = fleet.filter(({ size }) => size === 2).length
  const needed = fleet.length + vans + has('gates') + has('oneway')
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
  const cars = placeVehicles(fleet, cells, width, height, next)
  if (!cars) return null
  const taken = new Set(cars.flatMap(carFootprint).map(([x, y]) => x + y * width))
  const freeCells = cells.filter(([x, y]) => !taken.has(x + y * width))
  const gates: GateData[] = freeCells.slice(0, has('gates')).map(([x, y]) => [x, y, (next() % 2) as 0 | 1, (next() % 2) as 0 | 1])

  const carIds = cars.map((_, id) => id)
  // A van never has a switch: turning would swing its tail into a cell that need not be free.
  const switchCars = choose(carIds.filter((id) => cars[id][4] === 1), has('switches'))
  const iceCars = choose(carIds, has('ice'))
  if (!switchCars || !iceCars) return null
  const switches = Object.fromEntries(switchCars.sort((a, b) => a - b).map((id) => [String(id), (next() % 2) as 0 | 1]))
  const ice = Object.fromEntries(iceCars.sort((a, b) => a - b).map((id) => [String(id), between(1, ICE_MAX)]))

  const berths: Level['berths'] = [ferries.slice(0, left).map(ferryData), ferries.slice(left).map(ferryData)]
  const oneway = placeOneWays(cars, switches, berths, freeCells.slice(has('gates')), has('oneway'), next)
  if (!oneway) return null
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

type Cell = readonly [number, number]

const STEP: Record<Direction, Cell> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }

/** Cells a vehicle covers: its head, and for a van the cell behind it against the arrow. */
function carFootprint([x, y, dir, , size]: CarData): Cell[] {
  const [dx, dy] = STEP[dir]
  return size === 1 ? [[x, y]] : [[x, y], [x - dx, y - dy]]
}

/**
 * Cars and vans on the shuffled cells. Vans go first, while the grid is still open: the head takes the first free
 * cell, the arrow is drawn, and when the tail behind it is outside the grid or taken the next directions clockwise
 * and then the next free cells are tried. Each car then takes the next free cell and a drawn arrow. Without vans
 * this is the earlier draw: car `id` on `cells[id]` with its arrow drawn in ID order.
 */
function placeVehicles(
  fleet: readonly { color: ColorId; size: 1 | 2 }[],
  cells: readonly Cell[],
  width: number,
  height: number,
  next: () => number,
): CarData[] | null {
  const taken = new Set<number>()
  const free = (x: number, y: number) => x >= 0 && x < width && y >= 0 && y < height && !taken.has(x + y * width)
  const cars: CarData[] = []
  const place = (id: number, car: CarData) => {
    cars[id] = car
    for (const [x, y] of carFootprint(car)) taken.add(x + y * width)
  }
  for (const [id, { color, size }] of fleet.entries()) {
    if (size === 1) continue
    const turn = next() % 4
    const fits = cells.flatMap(([x, y]) =>
      DIRECTIONS.map((_, step) => DIRECTIONS[(turn + step) % 4]).flatMap((dir): CarData[] => {
        const [dx, dy] = STEP[dir]
        return free(x, y) && free(x - dx, y - dy) ? [[x, y, dir, color, size]] : []
      }),
    )
    if (fits.length === 0) return null
    place(id, fits[0])
  }
  for (const [id, { color, size }] of fleet.entries()) {
    if (size === 2) continue
    const head = cells.find(([x, y]) => free(x, y))
    if (!head) return null
    place(id, [head[0], head[1], DIRECTIONS[next() % 4], color, size])
  }
  return cars
}

/** The direction from the car to the cell when the cell lies on one of the car's four straight paths. */
function directionTo([carX, carY]: Cell, [x, y]: Cell): Direction | null {
  if (x === carX && y !== carY) return y < carY ? 'N' : 'S'
  if (y === carY && x !== carX) return x < carX ? 'W' : 'E'
  return null
}

/**
 * One-way lanes placed on purpose (decision of 4 Dec 2026, (a)): a car only drives along its arrow, so a lane acts
 * only on a switch car. Each lane goes on the path of a drawn switch car, in one of the directions the car turns to,
 * and points another way, so it blocks the car in that direction only. It never points against a car without a
 * switch whose path crosses it, and no switch car ends up blocked in every direction it can turn to.
 */
function placeOneWays(
  cars: readonly CarData[],
  switches: Record<string, 0 | 1>,
  berths: Level['berths'],
  freeCells: readonly Cell[],
  count: number,
  next: () => number,
): OneWayData[] | null {
  const switchIds = Object.keys(switches).map(Number)
  if (count > 0 && switchIds.length === 0) return null
  // A switch car turns once per departure from its berth, so it can face at most 1 + that berth's ferries directions.
  const turns = (id: number) =>
    DIRECTIONS.slice(0, Math.min(DIRECTIONS.length, berths[switches[String(id)]].length + 1)).map(
      (_, turn) => DIRECTIONS[(DIRECTIONS.indexOf(cars[id][2]) + turn) % DIRECTIONS.length],
    )
  // Directions in which a car without a switch crosses the cell: a lane there must point the same way.
  const fixedDirections = (cell: Cell) =>
    new Set(
      cars
        .filter((_, id) => switches[String(id)] === undefined)
        .filter(([x, y, dir]) => directionTo([x, y], cell) === dir)
        .map(([, , dir]) => dir),
    )
  const lanes: OneWayData[] = []
  for (let lane = 0; lane < count; lane++) {
    const carId = switchIds[next() % switchIds.length]
    const [x, y] = cars[carId]
    const options: OneWayData[] = []
    for (const cell of freeCells) {
      if (lanes.some(([laneX, laneY]) => laneX === cell[0] && laneY === cell[1])) continue
      const towards = directionTo([x, y], cell)
      if (towards === null || !turns(carId).includes(towards)) continue
      const fixed = fixedDirections(cell)
      if (fixed.size > 1) continue
      for (const dir of fixed.size === 1 ? fixed : DIRECTIONS) {
        if (dir !== towards) options.push([cell[0], cell[1], dir])
      }
    }
    if (options.length === 0) return null
    lanes.push(options[next() % options.length])
  }
  const blocked = (id: number, dir: Direction) =>
    lanes.some(([laneX, laneY, laneDir]) => laneDir !== dir && directionTo([cars[id][0], cars[id][1]], [laneX, laneY]) === dir)
  if (switchIds.some((id) => turns(id).every((dir) => blocked(id, dir)))) return null
  return lanes
}

function ferryData(ferry: Ferry): FerryData {
  if (ferry.low !== null) return [ferry.color, ferry.capacity, ferry.pair, ferry.low]
  return ferry.pair === null ? [ferry.color, ferry.capacity] : [ferry.color, ferry.capacity, ferry.pair]
}
