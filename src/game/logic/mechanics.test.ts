// Rules of a move and every mechanic (BRIEF §3, §15 point 1 and the edge-case table), played through `exitCar`.

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { DIRECTIONS, type Direction, type Level } from '../../content/types.ts'
import { validateLevel } from '../../content/validate.ts'
import {
  arrowOf,
  berthView,
  cellsOf,
  createGame,
  exitBlocker,
  exitCar,
  gateOpen,
  iceLeft,
  isCovered,
  leftHasPriority,
  rampFor,
  tideState,
  undo,
} from './game.ts'
import type { Game, GameEvent } from './types.ts'

/** A test level; it must pass the content schema, so the rules never see data a real level could not have. */
function level(document: Level): Level {
  assert.deepEqual(validateLevel(document, 'fixture'), [])
  return document
}

const start = (document: Level): Game => createGame(level(document), { levelNumber: 1, spaceLimit: 1 })

function move(game: Game, carId: number): { game: Game; events: GameEvent[] } {
  const result = exitCar(game, carId)
  assert.ok(result.ok, `car ${carId} rejected: ${JSON.stringify(!result.ok && result.rejection)}`)
  return result
}

const play = (game: Game, order: number[]): Game => order.reduce((current, carId) => move(current, carId).game, game)
const types = (events: GameEvent[]) => events.map((event) => event.type)
const ofType = <T extends GameEvent['type']>(events: GameEvent[], type: T) =>
  events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type)

describe('exit', () => {
  test('works over every edge along the arrow, with the path to the edge and the queue slot', () => {
    const game = start({
      grid: [3, 3],
      cars: [
        [1, 0, 'N', 'R', 1],
        [2, 1, 'E', 'R', 1],
        [1, 2, 'S', 'R', 1],
        [0, 1, 'W', 'R', 1],
      ],
      berths: [[['R', 4]], []],
    })
    const expected: [number, [number, number], [number, number]][] = [
      [0, [1, 0], [1, -1]],
      [1, [2, 1], [3, 1]],
      [2, [1, 2], [1, 3]],
      [3, [0, 1], [-1, 1]],
    ]
    for (const [carId, from, edge] of expected) {
      const [exit] = move(game, carId).events
      assert.deepEqual(exit, { type: 'exit', carId, from, dir: game.rules.cars[carId].dir, path: [], edge, slot: 0 })
    }
    const long = start({ grid: [4, 2], cars: [[0, 1, 'E', 'R', 1]], berths: [[['R', 1]], []] })
    assert.deepEqual(move(long, 0).events[0], {
      type: 'exit', carId: 0, from: [0, 1], dir: 'E', path: [[1, 1], [2, 1], [3, 1]], edge: [4, 1], slot: 0,
    })
  })

  test('a car in the way blocks the exit and is the first obstacle; nothing changes', () => {
    const game = start({
      grid: [4, 2],
      cars: [
        [0, 0, 'E', 'R', 1],
        [2, 0, 'N', 'B', 1],
        [3, 0, 'N', 'B', 1],
      ],
      berths: [[['R', 1]], [['B', 2]]],
    })
    assert.deepEqual(exitCar(game, 0), { ok: false, rejection: { kind: 'car', carId: 1, cell: [2, 0] } })
    assert.deepEqual(exitBlocker(game, 0), { kind: 'car', carId: 1, cell: [2, 0] })
    assert.equal(exitCar(play(game, [1, 2]), 0).ok, true)
  })

  test('a car no longer on the grid and an unknown car are rejected', () => {
    const game = move(start({ grid: [2, 2], cars: [[0, 0, 'N', 'R', 1], [1, 0, 'N', 'R', 1]], berths: [[['R', 2]], []] }), 0).game
    assert.deepEqual(exitCar(game, 0), { ok: false, rejection: { kind: 'notOnGrid' } })
    assert.deepEqual(exitCar(game, 7), { ok: false, rejection: { kind: 'notOnGrid' } })
  })
})

