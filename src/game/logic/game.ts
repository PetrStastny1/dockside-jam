// One attempt at a level: moves, Undo, +1 space, Shuffle (BRIEF §3 Recovery and boosters) and the queries the game
// screen needs. Every function is pure and returns a new game; nothing here reads time, storage or Math.random.

import type { Direction, Level } from '../../content/types.ts'
import { fisherYates, xorshift32 } from './random.ts'
import {
  activeFerry,
  applyExit,
  carCells,
  carDirection,
  cellOf,
  compileRules,
  departures,
  exitObstacle,
  gateIsOpen,
  hasClearPath,
  iceRemaining,
  legalExits as legalBoardExits,
  outcome,
  queueUnits,
  startBoard,
  tidePhase,
} from './rules.ts'
import { solve } from './solver.ts'
import type {
  Berth,
  Board,
  BoosterResult,
  Cell,
  ExitRejection,
  ExitResult,
  FerryRules,
  Game,
  GameEvent,
  GameStatus,
  Rules,
  ShuffleResult,
} from './types.ts'

const SHUFFLE_ATTEMPTS = 64
const SHUFFLE_STATE_LIMIT = 5000
const SHUFFLE_SEED_BASE = 20261126

export interface GameOptions {
  /** Campaign level number `(portIndex − 1) × levelsPerPort + n`. */
  levelNumber: number
  /** `economy.attempt.spacePerAttempt`. */
  spaceLimit: number
}

/** Reveals every covered car that now has an open way to the edge. */
function revealFree(rules: Rules, board: Board, revealed: readonly number[], events: GameEvent[]): number[] {
  const next = [...revealed]
  rules.cars.forEach((car, carId) => {
    if (car.tarp && !next.includes(carId) && hasClearPath(rules, board, carId)) {
      next.push(carId)
      events.push({ type: 'reveal', carId, color: car.color })
    }
  })
  return next
}

const statusEvent = (status: GameStatus): GameEvent[] =>
  status.phase === 'won' ? [{ type: 'win' }] : status.phase === 'lost' ? [{ type: 'lose', reason: status.reason }] : []

export function createGame(level: Level, { levelNumber, spaceLimit }: GameOptions): Game {
  const rules = compileRules(level)
  const board = startBoard(rules, level)
  return {
    level,
    levelNumber,
    rules,
    board,
    status: outcome(rules, board),
    revealed: revealFree(rules, board, [], []),
    history: [],
    acceptedExits: 0,
    appliedShuffles: 0,
    spaceAdded: 0,
    spaceLimit,
    peakOccupancy: 0,
  }
}

/** A tap on a car: the whole settled move with its events, or the first obstacle and an unchanged game. */
export function exitCar(game: Game, carId: number): ExitResult {
  if (game.status.phase !== 'playing') return { ok: false, rejection: { kind: 'notPlaying' } }
  const rejection = exitObstacle(game.rules, game.board, carId)
  if (rejection) return { ok: false, rejection }
  const events: GameEvent[] = []
  const board = applyExit(game.rules, game.board, carId, (event) => events.push(event))
  const revealed = revealFree(game.rules, board, game.revealed, events)
  const status = outcome(game.rules, board)
  events.push(...statusEvent(status))
  return {
    ok: true,
    events,
    game: {
      ...game,
      board,
      status,
      revealed,
      history: [...game.history, game.board],
      acceptedExits: game.acceptedExits + 1,
      peakOccupancy: Math.max(game.peakOccupancy, queueUnits(game.rules, board)),
    },
  }
}

export const canUndo = (game: Game): boolean => game.status.phase !== 'won' && game.history.length > 0

/** Takes back the last exit, also after a loss. Reveals, counters and the peak stay. */
export function undo(game: Game): BoosterResult {
  if (!canUndo(game)) return { ok: false }
  const board = game.history[game.history.length - 1]
  const events: GameEvent[] = []
  const revealed = revealFree(game.rules, board, game.revealed, events)
  return {
    ok: true,
    events,
    game: { ...game, board, status: outcome(game.rules, board), revealed, history: game.history.slice(0, -1) },
  }
}

