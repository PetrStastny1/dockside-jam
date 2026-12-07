// The rules of a move (BRIEF §3 steps 1–4) over a plain board. This is the only place that knows them: the game
// (`game.ts`), the in-game solver (`solver.ts`) and the level tools (WP04) all move through `applyExit`.

import { DIRECTIONS, type Direction, type FerryData, type Level } from '../../content/types.ts'
import type { Berth, Board, Cell, ExitRejection, FerryRules, GameEvent, GameStatus, Obstacle, Rules } from './types.ts'

/** Waiting places of the queue before +1 space (BRIEF §3). */
export const QUEUE_CAPACITY = 5

const STEP: Record<Direction, Cell> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }
const BERTHS: readonly Berth[] = [0, 1]

const ferryRules = ([color, capacity, pair = null, lowCapacity = capacity]: FerryData): FerryRules => ({
  color,
  capacity,
  lowCapacity,
  pair,
})

export function compileRules(level: Level): Rules {
  const [width, height] = level.grid
  const tarps = new Set(level.tarps ?? [])
  const gateAt: number[] = Array.from({ length: width * height }, () => -1)
  const onewayAt: (Direction | null)[] = Array.from({ length: width * height }, () => null)
  const gates = (level.gates ?? []).map(([x, y, berth, openParity], index) => {
    gateAt[x + y * width] = index
    return { cell: [x, y] as const, berth, openParity }
  })
  for (const [x, y, dir] of level.oneway ?? []) onewayAt[x + y * width] = dir
  return {
    width,
    height,
    cars: level.cars.map(([, , dir, color, size], id) => ({
      color,
      size,
      dir,
      switchBerth: level.switches?.[String(id)] ?? null,
      ice: level.ice?.[String(id)] ?? 0,
      tarp: tarps.has(id),
    })),
    schedules: [level.berths[0].map(ferryRules), level.berths[1].map(ferryRules)],
    gates,
    gateAt,
    onewayAt,
    tidePeriod: level.tide?.period ?? null,
  }
}

/** Cell indices of the vehicle with its head on `head`: a van also covers the cell behind it against its arrow. */
export function carCells(rules: Rules, carId: number, head: number): number[] {
  const { size, dir } = rules.cars[carId]
  if (size === 1) return [head]
  const [dx, dy] = STEP[dir]
  return [head, head - dx - dy * rules.width]
}

/** Board at the start of the level: empty queue, first ferries empty with their high-tide capacity. */
export function startBoard(rules: Rules, level: Level): Board {
  const cellCar: number[] = Array.from({ length: rules.width * rules.height }, () => -1)
  const carCell = level.cars.map(([x, y], id) => {
    const head = x + y * rules.width
    for (const cell of carCells(rules, id, head)) cellCar[cell] = id
    return head
  })
  return {
    carCell,
    cellCar,
    queue: [],
    queueCapacity: QUEUE_CAPACITY,
    ferry: [0, 0],
    deck: [0, 0],
    capacity: [rules.schedules[0][0]?.capacity ?? 0, rules.schedules[1][0]?.capacity ?? 0],
  }
}

export const cellOf = (rules: Rules, index: number): Cell => [index % rules.width, Math.floor(index / rules.width)]

/** Departures from both berths since the start; a pair counts 2. */
export const departures = (board: Board): number => board.ferry[0] + board.ferry[1]

/** 0 high tide, 1 low tide. Always 0 in a level without tide. */
export const tidePhase = (rules: Rules, departed: number): 0 | 1 =>
  rules.tidePeriod === null ? 0 : (Math.floor(departed / rules.tidePeriod) % 2 as 0 | 1)

export const activeFerry = (rules: Rules, board: Board, berth: Berth): FerryRules | null =>
  rules.schedules[berth][board.ferry[berth]] ?? null

export function carDirection(rules: Rules, board: Board, carId: number): Direction {
  const car = rules.cars[carId]
  if (car.switchBerth === null) return car.dir
  return DIRECTIONS[(DIRECTIONS.indexOf(car.dir) + board.ferry[car.switchBerth]) % DIRECTIONS.length]
}

/** Departures still needed before the car can be chosen, 0 when it is not frozen. */
export const iceRemaining = (rules: Rules, board: Board, carId: number): number =>
  Math.max(0, rules.cars[carId].ice - departures(board))

export function gateIsOpen(rules: Rules, board: Board, gate: number): boolean {
  const { berth, openParity } = rules.gates[gate]
  return board.ferry[berth] % 2 === openParity
}