describe('queue and boarding', () => {
  test('FIFO: the oldest car boards, an older car that fits nowhere is skipped', () => {
    const game = start({
      grid: [3, 2],
      cars: [
        [0, 0, 'N', 'B', 1],
        [1, 0, 'N', 'G', 1],
        [2, 0, 'N', 'R', 1],
      ],
      berths: [[['R', 1], ['B', 1]], [['G', 1]]],
    })
    const waiting = move(game, 0)
    assert.deepEqual(types(waiting.events), ['exit'])
    assert.deepEqual(waiting.game.board.queue, [0])
    const skipped = move(waiting.game, 1)
    assert.deepEqual(skipped.events.slice(0, 2), [
      { type: 'exit', carId: 1, from: [1, 0], dir: 'N', path: [], edge: [1, -1], slot: 1 },
      { type: 'board', carId: 1, slot: 1, berth: 1, ferry: 0, deckSlot: 0 },
    ])
    assert.deepEqual(skipped.game.board.queue, [0])
    // The red departure brings the blue ferry, and the waiting blue car boards in the same move.
    const cascade = move(skipped.game, 2)
    assert.deepEqual(types(cascade.events), ['exit', 'board', 'depart', 'arrive', 'board', 'depart', 'scheduleComplete', 'win'])
    assert.deepEqual(cascade.game.status, { phase: 'won' })
  })

  test('same colour on both berths: the left ferry takes the car first', () => {
    const game = start({
      grid: [2, 2],
      cars: [
        [0, 0, 'N', 'B', 1],
        [1, 0, 'N', 'B', 1],
      ],
      berths: [[['B', 1]], [['B', 1]]],
    })
    assert.equal(leftHasPriority(game), true)
    assert.equal(rampFor(game, 0), 0)
    const first = move(game, 1)
    assert.deepEqual(ofType(first.events, 'board'), [{ type: 'board', carId: 1, slot: 0, berth: 0, ferry: 0, deckSlot: 0 }])
    assert.equal(leftHasPriority(first.game), false)
    assert.equal(rampFor(first.game, 0), 1)
    assert.equal(ofType(move(first.game, 0).events, 'board')[0].berth, 1)
  })

  test('a van takes two queue places and two deck units; with one place left it stays and a smaller car boards', () => {
    const game = start({
      grid: [4, 2],
      cars: [
        [0, 0, 'N', 'R', 1],
        [1, 0, 'N', 'R', 1],
        [2, 0, 'N', 'R', 2],
        [3, 0, 'N', 'R', 1],
      ],
      berths: [[['R', 3], ['R', 2]], []],
    })
    const vanWaits = play(game, [0, 1])
    const van = move(vanWaits, 2)
    assert.deepEqual(types(van.events), ['exit'])
    assert.equal(berthView(van.game, 0).used, 2)
    assert.equal(rampFor(van.game, 2), null)
    const smaller = move(van.game, 3)
    assert.deepEqual(smaller.events, [
      { type: 'exit', carId: 3, from: [3, 0], dir: 'N', path: [], edge: [3, -1], slot: 2 },
      { type: 'board', carId: 3, slot: 2, berth: 0, ferry: 0, deckSlot: 2 },
      { type: 'depart', departures: [{ berth: 0, ferry: 0 }], pair: null },
      { type: 'arrive', berth: 0, ferry: 1, color: 'R', capacity: 2, tide: null },
      { type: 'board', carId: 2, slot: 0, berth: 0, ferry: 1, deckSlot: 0 },
      { type: 'depart', departures: [{ berth: 0, ferry: 1 }], pair: null },
      { type: 'scheduleComplete', berth: 0 },
      { type: 'win' },
    ])
  })

  // Row 0: four blue cars, the red rescuer and a green van; a yellow car below. The red ferry brings the big blue one.
  const rescue: Level = {
    grid: [6, 2],
    cars: [
      [0, 0, 'N', 'B', 1],
      [1, 0, 'N', 'B', 1],
      [2, 0, 'N', 'B', 1],
      [3, 0, 'N', 'B', 1],
      [4, 0, 'N', 'R', 1],
      [5, 0, 'N', 'G', 2],
      [0, 1, 'S', 'Y', 1],
    ],
    berths: [[['R', 1], ['B', 4]], [['Y', 1], ['G', 2]]],
  }

  test('with one free place a van is refused with the free count, a single car is accepted', () => {
    const four = play(start(rescue), [0, 1, 2, 3])
    assert.deepEqual(exitCar(four, 5), { ok: false, rejection: { kind: 'queue', free: 1, needed: 2 } })
    assert.equal(exitCar(four, 4).ok, true)
  })

  test('a car entering the fifth place that boards starts the cascade, and play goes on', () => {
    const saved = move(play(start(rescue), [0, 1, 2, 3]), 4)
    assert.equal((saved.events[0] as { slot: number }).slot, 4)
    assert.deepEqual(types(saved.events), [
      'exit', 'board', 'depart', 'arrive', 'board', 'board', 'board', 'board', 'depart', 'scheduleComplete',
    ])
    assert.deepEqual(saved.game.status, { phase: 'playing' })
    assert.deepEqual(saved.game.board.queue, [])
    assert.equal(saved.game.peakOccupancy, 4)
    assert.deepEqual(play(saved.game, [6, 5]).status, { phase: 'won' })
  })

  test('a full queue after the move settles loses with reason queueFull', () => {
    const lost = move(play(start(rescue), [0, 1, 2]), 5)
    assert.deepEqual(lost.game.status, { phase: 'lost', reason: 'queueFull' })
    assert.deepEqual(lost.events.at(-1), { type: 'lose', reason: 'queueFull' })
    assert.deepEqual(exitCar(lost.game, 4), { ok: false, rejection: { kind: 'notPlaying' } })
  })

  test('full queue and no free way at once: the full queue is the reason', () => {
    const game = play(
      start({
        grid: [5, 2],
        cars: [
          [0, 0, 'N', 'B', 1],
          [1, 0, 'N', 'B', 1],
          [2, 0, 'N', 'B', 1],
          [3, 0, 'N', 'B', 1],
          [4, 0, 'N', 'B', 1],
          [0, 1, 'E', 'R', 1],
          [1, 1, 'W', 'R', 1],
        ],
        berths: [[['R', 1], ['B', 4]], [['R', 1], ['B', 1]]],
      }),
      [0, 1, 2, 3, 4],
    )
    assert.deepEqual(game.status, { phase: 'lost', reason: 'queueFull' })
  })

  test('no legal exit left with free places loses with reason noExit', () => {
    const game = start({
      grid: [2, 2],
      cars: [
        [0, 0, 'E', 'R', 1],
        [1, 0, 'W', 'B', 1],
        [0, 1, 'S', 'G', 1],
      ],
      berths: [[['G', 1]], [['R', 1], ['B', 1]]],
    })
    const stuck = move(game, 2)
    assert.deepEqual(types(stuck.events), ['exit', 'board', 'depart', 'scheduleComplete', 'lose'])
    assert.deepEqual(stuck.game.status, { phase: 'lost', reason: 'noExit' })
  })

  test('a completed schedule leaves its berth empty and it takes no more cars', () => {
    const game = move(
      start({
        grid: [2, 2],
        cars: [
          [0, 0, 'N', 'B', 1],
          [1, 0, 'N', 'R', 1],
        ],
        berths: [[['B', 1]], [['R', 1]]],
      }),
      0,
    )
    assert.deepEqual(ofType(game.events, 'scheduleComplete'), [{ type: 'scheduleComplete', berth: 0 }])
    assert.deepEqual(berthView(game.game, 0), { index: 1, active: null, capacity: 0, used: 0, waitingForPartner: false, upcoming: [] })
    assert.equal(rampFor(game.game, 1), 1)
  })

  test('win needs an empty grid, an empty queue and every ferry gone', () => {
    const lastFerryStays = start({
      grid: [2, 2],
      cars: [[0, 0, 'N', 'B', 1]],
      berths: [[['B', 2, null, 1]], []],
      tide: { period: 2 },
    })
    const stays = move(lastFerryStays, 0)
    assert.deepEqual(stays.game.status, { phase: 'lost', reason: 'noExit' })
    assert.deepEqual(types(stays.events), ['exit', 'board', 'lose'])
  })
})

