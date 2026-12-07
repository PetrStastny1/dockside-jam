// Schema checks of the content files (BRIEF §5, §7, §9, §12). Each function returns readable errors, empty when
// the value is valid; `loadContent` turns them into one exception.

import {
  BAND_IDS,
  BOOSTER_IDS,
  DAILY_TASK_IDS,
  ENTITLEMENTS,
  FERRY_HULL_COUNT,
  FLEET_SKIN_SOURCES,
  OFFER_IDS,
  VEHICLE_TYPE_IDS,
  WEEKLY_CHALLENGE_IDS,
  COLOR_IDS,
  DIRECTIONS,
  MECHANICS,
  ORNAMENTS,
  SKYLINES,
  STAMP_SHAPES,
  TIERS,
  UPGRADE_SHAPES,
  type ColorId,
  type Direction,
  type Mechanic,
  type Port,
  type Tier,
} from './types.ts'

type Json = Record<string, unknown>

const isRecord = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const HEX = /^#[0-9A-Fa-f]{6}$/
const SLUG = /^[a-z-]+$/
const ITEM_ID = /^[a-z0-9-]+$/
const PAIR_CODE = /^[A-Z]{1,4}$/
const DECIMAL_ID = /^(0|[1-9][0-9]*)$/

/** Collects errors with the path of the value that caused them. */
class Check {
  readonly errors: string[] = []

  fail(path: string, message: string): false {
    this.errors.push(`${path}: ${message}`)
    return false
  }

  object(path: string, value: unknown): value is Json {
    return isRecord(value) || this.fail(path, 'must be an object')
  }

  record(path: string, value: unknown, required: readonly string[], optional: readonly string[] = []): value is Json {
    if (!isRecord(value)) return this.fail(path, 'must be an object')
    // Unknown keys are reported but do not stop the checks below; a missing key does.
    for (const key of Object.keys(value)) {
      if (!required.includes(key) && !optional.includes(key)) this.fail(path, `unknown key "${key}"`)
    }
    let ok = true
    for (const key of required) if (!(key in value)) ok = this.fail(path, `missing "${key}"`)
    return ok
  }

  array(path: string, value: unknown, min: number, max = Infinity): value is unknown[] {
    if (!Array.isArray(value)) return this.fail(path, 'must be an array')
    if (value.length < min || value.length > max) {
      const expected = max === Infinity ? `at least ${min}` : min === max ? `exactly ${min}` : `${min}–${max}`
      return this.fail(path, `must have ${expected} items, has ${value.length}`)
    }
    return true
  }

  int(path: string, value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): value is number {
    if (!Number.isInteger(value)) return this.fail(path, 'must be an integer')
    if ((value as number) < min || (value as number) > max) {
      return this.fail(path, max === Number.MAX_SAFE_INTEGER ? `must be at least ${min}` : `must be ${min}–${max}`)
    }
    return true
  }

  number(path: string, value: unknown, min: number, max: number): value is number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return this.fail(path, 'must be a number')
    if (value < min || value > max) return this.fail(path, `must be ${min}–${max}`)
    return true
  }

  oneOf<T extends string | number>(path: string, value: unknown, allowed: readonly T[]): value is T {
    if (!allowed.includes(value as T)) return this.fail(path, `must be one of ${allowed.join(', ')}`)
    return true
  }

  text(path: string, value: unknown, pattern?: RegExp): value is string {
    if (typeof value !== 'string' || value.trim() === '') return this.fail(path, 'must be a non-empty string')
    if (pattern && !pattern.test(value)) return this.fail(path, `must match ${pattern}`)
    return true
  }

  hex(path: string, value: unknown): value is string {
    return this.text(path, value, HEX)
  }

  localized(path: string, value: unknown): void {
    if (this.record(path, value, ['en', 'cs'])) {
      this.text(`${path}.en`, value.en)
      this.text(`${path}.cs`, value.cs)
    }
  }

  unique(path: string, values: readonly unknown[]): void {
    const seen = new Set<unknown>()
    for (const value of values) {
      if (seen.has(value)) this.fail(path, `duplicate ${JSON.stringify(value)}`)
      seen.add(value)
    }
  }

  range(path: string, value: unknown, min: number, max: number, bounds: 'both' | 'any'): value is { min?: number; max?: number } {
    if (!this.record(path, value, bounds === 'both' ? ['min', 'max'] : [], bounds === 'both' ? [] : ['min', 'max'])) return false
    const low = value.min === undefined || this.number(`${path}.min`, value.min, min, max)
    const high = value.max === undefined || this.number(`${path}.max`, value.max, min, max)
    if (low && high && typeof value.min === 'number' && typeof value.max === 'number' && value.min > value.max) {
      return this.fail(path, 'min must not exceed max')
    }
    return low && high
  }
}

// ---------------------------------------------------------------------------------------------------------------
// campaign.json

