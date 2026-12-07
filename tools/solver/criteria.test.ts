// Fingerprints and the mechanic criterion on the fixed levels of PROTOTYPE.md, stored levels with vans and small variations.

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { CarData, Direction, Level } from '../../src/content/types.ts'
import { exploreLevel } from './explore.ts'
import { fingerprint } from './fingerprint.ts'
import { idleMechanics } from './influence.ts'

const prototype = readFileSync(new URL('../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>
const idle = (level: Level, tier: 'teach' | 'normal' = 'normal') => idleMechanics(level, exploreLevel(level)!, tier)
// The van levels of PROTOTYPE.md were drawn with one-cell vans; since vans cover two cells (decision Q1 (A) of
// 7 Dec 2026) the van cases use stored levels of the campaign.
const stored = (portId: string, levelNumber: number): Level =>
  JSON.parse(readFileSync(new URL(`../../src/content/ports/${portId}/levels/${String(levelNumber).padStart(2, '0')}.json`, import.meta.url), 'utf8'))

describe('fingerprint', () => {
  // A normal level of Venice with a van, a gate and switches.
  const level = stored('venice', 3)
  const [width] = level.grid
  const mirroredDir: Record<Direction, Direction> = { N: 'N', E: 'W', S: 'S', W: 'E' }

  test('is the same after mirroring the grid, renaming colours and renumbering cars', () => {
    const rename: Record<string, string> = { R: 'B', B: 'R' }
    const mirrored: Level = {
      ...level,
      cars: level.cars.map(([x, y, dir, color, size]): CarData => [width - 1 - x, y, mirroredDir[dir], (rename[color] ?? color) as CarData[3], size]),
      berths: level.berths.map((schedule) => schedule.map(([color, capacity]) => [rename[color] ?? color, capacity])) as Level['berths'],
      gates: level.gates?.map(([x, y, berth, parity]) => [width - 1 - x, y, berth, parity]),
    }
    assert.equal(fingerprint(mirrored), fingerprint(level))
    const reversed = [...level.cars].reverse()
    const last = level.cars.length - 1
    const renumbered: Level = {
      ...level,
      cars: reversed,
      switches: Object.fromEntries(Object.entries(level.switches!).map(([id, berth]) => [String(last - Number(id)), berth])),
    }
    assert.equal(fingerprint(renumbered), fingerprint(level))
  })

  test('differs for another puzzle and is unique among the prototype levels', () => {
    const clockwise: Record<Direction, Direction> = { N: 'E', E: 'S', S: 'W', W: 'N' }
    const turned: Level = { ...level, cars: level.cars.map(([x, y, dir, color, size], id): CarData => [x, y, id === 0 ? clockwise[dir] : dir, color, size]) }
    assert.notEqual(fingerprint(turned), fingerprint(level))
    const prints = Object.values(levels).map(fingerprint)
    assert.equal(new Set(prints).size, prints.length)
  })
})

describe('mechanic criterion', () => {
  test('every mechanic of the fixed lessons and of stored levels with vans acts', () => {
    for (const number of ['41', '61', '81']) assert.deepEqual(idle(levels[number], 'teach'), [], number)
    assert.deepEqual(idle(stored('split', 1), 'teach'), [], 'van lesson 21')
    for (const [portId, levelNumber] of [['venice', 3], ['venice', 19], ['valletta', 3]] as const) {
      assert.deepEqual(idle(stored(portId, levelNumber)), [], `${portId} ${levelNumber}`)
    }
  })

  test('a gate on a cell no car crosses is idle', () => {
    // Level 41: no car drives over the empty cell [1,1].
    const level: Level = { ...levels['41'], gates: [...levels['41'].gates!, [1, 1, 1, 1]] }
    assert.deepEqual(idle(level, 'teach'), ['gate 1,1'])
  })

  test('ice on a car that waits for a departure anyway is idle, ice that holds a free car back acts', () => {
    // Level 41: car B waits behind the gate that opens with the first departure from the left berth.
    assert.deepEqual(idle({ ...levels['41'], ice: { '1': 1 } }, 'teach'), ['ice 1'])
    // Level 1: car D faces the edge and is free from the start.
    assert.deepEqual(idle({ ...levels['1'], ice: { '3': 1 } }, 'teach'), [])
  })

  test('a tarp in a lesson must start covered; elsewhere a colour swap must change the safe moves', () => {
    // Level 41: car C at [3,0] faces north and is free at the start, car B behind the gate is covered.
    assert.deepEqual(idle({ ...levels['41'], tarps: [1] }, 'teach'), [])
    assert.deepEqual(idle({ ...levels['41'], tarps: [2] }, 'teach'), ['tarp'])
    // A lesson has no risky state, so outside a lesson its tarp cannot act.
    assert.deepEqual(idle({ ...levels['41'], tarps: [1] }, 'normal'), ['tarp'])
    // Level 3: car B is covered in the risky first state, where swapping its colour changes the safe moves.
    assert.deepEqual(idle({ ...levels['3'], tarps: [1] }), [])
  })
})
