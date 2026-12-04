import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { gameLayout, orientationOf, type LayoutMinimum } from './layout.ts'

const exit: Step = { duration: 260, lead: 1, departure: false }
const board: Step = { duration: 180, lead: 1, departure: false }
const depart: Step = { duration: 420, lead: 2 / 3, departure: true }
const arrive: Step = { duration: 420, lead: 1, departure: false }
const gate: Step = { duration: 200, lead: 0, departure: false }

describe('cascade timing', () => {
  test('a short move keeps its full durations', () => {
    const steps = [exit, board]
    assert.deepEqual(cascadeDurations(steps, 1800), [260, 180])
  })

  test('steps that run alongside do not lengthen the sequence', () => {
    assert.equal(sequenceLength([exit, gate, board, board], [260, 200, 180, 180]), 620)
    assert.equal(sequenceLength([depart, arrive], [420, 420]), 700)
  })

  test('after the second departure the rest speeds up to end within the maximum', () => {
    const steps = [exit, board, depart, arrive, board, depart, arrive, board, depart, arrive, board, depart, arrive]
    const durations = cascadeDurations(steps, 1800)
    assert.deepEqual(durations.slice(0, 6), [260, 180, 420, 420, 180, 420])
    assert.ok(durations.slice(6).every((duration, index) => duration < steps[index + 6].duration))
    assert.ok(Math.abs(sequenceLength(steps, durations) - 1800) < 1e-9)
  })

  test('when the first two departures alone are too long, everything scales evenly', () => {
    const steps = [exit, board, board, board, board, depart, arrive, board, depart, arrive, board]
    const durations = cascadeDurations(steps, 1800)
    const scale = durations[0] / exit.duration
    assert.ok(scale < 1)
    durations.forEach((duration, index) => assert.ok(Math.abs(duration - steps[index].duration * scale) < 1e-9))
    assert.ok(Math.abs(sequenceLength(steps, durations) - 1800) < 1e-9)
  })

  test('with reduced motion the maximum is 0 and the move is instant', () => {
    assert.deepEqual(cascadeDurations([exit, board, depart, arrive], 0), [0, 0, 0, 0])
  })
})

describe('game layout over the backdrop', () => {
  const inset = { top: 52, right: 8, bottom: 8, left: 8 }
  const small: LayoutMinimum = { board: { width: 100, height: 100 }, sea: 100, queue: 30, tools: () => 52 }
  const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`)

  test('a wide window shows the whole picture in height, centred, with the zones on its free places', () => {
    const layout = gameLayout({ width: 2560, height: 1440, inset }, small)
    assert.equal(layout.orientation, 'landscape')
    assert.deepEqual(layout.stage, { left: (2560 - 2160) / 2, top: 0, width: 2160, height: 1440 })
    near(layout.zones.board.left, 200 + 0.52 * 2160)
    near(layout.zones.board.top, 0.08 * 1440)
    near(layout.zones.board.height, 0.87 * 1440)
    near(layout.zones.sea.top + layout.zones.sea.height, 0.52 * 1440)
    near(layout.zones.queue.top, 0.53 * 1440)
  })

  test('a narrow phone cuts only the sides: zones end at the visible edge, the quay stays at 40 %', () => {
    const layout = gameLayout({ width: 390, height: 844, inset }, small)
    assert.equal(layout.orientation, 'portrait')
    near(layout.stage.height, 844)
    near(layout.stage.width, (844 * 1024) / 1536)
    assert.ok(layout.stage.left < 0)
    assert.equal(layout.zones.board.left, 8)
    assert.equal(layout.zones.board.width, 390 - 16)
    near(layout.zones.sea.top + layout.zones.sea.height, 0.4 * 844)
    near(layout.zones.board.top, 0.51 * 844)
    near(layout.zones.tools.top + layout.zones.tools.height, 844 - 8)
  })

  test('the top bar pushes the sea down instead of covering the ferries', () => {
    const layout = gameLayout({ width: 390, height: 600, inset: { ...inset, top: 70 } }, small)
    assert.equal(layout.zones.sea.top, 70)
  })

  test('when 44 px targets do not fit, the picture grows taller than the window, never cut at the top', () => {
    const minimum: LayoutMinimum = { board: { width: 284, height: 296 }, sea: 120, queue: 30, tools: () => 52 }
    const layout = gameLayout({ width: 320, height: 568, inset }, minimum)
    assert.ok(layout.stage.height > 568)
    assert.equal(layout.stage.top, 0)
    assert.ok(layout.zones.board.height >= 296 && layout.zones.board.width >= 284)
    // The least such height: one step lower would not fit.
    assert.ok((layout.stage.height / 1.02) * 0.37 < 296 + 1)
  })

  test('a sideways phone too narrow for a wide grid beside the sea takes the portrait picture and scrolls', () => {
    const minimum: LayoutMinimum = { board: { width: 300, height: 300 }, sea: 100, queue: 30, tools: () => 52 }
    const layout = gameLayout({ width: 568, height: 320, inset }, minimum)
    assert.equal(layout.orientation, 'portrait')
    assert.ok(layout.zones.board.width >= 300 && layout.zones.board.height >= 300)
    assert.ok(layout.stage.width <= 568, 'the whole picture is in view across')
  })

  test('square and wider windows lay out in landscape', () => {
    assert.equal(orientationOf(800, 800), 'landscape')
    assert.equal(orientationOf(799, 800), 'portrait')
  })
})
