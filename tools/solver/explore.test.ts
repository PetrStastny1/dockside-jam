// The level solver against the table "Ověření řešičem" of docs/game/PROTOTYPE.md, read from the document itself.

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { Level } from '../../src/content/types.ts'
import { compileRules, startBoard } from '../../src/game/logic/rules.ts'
import { countRiskyStates, exactP, exploreBoard, exploreLevel, formatFraction, fractionValue, sampleOrder } from './explore.ts'
import { solve } from '../../src/game/logic/solver.ts'

const prototype = readFileSync(new URL('../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
// PROTOTYPE.md was verified with one-cell vans; since vans cover two cells (decision Q1 (A) of 7 Dec 2026) its table
// holds only for the levels without a van.
const levels = Object.fromEntries(
  Object.entries(JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>).filter(
    ([, level]) => level.cars.every(([, , , , size]) => size === 1),
  ),
)
const table = prototype
  .slice(prototype.indexOf('## Ověření řešičem'), prototype.indexOf('## Průchod výherních cest'))
  .split('\n')
  .filter((line) => /^\| \d+ \|/.test(line))
  .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
  .filter(([number]) => number in levels)

describe('level solver on the fixed levels of PROTOTYPE.md', () => {
  test('the table has a row for every prototype level without a van', () => {
    assert.deepEqual(table.map((row) => row[0]), Object.keys(levels))
  })

  for (const [number, , , moves, solutions, p, k, states, peak] of table) {
    test(`level ${number}: solutions, exact P, K, states and target occupancy match the table`, () => {
      const exploration = exploreLevel(levels[number])
      assert.ok(exploration)
      const { root } = exploration
      const fraction = /\((.+)\)/.exec(p)?.[1]
      assert.equal(root.solutions, BigInt(solutions))
      assert.equal(formatFraction(exactP(root)), fraction)
      assert.ok(Math.abs(fractionValue(exactP(root)) - root.p) < 1e-12)
      assert.deepEqual([root.k, exploration.states, root.peak], [Number(k), Number(states), Number(peak)])
      assert.equal(sampleOrder(root)?.length, Number(moves))
    })
  }

  test('the sample path is the in-game solver’s lexicographically first winning order', () => {
    for (const level of Object.values(levels)) {
      const exploration = exploreLevel(level)
      const answer = solve(exploration!.rules, exploration!.start, 1_000_000)
      assert.ok(answer.result === 'win')
      assert.deepEqual(sampleOrder(exploration!.root), answer.order)
    }
  })

  test('risky states: a lesson has none, level 3 has its single risky first move', () => {
    assert.equal(countRiskyStates(exploreLevel(levels['1'])!.root), 0)
    assert.ok(countRiskyStates(exploreLevel(levels['3'])!.root) >= 1)
  })

  test('a graph above the state limit is rejected', () => {
    const rules = compileRules(levels['10'])
    assert.ok(exploreBoard(rules, startBoard(rules, levels['10']), 1500) === null)
    assert.ok(exploreBoard(rules, startBoard(rules, levels['10']), 1501))
  })

  test('a fraction beyond the double range still converts', () => {
    const big = 10n ** 400n
    assert.equal(fractionValue({ num: big, den: big * 4n }), 0.25)
  })
})