describe('gates', () => {
  // Two gates of the left berth, open after an odd number of its departures; the second is approached from the east.
  const gates = (): Game =>
    start({
      grid: [3, 3],
      cars: [
        [0, 0, 'E', 'R', 1],
        [2, 1, 'W', 'Y', 1],
        [0, 2, 'S', 'B', 1],
      ],
      berths: [[['B', 1], ['R', 1], ['Y', 1]], []],
      gates: [
        [1, 0, 0, 1],
        [1, 1, 0, 1],
      ],
    })

  test('a closed gate blocks from both sides and is the first obstacle', () => {
    const game = gates()
    assert.deepEqual([gateOpen(game, 0), gateOpen(game, 1)], [false, false])
    assert.deepEqual(exitBlocker(game, 0), { kind: 'gate', gate: 0, cell: [1, 0] })
    assert.deepEqual(exitBlocker(game, 1), { kind: 'gate', gate: 1, cell: [1, 1] })
  })

  test('each departure of its berth switches the gate; a gate closing after the move does not undo it', () => {
    const opened = move(gates(), 2)
    assert.deepEqual(ofType(opened.events, 'gate'), [
      { type: 'gate', gate: 0, cell: [1, 0], open: true },
      { type: 'gate', gate: 1, cell: [1, 1], open: true },
    ])
    // Car 0 drives through the open gate; its own boarding sends the ferry away and the gates close behind it.
    const through = move(opened.game, 0)
    assert.deepEqual(through.events[0], { type: 'exit', carId: 0, from: [0, 0], dir: 'E', path: [[1, 0], [2, 0]], edge: [3, 0], slot: 0 })
    assert.deepEqual(ofType(through.events, 'gate').map((event) => event.open), [false, false])
    assert.deepEqual(exitBlocker(through.game, 1), { kind: 'gate', gate: 1, cell: [1, 1] })
    assert.deepEqual(through.game.status, { phase: 'lost', reason: 'noExit' })
  })
})

