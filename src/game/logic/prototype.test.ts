// The fixed levels of docs/game/PROTOTYPE.md through the real entry points: paper walkthroughs played with
// `exitCar`, the in-game solver, and an exhaustive count over the same rules compared with "Ověření řešičem".

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { Level } from '../../content/types.ts'
import { validateLevel } from '../../content/validate.ts'
import { createGame, exitCar } from './game.ts'
import { applyExit, compileRules, legalExits, outcome, queueUnits, startBoard, stateKey } from './rules.ts'
import { solve } from './solver.ts'
import type { Board, Game, Rules } from './types.ts'

const prototype = readFileSync(new URL('../../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>
const ids = (letters: string): number[] => letters.split(', ').map((letter) => letter.charCodeAt(0) - 65)

function play(game: Game, order: number[]): Game {
  return order.reduce((current, carId, move) => {
    const result = exitCar(current, carId)
    assert.ok(result.ok, `move ${move + 1} (car ${carId}) rejected: ${JSON.stringify(!result.ok && result.rejection)}`)
    return result.game
  }, game)
}

const start = (number: string): Game => createGame(levels[number], { levelNumber: Number(number), spaceLimit: 1 })

interface Metrics {
  solutions: bigint
  p: number
  k: number
  peak: number
}

/** Exhaustive metrics over the shared rules, the way PROTOTYPE.md describes them (memoized by the state key). */
function explore(rules: Rules, board: Board): Metrics & { states: number } {
  const memo = new Map<string, Metrics>()
  const visit = (current: Board): Metrics => {
    const key = stateKey(rules, current)
    const known = memo.get(key)
    if (known) return known
    const status = outcome(rules, current)
    const occupied = queueUnits(rules, current)
    let metrics: Metrics = { solutions: 0n, p: 0, k: Infinity, peak: Infinity }
    if (status.phase === 'won') metrics = { solutions: 1n, p: 1, k: 0, peak: occupied }
    else if (status.phase === 'playing') {
      const children = legalExits(rules, current).map((carId) => visit(applyExit(rules, current, carId)))
      const winning = children.filter((child) => child.solutions > 0n)
      const risky = winning.length < children.length ? 1 : 0
      metrics = {
        solutions: children.reduce((sum, child) => sum + child.solutions, 0n),
        p: children.reduce((sum, child) => sum + child.p, 0) / children.length,
        k: risky + Math.min(...winning.map((child) => child.k)),
        peak: Math.max(occupied, Math.min(...winning.map((child) => child.peak))),
      }
    }
    memo.set(key, metrics)
    return metrics
  }
  return { ...visit(board), states: memo.size }
}

describe('fixed levels of PROTOTYPE.md', () => {
  test('are valid level documents', () => {
    for (const [number, level] of Object.entries(levels)) assert.deepEqual(validateLevel(level, number), [])
  })

  test('the levels with a van cover two cells and are valid', () => {
    const vanLevels = Object.entries(levels).filter(([, level]) => level.cars.some(([, , , , size]) => size === 2))
    assert.deepEqual(vanLevels.map(([number]) => number), ['21', '60', '80', '99', '100'])
  })

  // Level | solutions | P (fraction) | K | visited states | minimum queue peak, from "Ověření řešičem".
  const table: [string, bigint, number, number, number, number][] = [
    ['1', 360n, 1, 0, 69, 0],
    ['2', 1344n, 1, 0, 214, 1],
    ['3', 8n, 1 / 2, 1, 24, 1],
    ['4', 5n, 1 / 4, 2, 82, 1],
    ['5', 1821n, 19189 / 124416, 3, 660, 2],
    ['6', 4n, 1 / 2, 1, 28, 2],
    ['7', 90n, 97 / 288, 1, 94, 4],
    ['8', 35n, 43 / 192, 2, 46, 4],
    ['9', 238n, 7 / 36, 3, 122, 0],
    ['10', 2240n, 3757 / 331776, 7, 1501, 4],
    ['21', 20n, 1, 0, 16, 0],
    ['41', 420n, 1, 0, 56, 0],
    ['60', 8820n, 1153980359 / 83980800000, 4, 547, 3],
    ['61', 70n, 1, 0, 25, 0],
    ['80', 32004n, 30043633 / 7464960000, 5, 899, 4],
    ['81', 126n, 1, 0, 30, 0],
    ['99', 29849n, 7071641509 / 186624000000, 2, 906, 2],
    ['100', 4620n, 35057969 / 4976640000, 9, 635, 4],
  ]
  for (const [number, solutions, p, k, states, peak] of table) {
    test(`level ${number}: the rules give the verified solutions, P, K, states and queue peak`, () => {
      const rules = compileRules(levels[number])
      const metrics = explore(rules, startBoard(rules, levels[number]))
      assert.equal(metrics.solutions, solutions)
      assert.ok(Math.abs(metrics.p - p) < 1e-12, `P ${metrics.p} ≠ ${p}`)
      assert.deepEqual([metrics.k, metrics.states, metrics.peak], [k, states, peak])
    })
  }

  test('queue capacity comparison: 4 and 6 places give the table values', () => {
    const rows: [string, number, bigint, number | null][] = [
      ['60', 4, 1518n, 8],
      ['60', 6, 19516n, 4],
      ['80', 4, 0n, null],
      ['80', 6, 130072n, 0],
      ['81', 4, 125n, 0],
      ['99', 4, 10562n, 3],
      ['99', 6, 38631n, 1],
      ['100', 4, 0n, null],
      ['100', 6, 18144n, 0],
    ]
    for (const [number, capacity, solutions, k] of rows) {
      const rules = compileRules(levels[number])
      const metrics = explore(rules, { ...startBoard(rules, levels[number]), queueCapacity: capacity })
      assert.equal(metrics.solutions, solutions, `level ${number} with ${capacity}`)
      assert.equal(Number.isFinite(metrics.k) ? metrics.k : null, k, `level ${number} with ${capacity}`)
    }
  })

  for (const number of Object.keys(levels)) {
    test(`level ${number}: the solver finds a winning order that the game plays to a win`, () => {
      const game = start(number)
      const answer = solve(game.rules, game.board, 5000)
      assert.equal(answer.result, 'win')
      assert.ok(answer.result === 'win')
      assert.equal(answer.order.length, game.level.cars.length)
      assert.deepEqual(play(game, answer.order).status, { phase: 'won' })
    })
  }

  test('paper walkthroughs of levels 1–5 win', () => {
    const routes: [string, string][] = [
      ['1', 'B, A, C, D, E, F'],
      ['2', 'A, B, D, E, F, C, G, H'],
      ['3', 'F, C, A, D, E, G, B, I, H'],
      ['4', 'E, I, F, H, C, D, A, G, B'],
      ['5', 'C, I, K, A, G, H, F, D, E, J, B'],
    ]
    for (const [number, route] of routes) assert.deepEqual(play(start(number), ids(route)).status, { phase: 'won' }, number)
  })

  test('the documented losses of levels 3–5 end with exactly that full queue and grid', () => {
    const losses: [string, string, string, string][] = [
      ['3', 'D, F, C, A, E, G, B', 'C, A, E, G, B', 'H, I'],
      ['4', 'H, C, E, F, D, A', 'C, E, F, D, A', 'B, G, I'],
      ['5', 'J, A, B, C, H, I, G', 'A, B, H, I, G', 'D, E, F, K'],
    ]
    for (const [number, route, queue, grid] of losses) {
      const game = play(start(number), ids(route))
      assert.deepEqual(game.status, { phase: 'lost', reason: 'queueFull' }, number)
      assert.deepEqual(game.board.queue, ids(queue), number)
      assert.deepEqual(
        game.board.carCell.flatMap((cell, carId) => (cell >= 0 ? [carId] : [])),
        ids(grid),
        number,
      )
    }
  })

  test('later levels: sample wins win and sample losses end in their last move', () => {
    const routes: [string, string, string | null][] = [
      ['21', 'A, B, C, D, E, F', null],
      ['41', 'A, B, C, D, E, F, G', null],
      ['60', 'F, H, I, K, C, B, O, D, A, J, L, M, E, G, N', 'F, J, K, C, L'],
      ['61', 'A, B, C, D, E, F, G, H', null],
      ['80', 'A, D, F, G, H, K, L, N, C, E, B, I, J, M, O', 'A, C, D, F, H, K, L'],
      ['81', 'A, B, C, D, E, F, G, H, I', null],
      ['99', 'C, J, K, G, B, A, E, I, N, L, F, H, D, O, M, P', 'C, K, G, B, A, F, I, J'],
      ['100', 'C, E, K, I, G, B, A, F, P, N, L, H, D, J, O, M', 'C, J, K, I'],
    ]
    for (const [number, win, loss] of routes) {
      assert.deepEqual(play(start(number), ids(win)).status, { phase: 'won' }, number)
      if (loss === null) continue
      const moves = ids(loss)
      const beforeLast = play(start(number), moves.slice(0, -1))
      assert.equal(beforeLast.status.phase, 'playing', number)
      assert.equal(play(beforeLast, moves.slice(-1)).status.phase, 'lost', number)
    }
  })

  test('level 3: D first loses every solution, F first keeps one', () => {
    const afterD = play(start('3'), ids('D'))
    assert.equal(solve(afterD.rules, afterD.board, 5000).result, 'none')
    const afterF = play(start('3'), ids('F'))
    assert.equal(solve(afterF.rules, afterF.board, 5000).result, 'win')
  })

  test('the solver stops at its state limit', () => {
    const game = start('10')
    assert.deepEqual(solve(game.rules, game.board, 10), { result: 'limit', visited: 10 })
  })
})