export const queueUnits = (rules: Rules, board: Board): number =>
  board.queue.reduce((units, carId) => units + rules.cars[carId].size, 0)

/**
 * Cells the car crosses to the edge from its head, and the first car, closed gate or opposing one-way cell on the way.
 * A van's tail only follows the head over cells the head has already crossed.
 */
export function exitPath(
  rules: Rules,
  board: Board,
  carId: number,
): { dir: Direction; path: Cell[]; edge: Cell; blocker: Obstacle | null } {
  const dir = carDirection(rules, board, carId)
  const [dx, dy] = STEP[dir]
  const path: Cell[] = []
  let [x, y] = cellOf(rules, board.carCell[carId])
  for (x += dx, y += dy; x >= 0 && x < rules.width && y >= 0 && y < rules.height; x += dx, y += dy) {
    const index = x + y * rules.width
    const cell: Cell = [x, y]
    const other = board.cellCar[index]
    if (other >= 0) return { dir, path, edge: cell, blocker: { kind: 'car', carId: other, cell } }
    const gate = rules.gateAt[index]
    if (gate >= 0 && !gateIsOpen(rules, board, gate)) return { dir, path, edge: cell, blocker: { kind: 'gate', gate, cell } }
    const oneway = rules.onewayAt[index]
    if (oneway !== null && oneway !== dir) return { dir, path, edge: cell, blocker: { kind: 'oneway', cell, dir: oneway } }
    path.push(cell)
  }
  return { dir, path, edge: [x, y], blocker: null }
}

/** Why the car cannot leave now (ice, then the path, then queue space), `null` when the exit is legal. */
export function exitObstacle(rules: Rules, board: Board, carId: number): ExitRejection | null {
  if (!(board.carCell[carId] >= 0)) return { kind: 'notOnGrid' }
  const remaining = iceRemaining(rules, board, carId)
  if (remaining > 0) return { kind: 'ice', carId, remaining }
  const { blocker } = exitPath(rules, board, carId)
  if (blocker) return blocker
  const free = board.queueCapacity - queueUnits(rules, board)
  const needed = rules.cars[carId].size
  return free < needed ? { kind: 'queue', free, needed } : null
}

/** Car IDs that may leave now, ascending. */
export function legalExits(rules: Rules, board: Board): number[] {
  const exits: number[] = []
  for (let carId = 0; carId < rules.cars.length; carId++) {
    if (board.carCell[carId] >= 0 && exitObstacle(rules, board, carId) === null) exits.push(carId)
  }
  return exits
}

/** The car has an open way over the edge, regardless of ice and queue space (the tarp reveal condition). */
export const hasClearPath = (rules: Rules, board: Board, carId: number): boolean =>
  board.carCell[carId] >= 0 && exitPath(rules, board, carId).blocker === null

/** Step 4: win, loss (full queue has priority over no exit) or play on. Call on a settled board. */
export function outcome(rules: Rules, board: Board): GameStatus {
  const onGrid = board.carCell.some((cell) => cell >= 0)
  if (!onGrid) {
    const schedulesDone = BERTHS.every((berth) => board.ferry[berth] === rules.schedules[berth].length)
    return board.queue.length === 0 && schedulesDone ? { phase: 'won' } : { phase: 'lost', reason: 'noExit' }
  }
  if (legalExits(rules, board).length > 0) return { phase: 'playing' }
  // The queue counts as full also when a car could leave but no longer fits (a van with one place left).
  const queueFull = board.carCell.some(
    (cell, carId) => cell >= 0 && exitObstacle(rules, board, carId)?.kind === 'queue',
  )
  return { phase: 'lost', reason: queueFull || queueUnits(rules, board) === board.queueCapacity ? 'queueFull' : 'noExit' }
}

/**
 * Solver state key (BRIEF §5 Measurement): cars left on the grid, queue order, schedule indices and occupied deck
 * units; with tide also the capacities of the active ferries. Positions are not part of it, so a key is only
 * comparable among boards of one layout.
 */
export function stateKey(rules: Rules, board: Board): string {
  let key = ''
  for (const cell of board.carCell) key += cell >= 0 ? '1' : '0'
  key += `|${board.queue.join(',')}|${board.ferry[0]},${board.ferry[1]}|${board.deck[0]},${board.deck[1]}`
  if (rules.tidePeriod !== null) key += `|${board.capacity[0]},${board.capacity[1]}`
  return key
}

/**
 * Steps 1–3 for a legal exit (check it with `exitObstacle` first): the car joins the queue, then departures and
 * boardings repeat until nothing changes. `emit` receives the events in animation order; the solver leaves it out.
 */