export function validateCampaign(value: unknown): string[] {
  const check = new Check()
  if (check.array('campaign', value, 1)) {
    value.forEach((portId, index) => check.text(`campaign[${index}]`, portId, SLUG))
    check.unique('campaign', value)
  }
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// port.json

interface Zone {
  x: [number, number]
  y: [number, number]
}

/**
 * Upgrades are drawn only where both the portrait and the landscape backdrop leave them visible on a narrow phone
 * (BRIEF §9, docs/art/PROMPTY.md): the far-shore band and the lower-left band.
 */
const UPGRADE_ZONES: readonly Zone[] = [
  { x: [15, 85], y: [0, 10] },
  { x: [15, 50], y: [88, 100] },
]

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const insideZone = (rect: Rect, zone: Zone) =>
  rect.x >= zone.x[0] && rect.x + rect.w <= zone.x[1] && rect.y >= zone.y[0] && rect.y + rect.h <= zone.y[1]

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

const PORT_KEYS = [
  'id',
  'name',
  'country',
  'colors',
  'mechanics',
  'newMechanic',
  'bands',
  'upgrades',
  'ferrySkin',
  'stamp',
  'placeholderBg',
  'mapPos',
] as const

const UPGRADES_PER_PORT = 6

export function validatePort(value: unknown, folderId: string): string[] {
  const check = new Check()
  const path = `ports/${folderId}/port.json`
  if (!check.record(path, value, PORT_KEYS)) return check.errors

  if (check.text(`${path} id`, value.id, SLUG) && value.id !== folderId) {
    check.fail(`${path} id`, `must equal the folder name "${folderId}"`)
  }
  check.localized(`${path} name`, value.name)
  check.localized(`${path} country`, value.country)

  if (check.record(`${path} colors`, value.colors, ['relax', 'normal', 'hard'])) {
    const { relax, normal, hard } = value.colors
    const counts = [relax, normal, hard].map((count, index) =>
      check.int(`${path} colors.${['relax', 'normal', 'hard'][index]}`, count, 5, COLOR_IDS.length),
    )
    if (counts.every(Boolean) && !((relax as number) <= (normal as number) && (normal as number) <= (hard as number))) {
      check.fail(`${path} colors`, 'must not decrease from relax to normal to hard')
    }
  }

  if (check.array(`${path} mechanics`, value.mechanics, 0, MECHANICS.length)) {
    value.mechanics.forEach((mechanic, index) => check.oneOf(`${path} mechanics[${index}]`, mechanic, MECHANICS))
    check.unique(`${path} mechanics`, value.mechanics)
    if (value.newMechanic !== null && !value.mechanics.includes(value.newMechanic)) {
      check.fail(`${path} newMechanic`, 'must be null or one of the port mechanics')
    }
  }
  check.oneOf(`${path} bands`, value.bands, BAND_IDS)

  if (check.array(`${path} upgrades`, value.upgrades, UPGRADES_PER_PORT, UPGRADES_PER_PORT)) {
    const rects: Rect[] = []
    value.upgrades.forEach((upgrade, index) => {
      const at = `${path} upgrades[${index}]`
      if (!check.record(at, upgrade, ['id', 'name', 'placeholder'], ['image'])) return
      check.text(`${at}.id`, upgrade.id, ITEM_ID)
      check.localized(`${at}.name`, upgrade.name)
      if (upgrade.image !== undefined) check.text(`${at}.image`, upgrade.image)
      const placeholder = upgrade.placeholder
      if (!check.record(`${at}.placeholder`, placeholder, ['shape', 'x', 'y', 'w', 'h', 'colors'])) return
      check.oneOf(`${at}.placeholder.shape`, placeholder.shape, UPGRADE_SHAPES)
      if (check.array(`${at}.placeholder.colors`, placeholder.colors, 1, 3)) {
        placeholder.colors.forEach((color, colorIndex) => check.hex(`${at}.placeholder.colors[${colorIndex}]`, color))
      }
      const sides = (['x', 'y', 'w', 'h'] as const).map((side) =>
        check.number(`${at}.placeholder.${side}`, placeholder[side], side === 'w' || side === 'h' ? 1 : 0, 100),
      )
      if (!sides.every(Boolean)) return
      const rect = placeholder as unknown as Rect
      if (!UPGRADE_ZONES.some((zone) => insideZone(rect, zone))) {
        check.fail(`${at}.placeholder`, 'must lie inside x 15–85 %, y 0–10 % or x 15–50 %, y 88–100 %')
      }
      rects.forEach((other, otherIndex) => {
        if (overlap(rect, other)) check.fail(`${at}.placeholder`, `overlaps upgrades[${otherIndex}]`)
      })
      rects.push(rect)
    })
    check.unique(`${path} upgrades ids`, value.upgrades.map((upgrade) => (isRecord(upgrade) ? upgrade.id : undefined)))
  }

  const skin = value.ferrySkin
  if (check.record(`${path} ferrySkin`, skin, ['id', 'name', 'hull', 'stripe', 'cabin', 'ornament', 'gold'], ['hullSprite'])) {
    check.text(`${path} ferrySkin.id`, skin.id, ITEM_ID)
    check.localized(`${path} ferrySkin.name`, skin.name)
    for (const part of ['hull', 'stripe', 'cabin'] as const) check.hex(`${path} ferrySkin.${part}`, skin[part])
    check.oneOf(`${path} ferrySkin.ornament`, skin.ornament, ORNAMENTS)
    if ('hullSprite' in skin) check.int(`${path} ferrySkin.hullSprite`, skin.hullSprite, 1, FERRY_HULL_COUNT)
    if (check.record(`${path} ferrySkin.gold`, skin.gold, ['trim', 'flag'])) {
      check.hex(`${path} ferrySkin.gold.trim`, skin.gold.trim)
      check.hex(`${path} ferrySkin.gold.flag`, skin.gold.flag)
    }
  }

  if (check.record(`${path} stamp`, value.stamp, ['shape', 'ink', 'motif'])) {
    check.oneOf(`${path} stamp.shape`, value.stamp.shape, STAMP_SHAPES)
    check.hex(`${path} stamp.ink`, value.stamp.ink)
    check.oneOf(`${path} stamp.motif`, value.stamp.motif, ORNAMENTS)
  }

  if (check.record(`${path} placeholderBg`, value.placeholderBg, ['sea', 'stone', 'accent', 'skyline'])) {
    for (const part of ['sea', 'stone', 'accent'] as const) check.hex(`${path} placeholderBg.${part}`, value.placeholderBg[part])
    check.oneOf(`${path} placeholderBg.skyline`, value.placeholderBg.skyline, SKYLINES)
  }

  if (check.record(`${path} mapPos`, value.mapPos, ['portrait', 'landscape'])) {
    for (const orientation of ['portrait', 'landscape'] as const) {
      const point = value.mapPos[orientation]
      if (check.record(`${path} mapPos.${orientation}`, point, ['x', 'y'])) {
        check.number(`${path} mapPos.${orientation}.x`, point.x, 0, 100)
        check.number(`${path} mapPos.${orientation}.y`, point.y, 0, 100)
      }
    }
  }
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// Level (BRIEF §5 level table)

const LEVEL_REQUIRED = ['grid', 'cars', 'berths'] as const
const LEVEL_OPTIONAL = ['gates', 'switches', 'tarps', 'ice', 'tide', 'oneway', 'tier', 'seed', 'metrics', 'concessions'] as const
const GRID_MIN = 2
const GRID_MAX = 6
const FERRIES_PER_BERTH = 7
const FERRIES_TOTAL = 14
const CAPACITY_MAX = 4
const TARPS_MAX = 6
const ICE_CARS_MAX = 4
const ICE_MAX = 3
const ONEWAY_MAX = 4
/** The standard queue has 5 places; a certified level must be winnable with at most 4 occupied. */
const TARGET_OCCUPANCY_MAX = 4

const STEP: Record<Direction, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }

/** Tier groups of `port.json` colours: lessons use the normal count, hard levels and finals the hard count. */
const COLOR_GROUP: Record<Tier, 'relax' | 'normal' | 'hard'> = {
  teach: 'normal',
  relax: 'relax',
  normal: 'normal',
  hard: 'hard',
  final: 'hard',
}

export interface LevelContext {
  port: Port
}

/**
 * Checks a level against the schema of BRIEF §5. With a context it also checks what depends on the port: the
 * exact colour count of the tier (after concession 2) taken in palette order, and that only port mechanics appear.
 */
export function validateLevel(value: unknown, label: string, context?: LevelContext): string[] {
  const check = new Check()
  if (!check.record(label, value, LEVEL_REQUIRED, LEVEL_OPTIONAL)) return check.errors

  if (!check.array(`${label} grid`, value.grid, 2, 2)) return check.errors
  const sizeOk = value.grid.map((size, index) => check.int(`${label} grid[${index}]`, size, GRID_MIN, GRID_MAX))
  if (!sizeOk.every(Boolean)) return check.errors
  const [width, height] = value.grid as [number, number]
  const cell = (x: number, y: number) => `${x},${y}`
  const inGrid = (at: string, x: unknown, y: unknown) =>
    check.int(`${at} x`, x, 0, width - 1) && check.int(`${at} y`, y, 0, height - 1)

  // Cars
  const carCells = new Map<string, number>()
  const cars: { x: number; y: number; dir: Direction; color: ColorId; size: number }[] = []
  if (check.array(`${label} cars`, value.cars, 1, width * height)) {
    value.cars.forEach((car, id) => {
      const at = `${label} cars[${id}]`
      if (!check.array(at, car, 5, 5)) return
      const [x, y, dir, color, size] = car
      const ok = [inGrid(at, x, y), check.oneOf(`${at} dir`, dir, DIRECTIONS), check.oneOf(`${at} color`, color, COLOR_IDS), check.oneOf(`${at} size`, size, [1, 2])]
      if (!ok.every(Boolean)) return
      const covered: [number, number][] = [[x as number, y as number]]
      if (size === 2) {
        // A van's second cell lies right behind its head, against the arrow.
        const [dx, dy] = STEP[dir as Direction]
        const [tailX, tailY] = [(x as number) - dx, (y as number) - dy]
        if (tailX < 0 || tailX >= width || tailY < 0 || tailY >= height) check.fail(at, `tail ${cell(tailX, tailY)} is outside the grid`)
        else covered.push([tailX, tailY])
      }
      for (const [coveredX, coveredY] of covered) {
        const key = cell(coveredX, coveredY)
        if (carCells.has(key)) check.fail(at, `shares cell ${key} with cars[${carCells.get(key)}]`)
        carCells.set(key, id)
      }
      cars.push({ x: x as number, y: y as number, dir: dir as Direction, color: color as ColorId, size: size as number })
    })
  }
  const carsValid = Array.isArray(value.cars) && cars.length === value.cars.length
  const carCount = Array.isArray(value.cars) ? value.cars.length : 0
  const carId = (at: string, key: string) => {
    if (!DECIMAL_ID.test(key)) return check.fail(at, `key "${key}" must be a car ID written in decimal`)
    if (Number(key) >= carCount) return check.fail(at, `car ${key} does not exist`)
    return true
  }

  // Tide
  const hasTide = value.tide !== undefined
  if (hasTide && check.record(`${label} tide`, value.tide, ['period'])) check.oneOf(`${label} tide.period`, value.tide.period, [2, 3])

  // Berths
  let ferryCount = 0
  const pairs: [string[], string[]] = [[], []]
  const shipColors = new Map<ColorId, { low: number; high: number }>()
  let berthsValid = false
  if (check.array(`${label} berths`, value.berths, 2, 2)) {
    berthsValid = true
    value.berths.forEach((schedule, berth) => {
      const at = `${label} berths[${berth}]`
      if (!check.array(at, schedule, 0, FERRIES_PER_BERTH)) return (berthsValid = false)
      ferryCount += schedule.length
      schedule.forEach((ferry, index) => {
        const ferryAt = `${at}[${index}]`
        if (!check.array(ferryAt, ferry, 2, 4)) return (berthsValid = false)
        const [color, capacity, pair, lowCapacity] = ferry
        if (!check.oneOf(`${ferryAt} color`, color, COLOR_IDS) || !check.int(`${ferryAt} capacity`, capacity, 1, CAPACITY_MAX)) {
          return (berthsValid = false)
        }
        if (ferry.length === 3 && check.text(`${ferryAt} pair`, pair, PAIR_CODE)) pairs[berth].push(pair as string)
        let low = capacity as number
        if (ferry.length === 4) {
          if (pair !== null && check.text(`${ferryAt} pair`, pair, PAIR_CODE)) pairs[berth].push(pair as string)
          if (!hasTide) check.fail(ferryAt, 'lowCapacity is allowed only in a level with tide')
          else if (!check.int(`${ferryAt} lowCapacity`, lowCapacity, 1, (capacity as number) - 1)) berthsValid = false
          else if ((capacity as number) - (lowCapacity as number) > 2) check.fail(`${ferryAt} lowCapacity`, 'must be 1–2 below capacity')
          else low = lowCapacity as number
        }
        const sums = shipColors.get(color as ColorId) ?? { low: 0, high: 0 }
        shipColors.set(color as ColorId, { low: sums.low + low, high: sums.high + (capacity as number) })
      })
    })
    if (ferryCount > FERRIES_TOTAL) check.fail(`${label} berths`, `must hold at most ${FERRIES_TOTAL} ferries, holds ${ferryCount}`)
    const [left, right] = pairs
    for (const code of new Set([...left, ...right])) {
      if (left.filter((other) => other === code).length !== 1 || right.filter((other) => other === code).length !== 1) {
        check.fail(`${label} berths`, `pair code "${code}" must appear exactly once on each berth`)
      }
    }
  }

  // Each colour's car units must fill its ferries exactly (with tide: between the low and high capacity sums).
  if (carsValid && berthsValid) {
    const carUnits = new Map<ColorId, number>()
    for (const car of cars) carUnits.set(car.color, (carUnits.get(car.color) ?? 0) + car.size)
    for (const color of COLOR_IDS) {
      const units = carUnits.get(color) ?? 0
      const ships = shipColors.get(color) ?? { low: 0, high: 0 }
      if (units < ships.low || units > ships.high) {
        const expected = ships.low === ships.high ? `${ships.high}` : `${ships.low}–${ships.high}`
        check.fail(`${label} colors`, `${color} cars take ${units} places, its ferries ${expected}`)
      }
    }
  }

  // Gates and one-way cells sit on distinct empty cells.
  const gateCells = new Map<string, 0 | 1>()
  if (value.gates !== undefined && check.array(`${label} gates`, value.gates, 1)) {
    value.gates.forEach((gate, index) => {
      const at = `${label} gates[${index}]`
      if (!check.array(at, gate, 4, 4)) return
      const [x, y, berth, openParity] = gate
      if (![inGrid(at, x, y), check.oneOf(`${at} berth`, berth, [0, 1]), check.oneOf(`${at} openParity`, openParity, [0, 1])].every(Boolean)) return
      const key = cell(x as number, y as number)
      if (carCells.has(key)) check.fail(at, `cell ${key} holds a car`)
      if (gateCells.has(key)) check.fail(at, `cell ${key} already has a gate`)
      gateCells.set(key, openParity as 0 | 1)
    })
  }
  const onewayCells = new Map<string, Direction>()
  if (value.oneway !== undefined && check.array(`${label} oneway`, value.oneway, 1, ONEWAY_MAX)) {
    value.oneway.forEach((lane, index) => {
      const at = `${label} oneway[${index}]`
      if (!check.array(at, lane, 3, 3)) return
      const [x, y, dir] = lane
      if (![inGrid(at, x, y), check.oneOf(`${at} dir`, dir, DIRECTIONS)].every(Boolean)) return
      const key = cell(x as number, y as number)
      if (carCells.has(key)) check.fail(at, `cell ${key} holds a car`)
      if (gateCells.has(key)) check.fail(at, `cell ${key} has a gate`)
      if (onewayCells.has(key)) check.fail(at, `cell ${key} is already one-way`)
      onewayCells.set(key, dir as Direction)
    })
  }

  if (value.switches !== undefined && check.object(`${label} switches`, value.switches)) {
    for (const [key, berth] of Object.entries(value.switches)) {
      if (!carId(`${label} switches`, key)) continue
      check.oneOf(`${label} switches.${key}`, berth, [0, 1])
      // Turning would swing a van's tail into a cell that need not be free.
      if (carsValid && cars[Number(key)].size === 2) check.fail(`${label} switches.${key}`, `car ${key} is a van and cannot have a switch`)
    }
  }

  // A tarp hides the colour only until the car can leave, so a car with a free exit at the start cannot have one.
  const freeAtStart = (car: (typeof cars)[number]) => {
    const [dx, dy] = STEP[car.dir]
    for (let x = car.x + dx, y = car.y + dy; x >= 0 && x < width && y >= 0 && y < height; x += dx, y += dy) {
      const key = cell(x, y)
      if (carCells.has(key)) return false
      // No departure has happened yet, so a gate is open exactly when its open parity is 0.
      if (gateCells.has(key) && gateCells.get(key) !== 0) return false
      if (onewayCells.has(key) && onewayCells.get(key) !== car.dir) return false
    }
    return true
  }
  if (value.tarps !== undefined && check.array(`${label} tarps`, value.tarps, 1, TARPS_MAX)) {
    check.unique(`${label} tarps`, value.tarps)
    value.tarps.forEach((id, index) => {
      if (!check.int(`${label} tarps[${index}]`, id, 0, carCount - 1)) return
      const car = carsValid ? cars[id as number] : undefined
      if (car && freeAtStart(car)) check.fail(`${label} tarps[${index}]`, `car ${id} can leave at the start and cannot be covered`)
    })
  }

  if (value.ice !== undefined && check.object(`${label} ice`, value.ice)) {
    const entries = Object.entries(value.ice)
    if (entries.length < 1 || entries.length > ICE_CARS_MAX) check.fail(`${label} ice`, `must freeze 1–${ICE_CARS_MAX} cars`)
    let total = 0
    for (const [key, departures] of entries) {
      if (carId(`${label} ice`, key) && check.int(`${label} ice.${key}`, departures, 1, ICE_MAX)) total += departures as number
    }
    if (total > ferryCount) check.fail(`${label} ice`, `needs ${total} departures, the schedules have ${ferryCount} ferries`)
  }

  // Generator metadata
  if (value.tier !== undefined) check.oneOf(`${label} tier`, value.tier, TIERS)
  if (value.seed !== undefined) check.int(`${label} seed`, value.seed, 0, 0xffffffff)
  if (value.metrics !== undefined && check.record(`${label} metrics`, value.metrics, ['p', 'k', 'solutions', 'targetOccupancy'])) {
    const metrics = value.metrics
    if (typeof metrics.p !== 'number' || !(metrics.p > 0 && metrics.p <= 1)) check.fail(`${label} metrics.p`, 'must be above 0 and at most 1')
    check.int(`${label} metrics.k`, metrics.k, 0)
    check.text(`${label} metrics.solutions`, metrics.solutions, /^[1-9][0-9]*$/)
    check.int(`${label} metrics.targetOccupancy`, metrics.targetOccupancy, 0, TARGET_OCCUPANCY_MAX)
  }
  if (value.concessions !== undefined && check.array(`${label} concessions`, value.concessions, 1, 5)) {
    const steps = value.concessions
    if (steps.every((step, index) => check.oneOf(`${label} concessions[${index}]`, step, [1, 2, 3, 4]))) {
      if (steps.some((step, index) => index > 0 && (step as number) < (steps[index - 1] as number))) {
        check.fail(`${label} concessions`, 'must be in the order they were applied (1, 2, 3, 4)')
      }
      for (const step of [1, 2, 3, 4]) {
        if (steps.filter((other) => other === step).length > (step === 3 ? 2 : 1)) {
          check.fail(`${label} concessions`, `step ${step} is used too often`)
        }
      }
      if (steps.includes(2) && value.tier !== 'relax' && value.tier !== 'normal') {
        check.fail(`${label} concessions`, 'step 2 (one colour fewer) applies only to relax and normal levels')
      }
      if (steps.includes(4) && value.tier === 'teach') check.fail(`${label} concessions`, 'step 4 never applies to a lesson')
    }
  }

  if (context && carsValid && berthsValid && check.errors.length === 0) {
    const level = value as unknown as {
      tier?: Tier
      concessions?: number[]
      berths: [unknown[][], unknown[][]]
      gates?: unknown[]
      switches?: object
      tarps?: unknown[]
      ice?: object
      tide?: object
      oneway?: unknown[]
    }
    if (level.tier) {
      const expected = context.port.colors[COLOR_GROUP[level.tier]] - (level.concessions?.includes(2) ? 1 : 0)
      const palette = COLOR_IDS.slice(0, expected).join('')
      const used = (colors: Iterable<ColorId>) => {
        const present = new Set(colors)
        return COLOR_IDS.filter((color) => present.has(color)).join('')
      }
      if (used(cars.map((car) => car.color)) !== palette) check.fail(`${label} colors`, `cars must use exactly ${palette}`)
      if (used(shipColors.keys()) !== palette) check.fail(`${label} colors`, `ferries must use exactly ${palette}`)
    }
    const present: [Mechanic, boolean][] = [
      ['vans', cars.some((car) => car.size === 2)],
      ['gates', level.gates !== undefined],
      ['switches', level.switches !== undefined],
      ['pairs', pairs[0].length > 0],
      ['tarp', level.tarps !== undefined],
      ['ice', level.ice !== undefined],
      ['tide', level.tide !== undefined],
      ['oneway', level.oneway !== undefined],
    ]
    for (const [mechanic, used] of present) {
      if (used && !context.port.mechanics.includes(mechanic)) check.fail(label, `uses ${mechanic}, which ${context.port.id} does not have`)
    }
  }
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// bands.json

export function validateBands(value: unknown): string[] {
  const check = new Check()
  const path = 'bands.json'
  if (!check.record(path, value, ['rhythm', 'bands', 'mechanicKinds', 'mechanicCounts'])) return check.errors

  const rhythm = (at: string, tiers: unknown) => {
    if (!check.array(at, tiers, 1)) return
    tiers.forEach((tier, index) => check.oneOf(`${at}[${index}]`, tier, TIERS))
    if (tiers.at(-1) !== 'final') check.fail(at, 'must end with the final')
  }
  rhythm(`${path} rhythm`, value.rhythm)

  if (check.record(`${path} bands`, value.bands, BAND_IDS)) {
    for (const bandId of BAND_IDS) {
      const band = value.bands[bandId]
      const at = `${path} bands.${bandId}`
      if (!check.record(at, band, ['tiers'], ['rhythm'])) continue
      if (band.rhythm !== undefined) {
        rhythm(`${at}.rhythm`, band.rhythm)
        if (Array.isArray(band.rhythm) && Array.isArray(value.rhythm) && band.rhythm.length !== value.rhythm.length) {
          check.fail(`${at}.rhythm`, 'must have as many positions as the default rhythm')
        }
      }
      if (!check.record(`${at}.tiers`, band.tiers, TIERS)) continue
      for (const tier of TIERS) {
        const tierBand = band.tiers[tier]
        const tierAt = `${at}.tiers.${tier}`
        if (!check.record(tierAt, tierBand, ['k', 'p', 'cars', 'minSolutions'])) continue
        check.range(`${tierAt}.k`, tierBand.k, 0, 1000, 'any')
        check.range(`${tierAt}.p`, tierBand.p, 0, 1, 'any')
        check.range(`${tierAt}.cars`, tierBand.cars, 1, GRID_MAX * GRID_MAX, 'both')
        check.int(`${tierAt}.minSolutions`, tierBand.minSolutions, 1)
      }
    }
  }

  if (check.record(`${path} mechanicKinds`, value.mechanicKinds, TIERS)) {
    for (const tier of TIERS) check.int(`${path} mechanicKinds.${tier}`, value.mechanicKinds[tier], 0, MECHANICS.length)
  }
  if (check.record(`${path} mechanicCounts`, value.mechanicCounts, MECHANICS)) {
    for (const mechanic of MECHANICS) {
      const counts = value.mechanicCounts[mechanic]
      if (!check.record(`${path} mechanicCounts.${mechanic}`, counts, TIERS)) continue
      for (const tier of TIERS) check.range(`${path} mechanicCounts.${mechanic}.${tier}`, counts[tier], 1, GRID_MAX * GRID_MAX, 'both')
    }
  }
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// economy.json

export function validateEconomy(value: unknown): string[] {
  const check = new Check()
  const path = 'economy.json'
  const keys = [
    'portFactor',
    'newProfile',
    'boosterPrices',
    'attempt',
    'level',
    'streakGifts',
    'chests',
    'login',
    'dailyTasks',
    'weekly',
    'unlockAtLevel',
    'upgrades',
    'skins',
    'goldStamp',
    'vehicles',
    'ads',
    'offers',
  ] as const
  if (!check.record(path, value, keys)) return check.errors

  const count = (at: string, amount: unknown) => check.int(at, amount, 0)
  const boosters = (at: string, set: unknown, partial: boolean) => {
    if (!check.record(at, set, partial ? [] : BOOSTER_IDS, partial ? BOOSTER_IDS : [])) return
    for (const [booster, amount] of Object.entries(set)) count(`${at}.${booster}`, amount)
  }
  const reward = (at: string, item: unknown, extra: readonly string[] = []) => {
    if (!check.record(at, item, [], ['coinsF', 'boosters', ...extra])) return
    if (item.coinsF === undefined && item.boosters === undefined) check.fail(at, 'must give coins or boosters')
    if (item.coinsF !== undefined) count(`${at}.coinsF`, item.coinsF)
    if (item.boosters !== undefined) boosters(`${at}.boosters`, item.boosters, true)
  }
  const fields = (at: string, item: unknown, names: readonly string[]) => {
    if (check.record(at, item, names)) for (const name of names) count(`${at}.${name}`, item[name])
  }

  if (check.record(`${path} portFactor`, value.portFactor, ['perPort', 'roundTo'])) {
    check.number(`${path} portFactor.perPort`, value.portFactor.perPort, 0, 1)
    check.int(`${path} portFactor.roundTo`, value.portFactor.roundTo, 1)
  }
  if (check.record(`${path} newProfile`, value.newProfile, ['coins', 'boosters'])) {
    count(`${path} newProfile.coins`, value.newProfile.coins)
    boosters(`${path} newProfile.boosters`, value.newProfile.boosters, false)
  }
  boosters(`${path} boosterPrices`, value.boosterPrices, false)
  fields(`${path} attempt`, value.attempt, ['spacePerAttempt', 'rewardedVideosPerBooster', 'rewardedVideosPerAttempt'])
  if (check.record(`${path} level`, value.level, ['firstWinCoinsF', 'extraStarCoinsF'])) {
    fields(`${path} level.firstWinCoinsF`, value.level.firstWinCoinsF, TIERS)
    count(`${path} level.extraStarCoinsF`, value.level.extraStarCoinsF)
  }
  if (check.array(`${path} streakGifts`, value.streakGifts, 1)) {
    value.streakGifts.forEach((gift, index) => {
      const at = `${path} streakGifts[${index}]`
      if (!check.record(at, gift, ['minStreak', 'boosters'])) return
      check.int(`${at}.minStreak`, gift.minStreak, 1)
      boosters(`${at}.boosters`, gift.boosters, true)
    })
  }
  if (check.record(`${path} chests`, value.chests, ['stars', 'port', 'weekly'])) {
    const { stars, port, weekly } = value.chests
    if (check.record(`${path} chests.stars`, stars, ['every', 'reward', 'bonusEvery', 'bonus'])) {
      check.int(`${path} chests.stars.every`, stars.every, 1)
      check.int(`${path} chests.stars.bonusEvery`, stars.bonusEvery, 1)
      reward(`${path} chests.stars.reward`, stars.reward)
      reward(`${path} chests.stars.bonus`, stars.bonus)
    }
    if (check.record(`${path} chests.port`, port, ['levels', 'reward', 'lastBonus']) && check.array(`${path} chests.port.levels`, port.levels, 1)) {
      port.levels.forEach((level, index) => check.int(`${path} chests.port.levels[${index}]`, level, 1))
      reward(`${path} chests.port.reward`, port.reward)
      reward(`${path} chests.port.lastBonus`, port.lastBonus)
    }
    if (check.record(`${path} chests.weekly`, weekly, ['reward'])) reward(`${path} chests.weekly.reward`, weekly.reward)
  }
  if (check.record(`${path} login`, value.login, ['days']) && check.array(`${path} login.days`, value.login.days, 1)) {
    value.login.days.forEach((day, index) => {
      reward(`${path} login.days[${index}]`, day, ['firstCycleSkin'])
      if (isRecord(day) && day.firstCycleSkin !== undefined) check.text(`${path} login.days[${index}].firstCycleSkin`, day.firstCycleSkin, ITEM_ID)
    })
  }
  const goals = (at: string, list: unknown, ids: readonly string[]) => {
    if (!check.array(at, list, 1)) return
    list.forEach((goal, index) => {
      if (!check.record(`${at}[${index}]`, goal, ['id', 'target'])) return
      check.oneOf(`${at}[${index}].id`, goal.id, ids)
      check.int(`${at}[${index}].target`, goal.target, 1)
    })
  }
  if (check.record(`${path} dailyTasks`, value.dailyTasks, ['seed', 'dayMultiplier', 'slots'])) {
    check.int(`${path} dailyTasks.seed`, value.dailyTasks.seed, 1, 0xffffffff)
    check.int(`${path} dailyTasks.dayMultiplier`, value.dailyTasks.dayMultiplier, 1)
    if (check.array(`${path} dailyTasks.slots`, value.dailyTasks.slots, 3, 3)) {
      value.dailyTasks.slots.forEach((slot, index) => {
        const at = `${path} dailyTasks.slots[${index}]`
        if (!check.record(at, slot, ['id', 'coinsF', 'tasks'])) return
        check.oneOf(`${at}.id`, slot.id, [['A', 'B', 'C'][index]])
        count(`${at}.coinsF`, slot.coinsF)
        goals(`${at}.tasks`, slot.tasks, DAILY_TASK_IDS)
      })
    }
  }
  if (check.record(`${path} weekly`, value.weekly, ['seed', 'weekMultiplier', 'challenges'])) {
    check.int(`${path} weekly.seed`, value.weekly.seed, 1, 0xffffffff)
    check.int(`${path} weekly.weekMultiplier`, value.weekly.weekMultiplier, 1)
    goals(`${path} weekly.challenges`, value.weekly.challenges, WEEKLY_CHALLENGE_IDS)
  }
  fields(`${path} unlockAtLevel`, value.unlockAtLevel, ['login', 'dailyTasks', 'weekly'])
  if (check.record(`${path} upgrades`, value.upgrades, ['pricesF', 'minWins'])) {
    for (const list of ['pricesF', 'minWins'] as const) {
      const at = `${path} upgrades.${list}`
      if (check.array(at, value.upgrades[list], UPGRADES_PER_PORT, UPGRADES_PER_PORT)) {
        value.upgrades[list].forEach((amount, index) => count(`${at}[${index}]`, amount))
      }
    }
  }
  if (check.record(`${path} skins`, value.skins, ['portSkin', 'goldSkin'])) {
    fields(`${path} skins.portSkin`, value.skins.portSkin, ['priceF', 'starsInPort'])
    fields(`${path} skins.goldSkin`, value.skins.goldSkin, ['priceF'])
  }
  fields(`${path} goldStamp`, value.goldStamp, ['coinsF'])
  if (check.array(`${path} vehicles`, value.vehicles, 1)) {
    value.vehicles.forEach((vehicle, index) => {
      const at = `${path} vehicles[${index}]`
      if (!check.record(at, vehicle, ['id', 'size', 'stamps'])) return
      check.oneOf(`${at}.id`, vehicle.id, VEHICLE_TYPE_IDS)
      check.oneOf(`${at}.size`, vehicle.size, [1, 2])
      count(`${at}.stamps`, vehicle.stamps)
    })
  }
  fields(`${path} ads`, value.ads, ['interstitialFromLevel', 'interstitialMinLevelsBetween'])
  if (check.array(`${path} offers`, value.offers, 1)) {
    value.offers.forEach((offer, index) => {
      const at = `${path} offers[${index}]`
      if (!check.record(at, offer, ['id', 'grant', 'oneTime', 'visible', 'price'])) return
      check.oneOf(`${at}.id`, offer.id, OFFER_IDS)
      if (typeof offer.oneTime !== 'boolean') check.fail(`${at}.oneTime`, 'must be a boolean')
      if (typeof offer.visible !== 'boolean') check.fail(`${at}.visible`, 'must be a boolean')
      if (offer.price !== null) check.fail(`${at}.price`, 'must be null until the offer is switched on')
      const grant = offer.grant
      if (!check.record(`${at}.grant`, grant, ['coins', 'boosters', 'skins', 'vehicles', 'entitlements'])) return
      count(`${at}.grant.coins`, grant.coins)
      boosters(`${at}.grant.boosters`, grant.boosters, false)
      for (const list of ['skins', 'vehicles'] as const) {
        if (check.array(`${at}.grant.${list}`, grant[list], 0)) grant[list].forEach((id, item) => check.text(`${at}.grant.${list}[${item}]`, id, ITEM_ID))
      }
      if (check.array(`${at}.grant.entitlements`, grant.entitlements, 0)) {
        grant.entitlements.forEach((entitlement, item) => check.oneOf(`${at}.grant.entitlements[${item}]`, entitlement, ENTITLEMENTS))
      }
    })
    check.unique(`${path} offers ids`, value.offers.map((offer) => (isRecord(offer) ? offer.id : undefined)))
  }
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// fleet.json

export function validateFleet(value: unknown): string[] {
  const check = new Check()
  const path = 'fleet.json'
  if (!check.record(path, value, ['skins']) || !check.array(`${path} skins`, value.skins, 1)) return check.errors
  value.skins.forEach((skin, index) => {
    const at = `${path} skins[${index}]`
    if (!check.record(at, skin, ['id', 'name', 'source', 'hidden', 'hull', 'stripe', 'cabin', 'ornament'], ['hullSprite'])) return
    check.text(`${at}.id`, skin.id, ITEM_ID)
    check.localized(`${at}.name`, skin.name)
    check.oneOf(`${at}.source`, skin.source, FLEET_SKIN_SOURCES)
    if (typeof skin.hidden !== 'boolean') check.fail(`${at}.hidden`, 'must be a boolean')
    for (const part of ['hull', 'stripe', 'cabin'] as const) check.hex(`${at}.${part}`, skin[part])
    check.oneOf(`${at}.ornament`, skin.ornament, ORNAMENTS)
    if ('hullSprite' in skin) check.int(`${at}.hullSprite`, skin.hullSprite, 1, FERRY_HULL_COUNT)
  })
  if (value.skins.filter((skin) => isRecord(skin) && skin.source === 'default').length !== 1) {
    check.fail(`${path} skins`, 'must have exactly one default skin')
  }
  check.unique(`${path} skins ids`, value.skins.map((skin) => (isRecord(skin) ? skin.id : undefined)))
  return check.errors
}

// ---------------------------------------------------------------------------------------------------------------
// ui/intro.json

export function validateIntroBackdrop(value: unknown): string[] {
  const check = new Check()
  const path = 'ui/intro.json'
  if (!check.record(path, value, ['portrait', 'landscape'])) return check.errors
  for (const orientation of ['portrait', 'landscape'] as const) {
    const at = `${path} ${orientation}`
    const picture = value[orientation]
    if (!check.record(at, picture, ['width', 'height', 'quayEdgeY'])) continue
    check.int(`${at}.width`, picture.width, 1)
    if (check.int(`${at}.height`, picture.height, 1)) check.int(`${at}.quayEdgeY`, picture.quayEdgeY, 0, picture.height)
  }
  return check.errors
}
