// The level generator over the real port and band data (BRIEF §5 "Generátor").

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { campaignLevelNumber, tierAt } from '../../src/content/load.ts'
import { DIRECTIONS, type Bands, type Direction, type Level, type Port } from '../../src/content/types.ts'
import { validateLevel } from '../../src/content/validate.ts'
import { diskContent } from '../economy/diskContent.ts'
import { fingerprint } from '../solver/fingerprint.ts'
import { tierBand } from './band.ts'
import { buildCandidate, candidateIndexOf, candidateSeed, type LevelTarget } from './candidate.ts'
import { candidatesTried, generateLevel } from './generate.ts'
import { readStoredLevels, serializeLevel } from './levelFiles.ts'

const content = diskContent()
const portOf = (id: string): Port => content.ports.find(({ port }) => port.id === id)!.port
const target = (portId: string, levelNumber: number, bands: Bands = content.bands): LevelTarget => {
  const port = portOf(portId)
  return { port, bands, tier: tierAt(bands, port, levelNumber), campaignNumber: campaignLevelNumber(content, portId, levelNumber) }
}
const plain = { fewerColors: false, fewerKinds: false, fewerOneWays: false }
const candidates = (levelTarget: LevelTarget, count: number, options = plain): Level[] =>
  Array.from({ length: count }, (_, index) => buildCandidate(levelTarget, index, options)).filter((level) => level !== null)

describe('candidates', () => {
  test('the seed is (20261126 + levelNumber × 65537 + candidateIndex) >>> 0', () => {
    assert.equal(candidateSeed(300, 9999), (20261126 + 300 * 65537 + 9999) >>> 0)
    assert.equal(candidateIndexOf(300, candidateSeed(300, 9999)), 9999)
  })

  test('the same parameters and seed build the same level twice', () => {
    const valletta = target('valletta', 20)
    for (let index = 0; index < 50; index++) {
      const first = buildCandidate(valletta, index, plain)
      const second = buildCandidate(valletta, index, plain)
      assert.equal(first && serializeLevel(first), second && serializeLevel(second))
    }
  })

  test('candidates are valid levels with the exact palette, the car band and only port mechanics', () => {
    for (const [portId, levelNumber] of [['rovinj', 11], ['hamburg', 5], ['valletta', 20], ['amsterdam', 13]] as const) {
      const levelTarget = target(portId, levelNumber)
      const built = candidates(levelTarget, 40)
      assert.ok(built.length > 10, `${portId} ${levelNumber}: ${built.length} candidates`)
      const band = tierBand(content.bands, levelTarget.port, levelTarget.tier, [])
      for (const level of built) {
        assert.deepEqual(validateLevel(level, 'candidate', { port: levelTarget.port }), [])
        assert.ok(level.cars.length >= band.cars.min && level.cars.length <= band.cars.max)
      }
    }
  })

  test('a lesson has exactly the new mechanic (and the port’s van); other tiers always include the new mechanic', () => {
    for (const level of candidates(target('copenhagen', 1), 40)) {
      assert.equal(level.tarps?.length, 1)
      assert.equal(level.switches, undefined)
      assert.equal(level.cars.filter(([, , , , size]) => size === 2).length, 1)
    }
    for (const level of candidates(target('copenhagen', 3), 40)) assert.ok(level.tarps, 'normal level of Copenhagen without a tarp')
    for (const level of candidates(target('rovinj', 3), 40)) assert.ok(level.cars.every(([, , , , size]) => size === 1))
  })

  test('a level with one-way lanes has switches: one helper switch in the lesson of Barcelona', () => {
    const lessons = candidates(target('barcelona', 1), 40)
    assert.ok(lessons.length > 10, `${lessons.length} lessons`)
    for (const level of lessons) {
      assert.equal(level.oneway?.length, 1)
      assert.equal(Object.keys(level.switches ?? {}).length, 1)
      assert.equal(level.gates, undefined)
      assert.equal(level.tarps, undefined)
    }
    for (const [portId, levelNumber] of [['barcelona', 3], ['barcelona', 5], ['marseille', 5], ['valletta', 20]] as const) {
      for (const options of [plain, { ...plain, fewerKinds: true }]) {
        for (const level of candidates(target(portId, levelNumber), 40, options)) {
          if (level.oneway) assert.ok(level.switches, `${portId} ${levelNumber} with one-way lanes and no switch`)
        }
      }
    }
  })

  test('each one-way lane blocks a switch car in one of its turns and never a car without a switch', () => {
    const onPath = ([carX, carY]: Level['cars'][number], dir: Direction, [x, y]: readonly [number, number]) =>
      (dir === 'N' && x === carX && y < carY) ||
      (dir === 'S' && x === carX && y > carY) ||
      (dir === 'W' && y === carY && x < carX) ||
      (dir === 'E' && y === carY && x > carX)
    const turnsOf = (level: Level, id: number) => {
      const berth = level.berths[level.switches![String(id)]]
      const start = DIRECTIONS.indexOf(level.cars[id][2])
      return Array.from({ length: Math.min(4, berth.length + 1) }, (_, turn) => DIRECTIONS[(start + turn) % 4])
    }
    let lanes = 0
    for (const [portId, levelNumber] of [['barcelona', 3], ['barcelona', 5], ['naples', 2], ['marseille', 20], ['valletta', 10]] as const) {
      for (const level of candidates(target(portId, levelNumber), 60)) {
        for (const [x, y, laneDir] of level.oneway ?? []) {
          lanes++
          const switchIds = Object.keys(level.switches ?? {}).map(Number)
          const blocksSwitchCar = switchIds.some((id) =>
            turnsOf(level, id).some((dir) => dir !== laneDir && onPath(level.cars[id], dir, [x, y])),
          )
          assert.ok(blocksSwitchCar, `${portId} ${levelNumber}: lane ${x},${y} blocks no switch car`)
          level.cars.forEach((car, id) => {
            if (switchIds.includes(id) || !onPath(car, car[2], [x, y])) return
            assert.equal(laneDir, car[2], `${portId} ${levelNumber}: lane ${x},${y} against car ${id} without a switch`)
          })
        }
        for (const id of Object.keys(level.switches ?? {}).map(Number)) {
          const free = turnsOf(level, id).some(
            (dir) => !(level.oneway ?? []).some(([x, y, laneDir]) => laneDir !== dir && onPath(level.cars[id], dir, [x, y])),
          )
          assert.ok(free, `${portId} ${levelNumber}: switch car ${id} blocked in every turn`)
        }
      }
    }
    assert.ok(lanes > 50, `${lanes} lanes`)
  })

  test('mechanic counts follow the tier table: a hard level of Valletta has three kinds besides vans and helper switches', () => {
    const kinds = (level: Level) =>
      [
        level.gates,
        level.switches,
        level.berths[0].some((ferry) => typeof ferry[2] === 'string') || undefined,
        level.tarps,
        level.ice,
        level.tide,
        level.oneway,
      ].filter((present) => present !== undefined).length
    // Switches drawn as the helper of one-way lanes come on top of the kinds.
    const expected = (level: Level, count: number) => (level.oneway && level.switches ? [count, count + 1] : [count])
    for (const level of candidates(target('valletta', 5), 40)) assert.ok(expected(level, 3).includes(kinds(level)))
    for (const level of candidates(target('valletta', 5), 40, { ...plain, fewerKinds: true })) {
      assert.ok(expected(level, 2).includes(kinds(level)))
    }
  })

  test('concession 2 builds with one colour fewer', () => {
    for (const level of candidates(target('rovinj', 13), 20, { ...plain, fewerColors: true })) {
      assert.equal(new Set(level.cars.map(([, , , color]) => color)).size, 4)
    }
  })

  test('concession 5 builds a hard level with 2–3 one-way lanes instead of 3–4, and only with one-way lanes', () => {
    const built = candidates(target('barcelona', 5), 200, { ...plain, fewerKinds: true, fewerOneWays: true })
    assert.ok(built.length > 10, `${built.length} candidates`)
    assert.deepEqual([...new Set(built.map((level) => level.oneway?.length))].sort(), [2, 3])
    // Valletta draws 3 of its 7 kinds; under concession 5 a draw without one-way lanes gives no candidate.
    const valletta = candidates(target('valletta', 5), 80, { ...plain, fewerOneWays: true })
    assert.ok(valletta.length > 0 && valletta.length < candidates(target('valletta', 5), 80).length)
    for (const level of valletta) assert.ok(level.oneway && level.oneway.length >= 2 && level.oneway.length <= 3)
  })
})

