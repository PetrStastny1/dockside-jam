// Certification of stored levels (`levels:verify`) on the fixed levels written by `levels:fixed`.

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import type { Level } from '../../src/content/types.ts'
import { diskContent } from '../economy/diskContent.ts'
import { certifyLevel } from './certify.ts'

const content = diskContent()
const rovinj = content.ports[0].port
const certify = async (levelNumber: number, change: (level: Level) => Level = (level) => level) =>
  certifyLevel({ port: rovinj, bands: content.bands, levelNumber, level: change(await content.loadLevel('rovinj', levelNumber)) })

describe('certifyLevel', () => {
  test('the fixed levels of Rovinj pass with their written metrics', async () => {
    for (let levelNumber = 1; levelNumber <= 10; levelNumber++) assert.deepEqual((await certify(levelNumber)).problems, [], `${levelNumber}`)
  })

  test('measures the exact P and the sample order again', async () => {
    const { measured } = await certify(5)
    assert.equal(measured?.fraction, '19189/124416')
    assert.deepEqual(measured?.sampleOrder.length, 11)
  })

  test('reports changed metrics, a wrong tier and a level outside its band', async () => {
    const tampered = await certify(5, (level) => ({ ...level, tier: 'normal', metrics: { ...level.metrics!, k: 4 } }))
    assert.deepEqual(tampered.problems, ['tier normal, position 5 of the rhythm is hard', 'metrics.k 4, measured 3'])
    // Level 1 as position 5 (hard): P 1 and K 0 are far from the hard band.
    const easy = certifyLevel({ port: rovinj, bands: content.bands, levelNumber: 5, level: { ...(await content.loadLevel('rovinj', 1)), tier: 'hard' } })
    assert.deepEqual(easy.problems, ['6 cars, band 10–16', 'P 1, band 0.01–0.2', 'K 0, band 3–…'])
  })

  test('concession 3 widens the P band by 0.05 for each use', async () => {
    const level = await content.loadLevel('rovinj', 7)
    // Level 7 has P 0.337; as a hard level with P up to 0.2 it needs each widening and still fails.
    const widened = (concessions: Level['concessions']) =>
      certifyLevel({ port: rovinj, bands: content.bands, levelNumber: 10, level: { ...level, tier: 'hard', concessions } }).problems
    assert.ok(widened([3]).includes('P 0.3368055555555556, band 0.001–0.25'), widened([3]).join())
    assert.ok(widened([3, 3]).includes('P 0.3368055555555556, band 0.001–0.3'), widened([3, 3]).join())
  })

  test('concession 5 lowers the one-way lane band of the tier by 1, and only when it is written', async () => {
    const level = await content.loadLevel('rovinj', 5)
    const lanes: Level['oneway'] = [[0, 0, 'N'], [1, 0, 'N']]
    const oneWayProblems = (concessions: Level['concessions']) =>
      certifyLevel({ port: rovinj, bands: content.bands, levelNumber: 5, level: { ...level, oneway: lanes, concessions } }).problems.filter(
        (problem) => problem.includes('one-way'),
      )
    assert.deepEqual(oneWayProblems(undefined), ['2 one-way lanes, band 3–4'])
    assert.deepEqual(oneWayProblems([1, 3, 3, 4, 5]), [])
    assert.deepEqual(oneWayProblems([5]), [])
  })
})
