// Undo, +1 space, Shuffle and the screen queries (BRIEF §3 Recovery and boosters), through the game entry points.

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { Level } from '../../content/types.ts'
import { validateLevel } from '../../content/validate.ts'
import {
  addSpace,
  arrowOf,
  canAddSpace,
  canShuffle,
  canUndo,
  cellsOf,
  createGame,
  exitCar,
  gateOpen,
  iceLeft,
  legalExits,
  queueOccupancy,
  shuffle,
  undo,
} from './game.ts'
import { fisherYates, xorshift32 } from './random.ts'
import { solve } from './solver.ts'
import type { Game } from './types.ts'

const prototype = readFileSync(new URL('../../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>
const ids = (letters: string): number[] => letters.split(', ').map((letter) => letter.charCodeAt(0) - 65)
const start = (number: string): Game => createGame(levels[number], { levelNumber: Number(number), spaceLimit: 1 })

function play(game: Game, order: number[]): Game {
  return order.reduce((current, carId) => {
    const result = exitCar(current, carId)
    assert.ok(result.ok, `car ${carId} rejected`)
    return result.game
  }, game)
}

function applied<T extends { ok: boolean }>(result: T): Extract<T, { ok: true }> {
  assert.ok(result.ok)
  return result as Extract<T, { ok: true }>
}

/** Level 3 after the documented loss: full queue C A E G B, cars H and I left, I has a free way. */
const level3Loss = (): Game => play(start('3'), ids('D, F, C, A, E, G, B'))

/** Two cars that block each other after the green car left: no exit, a swap of the two would solve it. */
const deadlock = (): Game => {
  const level: Level = {
    grid: [2, 2],
    cars: [
      [0, 0, 'E', 'R', 1],
      [1, 0, 'W', 'B', 1],
      [0, 1, 'S', 'G', 1],
    ],
    berths: [[['G', 1]], [['R', 1], ['B', 1]]],
  }
  assert.deepEqual(validateLevel(level, 'deadlock'), [])
  return play(createGame(level, { levelNumber: 7, spaceLimit: 1 }), [2])
}

describe('undo', () => {
  test('takes back the last exit with queue, cars, ferries, gates and arrows; history is a stack', () => {
    const level41 = start('41')
    const opened = play(level41, ids('A'))
    assert.equal(gateOpen(opened, 0), true)
    const back = applied(undo(opened)).game
    assert.deepEqual(back.board, level41.board)
    assert.equal(gateOpen(back, 0), false)
    assert.equal(canUndo(back), false)

    const level61 = start('61')
    const turned = play(level61, ids('A, B'))
    const twice = applied(undo(applied(undo(turned)).game)).game
    assert.deepEqual(twice.board, level61.board)
    assert.equal(arrowOf(twice, 1), 'E')
    assert.equal(arrowOf(play(level61, ids('A')), 1), 'S')
  })

  test('works after a loss, and keeps accepted exits and the queue peak', () => {
    const lost = level3Loss()
    assert.equal(lost.status.phase, 'lost')
    const back = applied(undo(lost)).game
    assert.deepEqual(back.status, { phase: 'playing' })
    assert.deepEqual(back.board, play(start('3'), ids('D, F, C, A, E, G')).board)
    assert.equal(back.acceptedExits, 7)
    assert.equal(back.peakOccupancy, 5)
    assert.deepEqual(queueOccupancy(back), { used: 4, capacity: 5, free: 1 })
  })

  test('restores ice and the sea, and is refused with nothing to undo or after a win', () => {
    const frozen: Level = {
      grid: [3, 2],
      cars: [
        [0, 0, 'N', 'R', 1],
        [1, 0, 'N', 'B', 1],
        [2, 0, 'N', 'G', 1],
      ],
      berths: [[['B', 1], ['G', 1], ['R', 2, null, 1]], []],
      ice: { '0': 2 },
      tide: { period: 2 },
    }
    const game = createGame(frozen, { levelNumber: 1, spaceLimit: 1 })
    const after = play(game, [1, 2])
    assert.equal(iceLeft(after, 0), 0)
    assert.equal(after.board.capacity[0], 1)
    const back = applied(undo(applied(undo(after)).game)).game
    assert.equal(iceLeft(back, 0), 2)
    assert.deepEqual(back.board, game.board)
    assert.deepEqual(undo(game), { ok: false })
    const won = play(start('1'), ids('B, A, C, D, E, F'))
    assert.deepEqual(won.status, { phase: 'won' })
    assert.deepEqual(undo(won), { ok: false })
  })
})

describe('+1 space', () => {
  test('turns a full-queue loss back into play when the place allows an exit, once per attempt', () => {
    const lost = level3Loss()
    assert.equal(canAddSpace(lost), true)
    const spaced = applied(addSpace(lost)).game
    assert.deepEqual(spaced.status, { phase: 'playing' })
    assert.deepEqual(queueOccupancy(spaced), { used: 5, capacity: 6, free: 1 })
    assert.deepEqual(spaced.history, [])
    assert.equal(canUndo(spaced), false)
    assert.deepEqual(legalExits(spaced), [ids('I')[0]])
    assert.deepEqual(addSpace(spaced), { ok: false })
    // The sixth place stays for the rest of the attempt.
    assert.equal(play(spaced, ids('I')).board.queueCapacity, 6)
  })

  test('is available in play, refused when the place would not allow any exit', () => {
    assert.equal(canAddSpace(start('3')), true)
    const stuck = deadlock()
    assert.deepEqual(stuck.status, { phase: 'lost', reason: 'noExit' })
    assert.deepEqual(addSpace(stuck), { ok: false })
  })
})

describe('shuffle', () => {
  test('xorshift32 and Fisher–Yates are the documented ones', () => {
    const next = xorshift32(1)
    assert.deepEqual([next(), next(), next()], [270369, 67634689, 2647435461])
    assert.equal(xorshift32(0)(), 270369)
    // i = 2: 270369 % 3 = 0; i = 1: 67634689 % 2 = 1.
    assert.deepEqual(fisherYates(['a', 'b', 'c'], xorshift32(1)), ['c', 'b', 'a'])
  })

  test('permutes the cars among the occupied cells into a solvable layout; the rest stays', () => {
    const game = play(start('10'), legalExits(start('10')).slice(0, 1))
    const result = applied(shuffle(game))
    const shuffled = result.game
    const occupied = (state: Game) => state.board.cellCar.flatMap((carId, cell) => (carId >= 0 ? [cell] : []))
    assert.deepEqual(occupied(shuffled), occupied(game))
    assert.notDeepEqual(shuffled.board.carCell, game.board.carCell)
    assert.deepEqual(
      [shuffled.board.queue, shuffled.board.ferry, shuffled.board.deck, shuffled.board.capacity],
      [game.board.queue, game.board.ferry, game.board.deck, game.board.capacity],
    )
    assert.equal(solve(shuffled.rules, shuffled.board, 5000).result, 'win')
    for (const { carId, to } of result.moves) assert.equal(shuffled.board.cellCar[to[0] + to[1] * 4], carId)
    assert.equal(result.moves.length, shuffled.board.carCell.filter((cell, carId) => cell !== game.board.carCell[carId]).length)
    assert.deepEqual([shuffled.appliedShuffles, shuffled.acceptedExits, shuffled.history], [1, 1, []])
  })

  test('is deterministic and its seed follows level number, accepted exits and applied shuffles', () => {
    const game = play(start('10'), legalExits(start('10')).slice(0, 1))
    const once = applied(shuffle(game)).game
    assert.deepEqual(applied(shuffle(game)).game.board, once.board)
    // A worker gets a structured clone of the game and must come to the same layout.
    assert.deepEqual(applied(shuffle(structuredClone(game))).game.board, once.board)
    const layouts = new Set([
      JSON.stringify(once.board.carCell),
      JSON.stringify(applied(shuffle({ ...game, levelNumber: 11 })).game.board.carCell),
      JSON.stringify(applied(shuffle({ ...game, acceptedExits: 2 })).game.board.carCell),
      JSON.stringify(applied(shuffle(once)).game.board.carCell),
    ])
    assert.equal(layouts.size, 4)
  })

  test('moves cars among car cells and vans among van cell pairs of the same axis, each van keeping its arrow', () => {
    const level: Level = {
      grid: [4, 3],
      cars: [
        [0, 0, 'N', 'R', 2],
        [1, 1, 'S', 'B', 2],
        [3, 2, 'E', 'Y', 2],
        [0, 2, 'W', 'G', 2],
        [2, 0, 'N', 'O', 1],
        [3, 0, 'N', 'O', 1],
        [2, 1, 'E', 'P', 1],
        [3, 1, 'E', 'P', 1],
      ],
      berths: [[['R', 2], ['B', 2], ['Y', 2]], [['G', 2], ['O', 2], ['P', 2]]],
    }
    assert.deepEqual(validateLevel(level, 'vans'), [])
    const game = createGame(level, { levelNumber: 2, spaceLimit: 1 })
    const result = applied(shuffle(game))
    const shuffled = result.game
    const slot = (state: Game, carId: number) => JSON.stringify(cellsOf(state, carId).sort())
    const slots = (state: Game, ids: number[]) => ids.map((carId) => slot(state, carId)).sort()
    for (const group of [[0, 1], [2, 3], [4, 5, 6, 7]]) assert.deepEqual(slots(shuffled, group), slots(game, group))
    for (const carId of [0, 1, 2, 3]) {
      const [head, tail] = cellsOf(shuffled, carId)
      for (const [x, y] of [head, tail]) assert.equal(shuffled.board.cellCar[x + y * 4], carId)
      assert.equal(shuffled.board.carCell[carId], head[0] + head[1] * 4)
    }
    // The horizontal vans would block each other head-on if swapped. The vertical ones swapped: the north van's head is the top cell of its new pair, the south van's the bottom one.
    assert.deepEqual([cellsOf(shuffled, 0), cellsOf(shuffled, 1)], [[[1, 0], [1, 1]], [[0, 1], [0, 0]]])
    for (const { carId, from, to } of result.moves) {
      assert.deepEqual([from, to], [cellsOf(game, carId)[0], cellsOf(shuffled, carId)[0]])
    }
    assert.equal(solve(shuffled.rules, shuffled.board, 5000).result, 'win')
    assert.deepEqual(applied(shuffle(structuredClone(game))).game.board, shuffled.board)
  })

  test('rescues a no-exit loss; refused at a full-queue loss and when no different solvable layout exists', () => {
    const rescued = applied(shuffle(deadlock())).game
    assert.deepEqual(rescued.status, { phase: 'playing' })
    assert.deepEqual(rescued.board.carCell, [1, 0, -1])

    const lost = level3Loss()
    assert.equal(canShuffle(lost), false)
    assert.deepEqual(shuffle(lost), { ok: false, reason: 'unavailable' })

    const lonely: Level = { grid: [2, 2], cars: [[0, 0, 'E', 'R', 1], [1, 0, 'N', 'B', 1]], berths: [[['R', 1]], [['B', 1]]] }
    const single = play(createGame(lonely, { levelNumber: 2, spaceLimit: 1 }), [1])
    assert.equal(single.status.phase, 'playing')
    assert.deepEqual(shuffle(single), { ok: false, reason: 'unsolvable' })
  })
})

describe('queries and counters', () => {
  test('the peak queue occupancy after each settled move and the accepted exits', () => {
    const game = start('2')
    const steps = ids('A, B, D, E, F, C, G, H').map((_, move, order) => play(game, order.slice(0, move + 1)))
    assert.deepEqual(
      steps.map((step) => step.peakOccupancy),
      [1, 1, 1, 1, 1, 1, 1, 1],
    )
    assert.deepEqual(steps.map((step) => step.acceptedExits), [1, 2, 3, 4, 5, 6, 7, 8])
    assert.deepEqual(legalExits(steps[7]), [])
  })
})

describe('purity', () => {
  test('the logic reads no DOM, clock, Math.random or storage', () => {
    const folder = new URL('./', import.meta.url)
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))) {
      const source = readFileSync(new URL(file, folder), 'utf8')
      assert.doesNotMatch(source, /Math\.random\(|Date\.now|new Date|performance\.now|document\.|window\.|localStorage|sessionStorage|navigator\./, file)
    }
  })
})