describe('switch cars', () => {
  test('every departure of the assigned berth turns the arrow 90° clockwise, the other berth does not', () => {
    let game = start({
      grid: [3, 3],
      cars: [
        [1, 1, 'N', 'R', 1],
        [0, 0, 'N', 'B', 1],
        [2, 0, 'N', 'B', 1],
        [0, 2, 'S', 'B', 1],
        [2, 2, 'S', 'G', 1],
      ],
      berths: [[['B', 1], ['B', 1], ['B', 1], ['R', 1]], [['G', 1]]],
      switches: { '0': 0 },
    })
    const turns: (Direction | null)[] = []
    for (const carId of [1, 4, 2, 3]) {
      const result = move(game, carId)
      turns.push(ofType(result.events, 'turn')[0]?.dir ?? null)
      game = result.game
    }
    assert.deepEqual(turns, ['E', null, 'S', 'W'])
    assert.equal(arrowOf(game, 0), 'W')
    assert.deepEqual(move(game, 0).events[0], { type: 'exit', carId: 0, from: [1, 1], dir: 'W', path: [[0, 1]], edge: [-1, 1], slot: 0 })
  })
})

describe('pairs', () => {
  // Level 81: A fills the left pair ferry, which waits; B–E queue; F fills the right one and both leave at once.
  const pairLevel: Level = {
    grid: [5, 2],
    cars: [
      [0, 0, 'W', 'R', 1],
      [1, 0, 'W', 'Y', 1],
      [2, 0, 'W', 'O', 1],
      [3, 0, 'W', 'P', 1],
      [4, 0, 'W', 'W', 1],
      [4, 1, 'E', 'B', 1],
      [3, 1, 'E', 'G', 1],
      [2, 1, 'E', 'V', 1],
      [1, 1, 'E', 'T', 1],
    ],
    berths: [[['R', 1, 'Q'], ['Y', 1], ['O', 1], ['P', 1], ['W', 1]], [['B', 1, 'Q'], ['G', 1], ['V', 1], ['T', 1]]],
  }

  test('a full pair ferry waits for its partner and blocks its berth', () => {
    const waiting = move(start(pairLevel), 0)
    assert.deepEqual(types(waiting.events), ['exit', 'board'])
    assert.equal(berthView(waiting.game, 0).waitingForPartner, true)
    const queued = play(waiting.game, [1, 2, 3, 4])
    assert.deepEqual(queued.board.queue, [1, 2, 3, 4])
    assert.equal(berthView(queued, 0).waitingForPartner, true)
  })

  test('both full pair ferries leave together, both berths get their next ferry before anyone boards', () => {
    const queued = play(start(pairLevel), [0, 1, 2, 3, 4])
    const together = move(queued, 5)
    assert.deepEqual(together.events.slice(0, 5), [
      { type: 'exit', carId: 5, from: [4, 1], dir: 'E', path: [], edge: [5, 1], slot: 4 },
      { type: 'board', carId: 5, slot: 4, berth: 1, ferry: 0, deckSlot: 0 },
      { type: 'depart', departures: [{ berth: 0, ferry: 0 }, { berth: 1, ferry: 0 }], pair: 'Q' },
      { type: 'arrive', berth: 0, ferry: 1, color: 'Y', capacity: 1, tide: null },
      { type: 'arrive', berth: 1, ferry: 1, color: 'G', capacity: 1, tide: null },
    ])
    assert.equal(together.events[5].type, 'board')
    assert.deepEqual(together.game.status, { phase: 'playing' })
  })
})

