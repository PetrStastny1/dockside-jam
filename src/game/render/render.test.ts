import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { backdropPlacement } from './backdrop.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'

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

describe('backdrop alignment (BRIEF §9)', () => {
  test('portrait: the quay edge at 40 % of the picture lies on the ramp line, centred, covering the frame', () => {
    const frame = { width: 375, height: 812, quayY: 300, quayX: 0 }
    const placement = backdropPlacement('portrait', frame)
    assert.equal(placement.top + placement.height * 0.4, 300)
    assert.equal(placement.left + placement.width / 2, 375 / 2)
    assert.ok(placement.top <= 0 && placement.top + placement.height >= 812)
    assert.ok(placement.left <= 0 && placement.left + placement.width >= 375)
    assert.equal(placement.width / placement.height, 1024 / 1536)
    // The smallest such scale: the lower part of the picture ends exactly at the bottom of the frame.
    assert.ok(Math.abs(placement.top + placement.height - 812) < 1e-9)
  })

  test('landscape: quay edge at 52 % on the ramp line and the vertical edge at 50 % on the column border', () => {
    const frame = { width: 1440, height: 900, quayY: 380, quayX: 400 }
    const placement = backdropPlacement('landscape', frame)
    assert.ok(Math.abs(placement.top + placement.height * 0.52 - 380) < 1e-9)
    assert.ok(Math.abs(placement.left + placement.width * 0.5 - 400) < 1e-9)
    assert.ok(placement.top <= 0 && placement.top + placement.height >= 900 - 1e-9)
    assert.ok(placement.left <= 0 && placement.left + placement.width >= 1440 - 1e-9)
    assert.ok(Math.abs(placement.left + placement.width - 1440) < 1e-9, 'the right edge sets the scale here')
  })
})
