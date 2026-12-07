// Contract of the game logic (BRIEF §3, §5). Owned by WP02; the game screen (WP05), the meta layer (WP03) and the
// level tools (WP04) only read it. Every value is plain data, so a game can be posted to a worker as is.

import type { ColorId, Direction, Level } from '../../content/types.ts'

export type Berth = 0 | 1

/** `[x, y]` of a grid cell, `[0, 0]` is top left. A point just outside the grid has one coordinate −1 or the size. */
export type Cell = readonly [x: number, y: number]

// ---------------------------------------------------------------------------------------------------------------
// Rules: the level compiled for play. Static for the whole attempt.

export interface CarRules {
  color: ColorId
  /**
   * Grid cells, queue places and deck units the vehicle takes. 2 is a van (VAN, BUS or TRUCK in the view): it covers
   * its head cell `[x, y]` from `CarData` and the cell right behind it against `dir`, and moves as one piece.
   */
  size: 1 | 2
  /** Arrow at the start of the level; for a van also its axis. */
  dir: Direction
  /** Berth whose departures turn the arrow 90° clockwise, `null` for an ordinary car. Always `null` for a van. */
  switchBerth: Berth | null
  /** Departures from both berths (a pair counts 2) needed before the car can be chosen, 0 when not frozen. */
  ice: number
  /** The colour starts hidden under a tarp. Rules ignore it, only the view hides the colour. */
  tarp: boolean
}

export interface FerryRules {
  color: ColorId
  /** Capacity in deck units; at high tide in a level with tide. */
  capacity: number
  /** Capacity at low tide; equal to `capacity` for a ferry without a tide variant. */
  lowCapacity: number
  /** Pair code: both ferries with the code leave together when both are active and full. */
  pair: string | null
}

export interface GateRules {
  cell: Cell
  berth: Berth
  /** The gate is open exactly when departures from `berth` modulo 2 equal this. */
  openParity: 0 | 1
}

export interface Rules {
  width: number
  height: number
  /** Indexed by car ID. */
  cars: readonly CarRules[]
  /** Left (0) and right (1) schedules. */
  schedules: readonly [readonly FerryRules[], readonly FerryRules[]]
  gates: readonly GateRules[]
  /** Gate index per cell (`x + y * width`), −1 without a gate. */
  gateAt: readonly number[]
  /** One-way direction per cell, `null` for an ordinary cell. */
  onewayAt: readonly (Direction | null)[]
  /** Tide period 2 or 3, `null` when the level has no tide. */
  tidePeriod: number | null
}

// ---------------------------------------------------------------------------------------------------------------
// Board: everything that changes during play and that the rules need. Gates, arrows, ice and the sea phase are
// derived from the schedule indices.

export interface Board {
  /** Head cell index per car ID, −1 once the car has left the grid. A van also covers the cell behind its head. */
  carCell: readonly number[]
  /** Car ID per cell index (both cells of a van), −1 for an empty cell. */
  cellCar: readonly number[]
  /** Waiting cars, oldest first. */
  queue: readonly number[]
  /** 5, or 6 after +1 space. */
  queueCapacity: number
  /** Index of the active ferry in each schedule; also the number of departures from that berth. */
  ferry: readonly [number, number]
  /** Occupied deck units of each active ferry. */
  deck: readonly [number, number]
  /** Capacity of each active ferry, fixed when it arrived (tide); 0 once the schedule is complete. */
  capacity: readonly [number, number]
}

export type LossReason = 'queueFull' | 'noExit'

export type GameStatus = { phase: 'playing' } | { phase: 'won' } | { phase: 'lost'; reason: LossReason }

// ---------------------------------------------------------------------------------------------------------------
// Game: one attempt at a level.