describe('tarps', () => {
  const covered = (): Game =>
    start({
      grid: [2, 2],
      cars: [
        [0, 0, 'S', 'R', 1],
        [0, 1, 'S', 'B', 1],
        [1, 0, 'N', 'G', 1],
      ],
      berths: [[['B', 1], ['R', 1]], [['G', 1]]],
      tarps: [0],
    })

  test('the colour is revealed once the settled move leaves the car a free way, and Undo keeps it', () => {
    const game = covered()
    assert.equal(isCovered(game, 0), true)
    const stillCovered = move(game, 2)
    assert.equal(ofType(stillCovered.events, 'reveal').length, 0)
    const freed = move(stillCovered.game, 1)
    assert.deepEqual(ofType(freed.events, 'reveal'), [{ type: 'reveal', carId: 0, color: 'R' }])
    assert.equal(isCovered(freed.game, 0), false)
    const undone = undo(freed.game)
    assert.ok(undone.ok)
    assert.deepEqual(undone.events, [])
    assert.equal(isCovered(undone.game, 0), false)
    assert.deepEqual(undone.game.revealed, [0])
  })
})

describe('ice', () => {
  test('a frozen car is refused with the departures left; each departure lowers it until it cracks', () => {
    let game = start({
      grid: [3, 2],
      cars: [
        [0, 0, 'N', 'R', 1],
        [1, 0, 'N', 'B', 1],
        [2, 0, 'N', 'G', 1],
      ],
      berths: [[['B', 1], ['G', 1], ['R', 1]], []],
      ice: { '0': 2 },
    })
    assert.deepEqual(exitCar(game, 0), { ok: false, rejection: { kind: 'ice', carId: 0, remaining: 2 } })
    const first = move(game, 1)
    assert.deepEqual(ofType(first.events, 'thaw'), [{ type: 'thaw', carId: 0, remaining: 1 }])
    game = first.game
    assert.equal(iceLeft(game, 0), 1)
    const second = move(game, 2)
    assert.deepEqual(ofType(second.events, 'iceCrack'), [{ type: 'iceCrack', carId: 0 }])
    assert.equal(iceLeft(second.game, 0), 0)
    assert.deepEqual(move(second.game, 0).game.status, { phase: 'won' })
  })

  test('a pair departure counts as two', () => {
    const game = start({
      grid: [3, 2],
      cars: [
        [0, 0, 'N', 'R', 1],
        [1, 0, 'N', 'B', 1],
        [2, 0, 'N', 'G', 1],
      ],
      berths: [[['B', 1, 'Q'], ['R', 1]], [['G', 1, 'Q']]],
      ice: { '0': 2 },
    })
    const pair = move(move(game, 1).game, 2)
    assert.deepEqual(ofType(pair.events, 'iceCrack'), [{ type: 'iceCrack', carId: 0 }])
    assert.equal(ofType(pair.events, 'thaw').length, 0)
    assert.equal(exitBlocker(pair.game, 0), null)
  })
})

