import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { gameLayout, orientationOf, type Box, type LayoutMinimum } from './layout.ts'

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
  const inset = { top: 8, right: 8, bottom: 8, left: 8 }
  const screen = (width: number, height: number, topBar = 52) => ({ width, height, inset, topBar, gap: 4 })
  const small: LayoutMinimum = { board: { width: 100, height: 100 }, sea: 100, queue: 30, tools: () => 52 }
  const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`)
  const overlap = (a: Box, b: Box) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height
  /** The largest grid of the campaign in each direction: 6 columns by 4 rows and 4 columns by 6 rows, 44 px cells. */
  const grid = (cols: number, rows: number): LayoutMinimum => ({
    board: { width: cols * 44 + (cols - 1) * 4 + 16, height: rows * 44 + (rows - 1) * 4 + 16 },
    sea: 88,
    queue: 44,
    tools: (width) => (width >= 296 ? 60 : 124),
  })

  test('a wide window shows the whole picture in height, centred, with the zones on its free places', () => {
    const layout = gameLayout(screen(2560, 1440), small)
    assert.equal(layout.orientation, 'landscape')
    assert.equal(layout.low, false)
    assert.deepEqual(layout.stage, { left: (2560 - 2160) / 2, top: 0, width: 2160, height: 1440 })
    near(layout.zones.board.left, 200 + 0.52 * 2160)
    near(layout.zones.board.top, 0.08 * 1440)
    near(layout.zones.board.height, 0.87 * 1440)
    near(layout.zones.sea.top + layout.zones.sea.height, 0.52 * 1440)
    near(layout.zones.queue.top, 0.53 * 1440)
    near(layout.zones.tools.left, 200)
    near(layout.zones.tools.width, 0.5 * 2160)
    assert.deepEqual(layout.topBar, { left: 208, right: 208 })
  })

  test('a narrow phone cuts only the sides: zones end at the visible edge, the quay stays at 40 %', () => {
    const layout = gameLayout(screen(390, 844), small)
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
    const layout = gameLayout(screen(390, 600, 62), small)
    assert.equal(layout.zones.sea.top, 70)
  })

  test('portrait: when 44 px targets do not fit, the picture grows taller than the window, never cut at the top', () => {
    const minimum: LayoutMinimum = { board: { width: 284, height: 296 }, sea: 120, queue: 30, tools: () => 52 }
    const layout = gameLayout(screen(320, 568), minimum)
    assert.ok(layout.stage.height > 568)
    assert.equal(layout.stage.top, 0)
    assert.ok(layout.zones.board.height >= 296 && layout.zones.board.width >= 284)
    assert.ok((layout.stage.height / 1.02) * 0.37 < 296 + 1, 'the least such height')
  })

  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [667, 375],
    [844, 390],
  ]) {
    test(`${width} × ${height}: a low landscape window keeps its height and fits the largest grids beside the ferries`, () => {
      for (const [cols, rows] of [
        [6, 4],
        [4, 6],
        [6, 3],
        [5, 5],
      ]) {
        const minimum = grid(cols, rows)
        const layout = gameLayout(screen(width, height), minimum)
        const name = `${cols} × ${rows}`
        assert.equal(layout.orientation, 'landscape', name)
        assert.equal(layout.stage.height, height, `${name}: no scrolling`)
        const { sea, queue, board, tools } = layout.zones
        assert.ok(board.width >= minimum.board.width && board.height >= minimum.board.height, `${name}: 44 px cells`)
        assert.ok(board.left >= 8 && board.left + board.width <= width - 8 && board.top >= 8 && board.top + board.height <= height - 8, `${name}: grid in view`)
        assert.ok(queue.height >= 44 && tools.height >= minimum.tools(tools.width), `${name}: waiting row and boosters fit`)
        assert.ok(sea.height > 0 && sea.width > 0, `${name}: room for the ferries`)
        for (const [a, b] of [
          [sea, board],
          [queue, board],
          [tools, board],
          [sea, queue],
          [queue, tools],
        ]) {
          assert.ok(!overlap(a, b), `${name}: parts overlap`)
        }
        const topBarBottom = 8 + 52
        if (board.top < topBarBottom) assert.ok(width - layout.topBar.right <= board.left, `${name}: the top bar keeps left of the grid`)
      }
    })
  }

  test('above the threshold a landscape phone keeps the zones of the picture', () => {
    const layout = gameLayout(screen(1366, 768), grid(4, 3))
    assert.equal(layout.low, false)
    near(layout.zones.board.left, layout.stage.left + 0.52 * layout.stage.width)
  })

  test('square and wider windows lay out in landscape', () => {
    assert.equal(orientationOf(800, 800), 'landscape')
    assert.equal(orientationOf(799, 800), 'portrait')
  })
})

describe('ferry skins over the sprites', () => {
  const contentDir = new URL('../../content/', import.meta.url)
  const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, contentDir), 'utf8')) as T
  const fleet = read<{ skins: FleetSkin[] }>('fleet.json').skins
  const ports = readdirSync(new URL('ports/', contentDir)).map((id) => read<{ ferrySkin: FerrySkin }>(`ports/${id}/port.json`).ferrySkin)

  test('every skin of the fleet and every port skin, plain and gold, has its own overlay', () => {
    const overlays = [
      ...fleet.map((skin) => ferrySkinOverlaySvg({ look: skin, gold: null })),
      ...ports.map((skin) => ferrySkinOverlaySvg({ look: skin, gold: null })),
      ...ports.map((skin) => ferrySkinOverlaySvg({ look: skin, gold: skin.gold })),
    ]
    assert.equal(new Set(overlays).size, overlays.length)
  })

  test('the overlay shows the colours of the skin', () => {
    for (const skin of fleet) {
      const overlay = ferrySkinOverlaySvg({ look: skin, gold: null })
      assert.ok(overlay.includes(skin.cabin) && overlay.includes(skin.stripe), skin.id)
    }
  })
})