const withSpace = (game: Game): Board => ({ ...game.board, queueCapacity: game.board.queueCapacity + 1 })

/** In play, or after a loss when the extra place makes an exit legal; at most `spaceLimit` times per attempt. */
export function canAddSpace(game: Game): boolean {
  if (game.spaceAdded >= game.spaceLimit || game.status.phase === 'won') return false
  return game.status.phase === 'playing' || legalBoardExits(game.rules, withSpace(game)).length > 0
}

/** +1 space until the attempt ends; step 4 runs again, so a full-queue loss can turn back into play. */
export function addSpace(game: Game): BoosterResult {
  if (!canAddSpace(game)) return { ok: false }
  const board = withSpace(game)
  return {
    ok: true,
    events: [],
    game: { ...game, board, status: outcome(game.rules, board), history: [], spaceAdded: game.spaceAdded + 1 },
  }
}

export const canShuffle = (game: Game): boolean =>
  game.status.phase === 'playing' || (game.status.phase === 'lost' && game.status.reason === 'noExit')

/** A place a vehicle can take in Shuffle: one cell for a car, the two cells (top left first) for a van. */
type Slot = readonly number[]

/**
 * Head of a vehicle placed on `slot`: the slot cell itself for a car; for a van the end of the pair its arrow points
 * to (the bottom or right cell for `S` and `E`), so it keeps its arrow and the tail lies behind the head.
 */
const headIn = (rules: Rules, carId: number, slot: Slot): number => {
  const { dir } = rules.cars[carId]
  return slot.length === 1 || dir === 'N' || dir === 'W' ? slot[0] : slot[1]
}

/**
 * Permutes the vehicles with Fisher–Yates and xorshift32 in three groups, each among its own places taken row by
 * row: cars among their cells, vertical vans and horizontal vans among their cell pairs. At most 64 tries; keeps
 * the first different layout the solver wins at the current queue capacity within 5 000 states. Pure, so it can
 * run in a worker; when no layout works the result says so and the caller keeps the old game.
 */
export function shuffle(game: Game): ShuffleResult {
  if (!canShuffle(game)) return { ok: false, reason: 'unavailable' }
  const { rules, board } = game
  const groups: { slots: Slot[]; layout: number[] }[] = [0, 1, 2].map(() => ({ slots: [], layout: [] }))
  board.cellCar.forEach((carId, cell) => {
    if (carId < 0) return
    const cells = carCells(rules, carId, board.carCell[carId]).sort((a, b) => a - b)
    if (cells[0] !== cell) return
    const { dir } = rules.cars[carId]
    const group = groups[cells.length === 1 ? 0 : dir === 'N' || dir === 'S' ? 1 : 2]
    group.slots.push(cells)
    group.layout.push(carId)
  })
  const seed = (SHUFFLE_SEED_BASE + game.levelNumber * 65537 + game.acceptedExits * 257 + game.appliedShuffles) >>> 0
  const next = xorshift32(seed)
  for (let attempt = 0; attempt < SHUFFLE_ATTEMPTS; attempt++) {
    const orders = groups.map(({ layout }) => fisherYates(layout, next))
    if (orders.every((order, group) => order.every((carId, index) => carId === groups[group].layout[index]))) continue
    const carCell = [...board.carCell]
    const cellCar = [...board.cellCar]
    const moves: { carId: number; from: Cell; to: Cell }[] = []
    orders.forEach((order, group) =>
      order.forEach((carId, index) => {
        const slot = groups[group].slots[index]
        carCell[carId] = headIn(rules, carId, slot)
        for (const cell of slot) cellCar[cell] = carId
        if (carCell[carId] !== board.carCell[carId]) {
          moves.push({ carId, from: cellOf(rules, board.carCell[carId]), to: cellOf(rules, carCell[carId]) })
        }
      }),
    )
    const shuffled: Board = { ...board, carCell, cellCar }
    if (solve(rules, shuffled, SHUFFLE_STATE_LIMIT).result !== 'win') continue
    const events: GameEvent[] = []
    const revealed = revealFree(rules, shuffled, game.revealed, events)
    return {
      ok: true,
      events,
      moves,
      game: {
        ...game,
        board: shuffled,
        status: outcome(rules, shuffled),
        revealed,
        history: [],
        appliedShuffles: game.appliedShuffles + 1,
      },
    }
  }
  return { ok: false, reason: 'unsolvable' }
}