describe('tide', () => {
  test('first ferries have high-tide capacity; a ferry called by a chain departure takes the phase after it', () => {
    let game = start({
      grid: [4, 2],
      cars: [
        [0, 0, 'N', 'R', 1],
        [1, 0, 'N', 'B', 1],
        [2, 0, 'N', 'G', 1],
        [3, 0, 'N', 'Y', 1],
      ],
      berths: [[['B', 1], ['R', 1], ['G', 2, null, 1]], [['Y', 2, null, 1]]],
      tide: { period: 2 },
    })
    assert.equal(berthView(game, 1).capacity, 2)
    assert.deepEqual(tideState(game), { phase: 0, departures: 0, untilChange: 2 })
    game = move(game, 0).game
    // B leaves (1 departure, still high), red arrives, the waiting red boards and leaves (2: low tide), green arrives.
    const chain = move(game, 1)
    assert.deepEqual(
      chain.events.filter((event) => event.type === 'arrive' || event.type === 'tide'),
      [
        { type: 'arrive', berth: 0, ferry: 1, color: 'R', capacity: 1, tide: null },
        { type: 'tide', phase: 1, departures: 2 },
        { type: 'arrive', berth: 0, ferry: 2, color: 'G', capacity: 1, tide: 'low' },
      ],
    )
    assert.deepEqual(tideState(chain.game), { phase: 1, departures: 2, untilChange: 2 })
    // The right ferry arrived at the start and keeps its high-tide capacity of 2 through low tide.
    assert.equal(berthView(chain.game, 1).capacity, 2)
  })

  test('both ferries called by a pair departure take the phase after both departures', () => {
    const game = start({
      grid: [4, 2],
      cars: [
        [0, 0, 'N', 'B', 1],
        [1, 0, 'N', 'G', 1],
        [2, 0, 'N', 'R', 1],
        [3, 0, 'N', 'Y', 1],
      ],
      berths: [[['B', 1, 'Q'], ['R', 2, null, 1]], [['G', 1, 'Q'], ['Y', 2, null, 1]]],
      tide: { period: 2 },
    })
    const pair = move(move(game, 0).game, 1)
    assert.deepEqual(ofType(pair.events, 'arrive').map(({ berth, capacity, tide }) => [berth, capacity, tide]), [
      [0, 1, 'low'],
      [1, 1, 'low'],
    ])
    assert.deepEqual(play(pair.game, [2, 3]).status, { phase: 'won' })
  })

  test('a ferry that arrives bigger than the cars left of its colour never leaves: no exit', () => {
    const game = start({
      grid: [2, 2],
      cars: [
        [0, 0, 'N', 'B', 1],
        [1, 0, 'N', 'R', 1],
      ],
      berths: [[['B', 1], ['R', 2, null, 1]], []],
      tide: { period: 2 },
    })
    const arrived = move(game, 0)
    assert.deepEqual(ofType(arrived.events, 'arrive'), [{ type: 'arrive', berth: 0, ferry: 1, color: 'R', capacity: 2, tide: 'high' }])
    assert.deepEqual(move(arrived.game, 1).game.status, { phase: 'lost', reason: 'noExit' })
  })
})

describe('one-way cells', () => {
  const opposite: Record<Direction, [number, number]> = { N: [1, 2], E: [0, 1], S: [1, 0], W: [2, 1] }

  test('a car may cross only in the lane direction, in each of the four directions', () => {
    for (const lane of DIRECTIONS) {
      for (const dir of DIRECTIONS) {
        const [x, y] = opposite[dir]
        const game = start({ grid: [3, 3], cars: [[x, y, dir, 'R', 1]], berths: [[['R', 1]], []], oneway: [[1, 1, lane]] })
        const blocker = exitBlocker(game, 0)
        if (dir === lane) assert.equal(blocker, null, `${dir} over ${lane}`)
        else assert.deepEqual(blocker, { kind: 'oneway', cell: [1, 1], dir: lane }, `${dir} over ${lane}`)
      }
    }
  })
})