export interface Game {
  level: Level
  /** Campaign level number, used for the shuffle seed. */
  levelNumber: number
  rules: Rules
  board: Board
  status: GameStatus
  /** Covered cars whose colour has been revealed. A reveal is permanent, Undo keeps it. */
  revealed: readonly number[]
  /** Boards before each accepted exit, newest last. */
  history: readonly Board[]
  /** Exits accepted in this attempt; Undo does not lower it. */
  acceptedExits: number
  appliedShuffles: number
  /** +1 space additions used in this attempt. */
  spaceAdded: number
  /** Allowed +1 space additions per attempt (`economy.attempt.spacePerAttempt`). */
  spaceLimit: number
  /** Highest queue occupancy after any move settled in this attempt (the star goal); Undo does not lower it. */
  peakOccupancy: number
}

// ---------------------------------------------------------------------------------------------------------------
// Results of a move: the concrete changes in the order the screen animates them.

export type GameEvent =
  /**
   * The car drives from its (head) cell over `path` to `edge` (outside the grid) and into the queue from unit `slot`.
   * A van's tail follows the head over the same cells.
   */
  | { type: 'exit'; carId: number; from: Cell; dir: Direction; path: Cell[]; edge: Cell; slot: number }
  /** The waiting car at queue unit `slot` boards `ferry` of `berth` from deck unit `deckSlot`. */
  | { type: 'board'; carId: number; slot: number; berth: Berth; ferry: number; deckSlot: number }
  /** One ferry, or both ferries of a pair, leave at the same moment. */
  | { type: 'depart'; departures: { berth: Berth; ferry: number }[]; pair: string | null }
  /** The next ferry of the schedule arrives empty; `tide` says which capacity applies in a level with tide. */
  | { type: 'arrive'; berth: Berth; ferry: number; color: ColorId; capacity: number; tide: 'high' | 'low' | null }
  /** The schedule of the berth is complete, the berth stays empty. */
  | { type: 'scheduleComplete'; berth: Berth }
  | { type: 'gate'; gate: number; cell: Cell; open: boolean }
  /** A switch car turned 90° clockwise to `dir`. */
  | { type: 'turn'; carId: number; dir: Direction }
  /** Departures still needed to free the frozen car dropped to `remaining` (at least 1). */
  | { type: 'thaw'; carId: number; remaining: number }
  | { type: 'iceCrack'; carId: number }
  /** The sea changed phase: 0 high tide, 1 low tide; `departures` is the total so far. */
  | { type: 'tide'; phase: 0 | 1; departures: number }
  | { type: 'reveal'; carId: number; color: ColorId }
  | { type: 'win' }
  | { type: 'lose'; reason: LossReason }

/** First thing that keeps a car from leaving, for the short highlight (BRIEF §3 edge cases). */
export type Obstacle =
  /** `cell` is the first occupied cell on the path; for a van it may be its tail. */
  | { kind: 'car'; carId: number; cell: Cell }
  | { kind: 'gate'; gate: number; cell: Cell }
  | { kind: 'oneway'; cell: Cell; dir: Direction }
  | { kind: 'ice'; carId: number; remaining: number }
  /** Free queue places are fewer than the car size. */
  | { kind: 'queue'; free: number; needed: number }

export type ExitRejection = Obstacle | { kind: 'notOnGrid' } | { kind: 'notPlaying' }

export type ExitResult = { ok: true; game: Game; events: GameEvent[] } | { ok: false; rejection: ExitRejection }

/** Undo or +1 space: applied, or nothing changed. Events are the reveals after Undo; +1 space has none. */
export type BoosterResult = { ok: true; game: Game; events: GameEvent[] } | { ok: false }

export type ShuffleResult =
  /** `from` and `to` are head cells. */
  | { ok: true; game: Game; events: GameEvent[]; moves: { carId: number; from: Cell; to: Cell }[] }
  /** `unavailable`: the status does not allow it; `unsolvable`: no tried layout was solvable, the game is kept. */
  | { ok: false; reason: 'unavailable' | 'unsolvable' }

/** Solver answer from one state, without boosters. `order` is the first winning order of car IDs found. */
export type SolveResult =
  | { result: 'win'; order: number[]; visited: number }
  | { result: 'none'; visited: number }
  /** The state limit ran out before an answer. */
  | { result: 'limit'; visited: number }