// ---------------------------------------------------------------------------------------------------------------
// Queries for the game screen

/** Cars the player may tap now, ascending ID; empty when the attempt is over. */
export const legalExits = (game: Game): number[] =>
  game.status.phase === 'playing' ? legalBoardExits(game.rules, game.board) : []

/** What to highlight when the car cannot leave (ice, path, queue space), `null` when the way is open. */
export const exitBlocker = (game: Game, carId: number): ExitRejection | null => exitObstacle(game.rules, game.board, carId)

/** Cells the vehicle covers, head first (a van then its tail); empty once it has left the grid. */
export function cellsOf(game: Game, carId: number): Cell[] {
  const head = game.board.carCell[carId]
  return head < 0 ? [] : carCells(game.rules, carId, head).map((cell) => cellOf(game.rules, cell))
}

export const arrowOf = (game: Game, carId: number): Direction => carDirection(game.rules, game.board, carId)
export const iceLeft = (game: Game, carId: number): number => iceRemaining(game.rules, game.board, carId)
export const gateOpen = (game: Game, gate: number): boolean => gateIsOpen(game.rules, game.board, gate)
export const isCovered = (game: Game, carId: number): boolean =>
  game.rules.cars[carId].tarp && !game.revealed.includes(carId)

export function queueOccupancy(game: Game): { used: number; capacity: number; free: number } {
  const used = queueUnits(game.rules, game.board)
  return { used, capacity: game.board.queueCapacity, free: game.board.queueCapacity - used }
}

export interface BerthView {
  /** Index of the active ferry in the schedule (also departures from the berth). */
  index: number
  /** `null` once the schedule is complete. */
  active: FerryRules | null
  /** Capacity of the active ferry fixed at its arrival, 0 when there is none. */
  capacity: number
  used: number
  /** Full pair ferry waiting for its partner; the berth takes no car. */
  waitingForPartner: boolean
  /** Ferries after the active one, in order (the next card and the full Schedule). */
  upcoming: FerryRules[]
}

export function berthView(game: Game, berth: Berth): BerthView {
  const { rules, board } = game
  const active = activeFerry(rules, board, berth)
  const capacity = board.capacity[berth]
  const used = board.deck[berth]
  return {
    index: board.ferry[berth],
    active,
    capacity,
    used,
    waitingForPartner: active !== null && active.pair !== null && used === capacity,
    upcoming: rules.schedules[berth].slice(board.ferry[berth] + 1),
  }
}

/** Both active ferries share a colour and both have room: the left card shows Priority, the right Then. */
export function leftHasPriority(game: Game): boolean {
  const [left, right] = [berthView(game, 0), berthView(game, 1)]
  return left.active !== null && left.active.color === right.active?.color && left.used < left.capacity && right.used < right.capacity
}

/** Ramp that would take the car with the current capacities, the left one first; `null` when none would. */
export function rampFor(game: Game, carId: number): Berth | null {
  const car = game.rules.cars[carId]
  const fits = (berth: Berth) => {
    const view = berthView(game, berth)
    return view.active?.color === car.color && view.used + car.size <= view.capacity
  }
  return fits(0) ? 0 : fits(1) ? 1 : null
}

/** Sea state in a level with tide: phase 0 high, 1 low, and departures until it changes; `null` without tide. */
export function tideState(game: Game): { phase: 0 | 1; departures: number; untilChange: number } | null {
  const period = game.rules.tidePeriod
  if (period === null) return null
  const departed = departures(game.board)
  return { phase: tidePhase(game.rules, departed), departures: departed, untilChange: period - (departed % period) }
}