describe('generateLevel', () => {
  test('regenerates a stored level byte for byte', () => {
    const stored = readStoredLevels()
    const fingerprints = new Set(
      stored.filter((file) => !(file.portId === 'rovinj' && file.levelNumber === 17)).map((file) => fingerprint(file.level as Level)),
    )
    const { level } = generateLevel({ ...target('rovinj', 17), fingerprints, previousHardP: null })
    const file = stored.find((entry) => entry.portId === 'rovinj' && entry.levelNumber === 17)!
    assert.equal(serializeLevel(level), serializeLevel(file.level as Level))
  })

  test('fails with the level number when no candidate passes after all concessions', () => {
    const bands = structuredClone(content.bands)
    bands.bands.p1.tiers.normal.cars = { min: 37, max: 37 }
    assert.throws(
      () => generateLevel({ ...target('rovinj', 13, bands), fingerprints: new Set(), previousHardP: null }),
      /^Error: level 13 \(rovinj normal\): no candidate passed after all concessions$/,
    )
  })

  test('the report counts the candidates of every round before the accepted one', () => {
    const hard: LevelTarget = target('valletta', 5)
    const normal: LevelTarget = target('valletta', 3)
    assert.equal(candidatesTried(hard, [], 41), 42)
    assert.equal(candidatesTried(hard, [1], 12_000), 12_001)
    assert.equal(candidatesTried(hard, [1, 3], 7), 50_008)
    assert.equal(candidatesTried(normal, [1, 2, 3, 3, 4], 0), 4 * 50_000 + 1)
    assert.equal(candidatesTried(target('barcelona', 5), [1, 3, 3, 4, 5], 9), 4 * 50_000 + 10)
  })
})