export function applyExit(rules: Rules, board: Board, carId: number, emit?: (event: GameEvent) => void): Board {
  const carCell = [...board.carCell]
  const cellCar = [...board.cellCar]
  const queue = [...board.queue]
  const ferry: [number, number] = [board.ferry[0], board.ferry[1]]
  const deck: [number, number] = [board.deck[0], board.deck[1]]
  const capacity: [number, number] = [board.capacity[0], board.capacity[1]]
  const unitsBefore = (index: number) => queue.slice(0, index).reduce((units, id) => units + rules.cars[id].size, 0)
  const working = (): Board => ({ carCell, cellCar, queue, queueCapacity: board.queueCapacity, ferry, deck, capacity })

  if (emit) {
    const { dir, path, edge } = exitPath(rules, board, carId)
    emit({ type: 'exit', carId, from: cellOf(rules, board.carCell[carId]), dir, path, edge, slot: unitsBefore(queue.length) })
  }
  for (const cell of carCells(rules, carId, carCell[carId])) cellCar[cell] = -1
  carCell[carId] = -1
  queue.push(carId)

  // Step 2: a full single ferry, or both full ferries of a pair. At most one group is ready at a time, because a
  // boarding fills one ferry and an arriving ferry is empty.
  const readyToLeave = (): Berth[] => {
    for (const berth of BERTHS) {
      const active = activeFerry(rules, working(), berth)
      if (!active || deck[berth] < capacity[berth]) continue
      if (active.pair === null) return [berth]
      const other: Berth = berth === 0 ? 1 : 0
      const partner = activeFerry(rules, working(), other)
      if (partner?.pair === active.pair && deck[other] === capacity[other]) return [0, 1]
    }
    return []
  }

  const depart = (berths: Berth[]) => {
    const before = departures(working())
    emit?.({
      type: 'depart',
      departures: berths.map((berth) => ({ berth, ferry: ferry[berth] })),
      pair: activeFerry(rules, working(), berths[0])?.pair ?? null,
    })
    for (const berth of berths) {
      ferry[berth]++
      deck[berth] = 0
    }
    const after = departures(working())
    const phase = tidePhase(rules, after)
    for (const berth of berths) {
      const next = activeFerry(rules, working(), berth)
      capacity[berth] = next === null ? 0 : phase === 0 ? next.capacity : next.lowCapacity
    }
    if (!emit) return
    rules.gates.forEach((gate, index) => {
      if (berths.includes(gate.berth)) emit({ type: 'gate', gate: index, cell: gate.cell, open: gateIsOpen(rules, working(), index) })
    })
    rules.cars.forEach((car, id) => {
      if (carCell[id] < 0) return
      if (car.switchBerth !== null && berths.includes(car.switchBerth)) {
        emit({ type: 'turn', carId: id, dir: carDirection(rules, working(), id) })
      }
      if (car.ice > before) {
        const remaining = car.ice - after
        emit(remaining > 0 ? { type: 'thaw', carId: id, remaining } : { type: 'iceCrack', carId: id })
      }
    })
    if (phase !== tidePhase(rules, before)) emit({ type: 'tide', phase, departures: after })
    for (const berth of berths) {
      const next = activeFerry(rules, working(), berth)
      if (next === null) emit({ type: 'scheduleComplete', berth })
      else {
        const tide = rules.tidePeriod === null || next.lowCapacity === next.capacity ? null : phase === 0 ? 'high' : 'low'
        emit({ type: 'arrive', berth, ferry: ferry[berth], color: next.color, capacity: capacity[berth], tide })
      }
    }
  }

  // Step 3: the oldest waiting car that fits an active ferry of its colour boards, the left berth first.
  const boardOne = (): boolean => {
    for (let index = 0; index < queue.length; index++) {
      const waiting = queue[index]
      const car = rules.cars[waiting]
      const berth = BERTHS.find(
        (candidate) =>
          activeFerry(rules, working(), candidate)?.color === car.color && deck[candidate] + car.size <= capacity[candidate],
      )
      if (berth === undefined) continue
      emit?.({ type: 'board', carId: waiting, slot: unitsBefore(index), berth, ferry: ferry[berth], deckSlot: deck[berth] })
      deck[berth] += car.size
      queue.splice(index, 1)
      return true
    }
    return false
  }

  for (;;) {
    const leaving = readyToLeave()
    if (leaving.length > 0) depart(leaving)
    else if (!boardOne()) break
  }
  return working()
}