describe('two-cell vans', () => {
  const occupied = (game: Game, carId: number) =>
    game.board.cellCar.flatMap((other, cell) => (other === carId ? [[cell % game.rules.width, Math.floor(cell / game.rules.width)]] : []))

  test('a van covers its head and the cell behind it and leaves over every edge from its head', () => {
    // Heads on the edge, tails one cell inwards against the arrow.
    const game = start({
      grid: [4, 4],
      cars: [
        [1, 0, 'N', 'R', 2],
        [3, 1, 'E', 'R', 2],
        [2, 3, 'S', 'R', 2],
        [0, 2, 'W', 'R', 2],
      ],
      berths: [[['R', 4]], [['R', 4]]],
    })
    const expected: [number, [number, number][], [number, number]][] = [
      [0, [[1, 0], [1, 1]], [1, -1]],
      [1, [[3, 1], [2, 1]], [4, 1]],
      [2, [[2, 3], [2, 2]], [2, 4]],
      [3, [[0, 2], [1, 2]], [-1, 2]],
    ]
    for (const [carId, cells, edge] of expected) {
      assert.deepEqual(cellsOf(game, carId), cells)
      assert.deepEqual(occupied(game, carId).sort(), [...cells].sort())
      const after = move(game, carId)
      assert.deepEqual(after.events[0], { type: 'exit', carId, from: cells[0], dir: game.rules.cars[carId].dir, path: [], edge, slot: 0 })
      assert.deepEqual(cellsOf(after.game, carId), [])
      assert.deepEqual(occupied(after.game, carId), [])
    }
  })

  // Van 0 heads south from (1,2) with its tail at (1,1): car 1 drives east into the tail, car 2 west into the head.
  // Van 4 heads east from (2,0) with its tail at (1,0), car 3 stands in front of it.
  const crossing: Level = {
    grid: [4, 3],
    cars: [
      [1, 2, 'S', 'R', 2],
      [0, 1, 'E', 'B', 1],
      [2, 2, 'W', 'B', 1],
      [3, 0, 'E', 'Y', 1],
      [2, 0, 'E', 'G', 2],
    ],
    berths: [[['R', 2], ['Y', 1]], [['B', 2], ['G', 2]]],
  }

  test('both cells block other cars: the tail is the obstacle cell of a path that meets it', () => {
    const game = start(crossing)
    assert.deepEqual(exitBlocker(game, 1), { kind: 'car', carId: 0, cell: [1, 1] })
    assert.deepEqual(exitBlocker(game, 2), { kind: 'car', carId: 0, cell: [1, 2] })
    const gone = move(game, 0).game
    assert.equal(exitBlocker(gone, 1), null)
    assert.equal(exitBlocker(gone, 2), null)
    assert.deepEqual(move(gone, 1).events[0], { type: 'exit', carId: 1, from: [0, 1], dir: 'E', path: [[1, 1], [2, 1], [3, 1]], edge: [4, 1], slot: 0 })
  })

  test('a van waits for the car in front of its head, then drives the path from its head as one piece', () => {
    const game = start(crossing)
    assert.deepEqual(exitCar(game, 4), { ok: false, rejection: { kind: 'car', carId: 3, cell: [3, 0] } })
    const free = move(game, 3).game
    const van = move(free, 4)
    assert.deepEqual(van.events[0], { type: 'exit', carId: 4, from: [2, 0], dir: 'E', path: [[3, 0]], edge: [4, 0], slot: 1 })
    assert.deepEqual(occupied(van.game, 4), [])
    assert.deepEqual(play(van.game, [0, 1, 2]).status, { phase: 'won' })
  })

  test('Undo puts a van back on both of its cells', () => {
    const game = move(start(crossing), 0).game
    const back = undo(game)
    assert.ok(back.ok)
    assert.deepEqual(cellsOf(back.game, 0), [[1, 2], [1, 1]])
    assert.deepEqual(occupied(back.game, 0).sort(), [[1, 1], [1, 2]])
    assert.deepEqual(exitBlocker(back.game, 1), { kind: 'car', carId: 0, cell: [1, 1] })
  })

  test('gates: a closed gate on the path of the head holds the van until a departure opens it', () => {
    const game = start({
      grid: [4, 2],
      cars: [
        [1, 0, 'W', 'B', 2],
        [3, 1, 'N', 'R', 1],
      ],
      berths: [[['R', 1]], [['B', 2]]],
      gates: [[0, 0, 0, 1]],
    })
    assert.deepEqual(exitBlocker(game, 0), { kind: 'gate', gate: 0, cell: [0, 0] })
    const open = move(game, 1).game
    assert.equal(gateOpen(open, 0), true)
    assert.deepEqual(move(open, 0).events[0], { type: 'exit', carId: 0, from: [1, 0], dir: 'W', path: [[0, 0]], edge: [-1, 0], slot: 0 })
  })

  test('switches: a van cannot have one', () => {
    const document: Level = { grid: [2, 2], cars: [[0, 0, 'N', 'R', 2]], berths: [[['R', 2]], []], switches: { '0': 0 } }
    assert.deepEqual(validateLevel(document, 'van'), ['van switches.0: car 0 is a van and cannot have a switch'])
  })

  test('pairs: a van fills a pair ferry and waits for the partner; both leave together', () => {
    const game = start({
      grid: [2, 2],
      cars: [
        [0, 0, 'N', 'R', 2],
        [1, 0, 'N', 'B', 1],
      ],
      berths: [[['R', 2, 'A']], [['B', 1, 'A']]],
    })
    const van = move(game, 0)
    assert.deepEqual(types(van.events), ['exit', 'board'])
    assert.equal(berthView(van.game, 0).waitingForPartner, true)
    const partner = move(van.game, 1)
    assert.deepEqual(ofType(partner.events, 'depart'), [
      { type: 'depart', departures: [{ berth: 0, ferry: 0 }, { berth: 1, ferry: 0 }], pair: 'A' },
    ])
    assert.deepEqual(partner.game.status, { phase: 'won' })
  })

  test('tarp: a covered van is revealed once its head has a free way', () => {
    const game = start({
      grid: [2, 3],
      cars: [
        [0, 1, 'N', 'R', 2],
        [0, 0, 'N', 'B', 1],
        [1, 0, 'N', 'B', 1],
      ],
      berths: [[['R', 2]], [['B', 2]]],
      tarps: [0],
    })
    assert.equal(isCovered(game, 0), true)
    const revealed = move(game, 1)
    assert.deepEqual(ofType(revealed.events, 'reveal'), [{ type: 'reveal', carId: 0, color: 'R' }])
    assert.equal(isCovered(revealed.game, 0), false)
  })

  test('ice: a frozen van is refused with the departures left and leaves once it cracks', () => {
    const game = start({
      grid: [2, 2],
      cars: [
        [0, 0, 'N', 'R', 2],
        [1, 0, 'N', 'B', 1],
      ],
      berths: [[['R', 2]], [['B', 1]]],
      ice: { '0': 1 },
    })
    assert.deepEqual(exitCar(game, 0), { ok: false, rejection: { kind: 'ice', carId: 0, remaining: 1 } })
    const cracked = move(game, 1)
    assert.deepEqual(ofType(cracked.events, 'iceCrack'), [{ type: 'iceCrack', carId: 0 }])
    assert.deepEqual(move(cracked.game, 0).game.status, { phase: 'won' })
  })

  test('tide: a van needs two free deck units, so a low-tide ferry of capacity 1 never takes it', () => {
    const tidal = (period: 2 | 3): Game =>
      start({
        grid: [2, 3],
        cars: [
          [0, 0, 'N', 'B', 1],
          [1, 0, 'N', 'Y', 1],
          [0, 1, 'N', 'R', 2],
        ],
        berths: [[['B', 1], ['Y', 1], ['R', 2, null, 1]], []],
        tide: { period },
      })
    const high = play(tidal(3), [0, 1])
    assert.equal(berthView(high, 0).capacity, 2)
    assert.deepEqual(move(high, 2).game.status, { phase: 'won' })
    const low = play(tidal(2), [0, 1])
    assert.equal(berthView(low, 0).capacity, 1)
    const stuck = move(low, 2).game
    assert.deepEqual([stuck.board.queue, stuck.status], [[2], { phase: 'lost', reason: 'noExit' }])
  })

  test('one-way cells: the van crosses a lane only in its direction', () => {
    const lane = (dir: Direction): Game =>
      start({ grid: [3, 2], cars: [[1, 0, 'W', 'R', 2]], berths: [[['R', 2]], []], oneway: [[0, 0, dir]] })
    assert.deepEqual(move(lane('W'), 0).events[0], { type: 'exit', carId: 0, from: [1, 0], dir: 'W', path: [[0, 0]], edge: [-1, 0], slot: 0 })
    assert.deepEqual(exitBlocker(lane('E'), 0), { kind: 'oneway', cell: [0, 0], dir: 'E' })
  })
})
