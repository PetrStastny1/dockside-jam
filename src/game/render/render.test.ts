import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { deckPlaces } from './deck.ts'
import { gameLayout, HULL, largestGrid, shipHeightFor, tapReach, type Box, type LayoutParts, type LayoutScreen } from './layout.ts'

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

describe('one column at a fixed scale', () => {
  const inset = { top: 8, right: 8, bottom: 8, left: 8 }
  const screen = (width: number, height: number): LayoutScreen => ({ width, height, inset, topBar: { height: 60, left: 160, right: 140 }, gap: 8 })
  const parts: LayoutParts = {
    grid: { cols: 6, rows: 6 },
    levelRows: 6,
    cellGap: 4,
    pad: 8,
    queuePlaces: 6,
    tools: (width) => (width >= 248 ? 60 : 124),
    marks: 30,
    notes: 30,
    queueLabel: 10,
    target: 44,
  }
  const right = (box: Box) => box.left + box.width
  const bottom = (box: Box) => box.top + box.height

  test('the largest grid is the widest and the tallest grid, which need not be one level', () => {
    assert.deepEqual(largestGrid([[4, 3], [6, 2], [3, 6], [5, 5]]), { cols: 6, rows: 6 })
  })

  test('the scale comes from the largest grid of every level of the campaign on disk', () => {
    const portsDir = new URL('../../content/ports/', import.meta.url)
    const grids = readdirSync(portsDir).flatMap((port) =>
      readdirSync(new URL(`${port}/levels/`, portsDir)).map(
        (file) => (JSON.parse(readFileSync(new URL(`${port}/levels/${file}`, portsDir), 'utf8')) as { grid: [number, number] }).grid,
      ),
    )
    const largest = largestGrid(grids)
    assert.ok(grids.every(([cols, rows]) => cols <= largest.cols && rows <= largest.rows), 'every grid fits')
    assert.ok(grids.some(([cols]) => cols === largest.cols) && grids.some(([, rows]) => rows === largest.rows), 'both maxima are used')
  })

  for (const [width, height] of [
    [2560, 1440],
    [1920, 1080],
    [1366, 768],
    [390, 844],
    [320, 568],
  ]) {
    test(`${width} × ${height}: the portrait picture at the window height in the middle, the parts one under another on it`, () => {
      const layout = gameLayout(screen(width, height), parts)
      assert.equal(layout.stage.height, height)
      assert.ok(layout.stage.top >= 0, 'the picture never moves up, its top band stays whole')
      assert.ok(Math.abs(layout.stage.width - (height * 2) / 3) < 1e-6)
      assert.ok(Math.abs(2 * layout.stage.left + layout.stage.width - width) < 1e-6, 'centred')
      const { sea, notes, queue, board, tools } = layout.zones
      assert.equal(layout.toolsBeside, false)
      assert.equal(layout.notesBeside, false)
      assert.ok(bottom(sea) <= notes.top && bottom(notes) <= queue.top && bottom(queue) <= board.top && bottom(board) <= tools.top, 'top to bottom')
      // Close under one another from the quay edge of the picture, which moves with them, the boosters under the parking.
      const near = (a: number, b: number) => Math.abs(a - b) < 1e-6
      assert.ok(near(bottom(sea), layout.stage.top + 0.4 * height) && near(notes.top, bottom(sea)) && near(notes.height, parts.notes), 'notes under the quay edge')
      assert.ok(near(sea.height, parts.marks + layout.ship.visible), 'the marks right over the ferries')
      assert.ok(near(queue.top, bottom(notes) + parts.queueLabel) && near(board.top, bottom(queue) + 8), 'waiting row and parking close under the notes')
      assert.ok(near(tools.top, bottom(board) + 8), 'the boosters right under the parking')
      assert.ok(bottom(tools) <= height - 8 + 1e-6)
      const columnLeft = Math.max(layout.stage.left, 0)
      const columnRight = Math.min(right(layout.stage), width)
      for (const zone of [sea, notes, queue, board, tools]) assert.ok(zone.left >= columnLeft && right(zone) <= columnRight, 'inside the column')
      assert.ok(sea.top >= 8 + 60, 'the top bar above the ferries')
      assert.equal(layout.topBar.left, columnLeft + 8)
      assert.equal(layout.topBar.right, width - columnRight + 8)
    })
  }

  for (const [width, height] of [
    [2560, 1440],
    [1920, 1080],
    [1366, 768],
  ]) {
    test(`${width} × ${height}: the room a smaller grid leaves is shared evenly above the ferries and below the boosters`, () => {
      const largest = gameLayout(screen(width, height), parts)
      for (const levelRows of [3, 5, 6]) {
        const layout = gameLayout(screen(width, height), { ...parts, levelRows })
        const { sea, board, tools } = layout.zones
        assert.equal(layout.cell, largest.cell, 'the level never changes the scale')
        assert.ok(Math.abs(board.height - (levelRows * layout.cell + (levelRows - 1) * 4 + 16 + 2 * layout.tapRoom)) < 1e-6, 'the parking as tall as the grid')
        const above = sea.top - (8 + 60)
        const below = height - 8 - bottom(tools)
        assert.ok(Math.abs(above - below) < 1e-6 && above > 0, `${levelRows} rows: ${above} above, ${below} below`)
        assert.ok(Math.abs(layout.stage.top - (bottom(sea) - 0.4 * height)) < 1e-6, 'the picture moved with the ramps')
      }
      assert.ok(gameLayout(screen(width, height), { ...parts, levelRows: 3 }).stage.top > largest.stage.top, 'a smaller grid moves the block down')
    })
  }

  test('ferries with room above them on the picture keep it rather than move the picture up', () => {
    const tall = { ...screen(390, 844), topBar: { height: 20, left: 160, right: 140 } }
    const layout = gameLayout(tall, { ...parts, levelRows: 6 })
    assert.equal(layout.stage.top, 0)
    assert.ok(Math.abs(bottom(layout.zones.sea) - 0.4 * 844) < 1e-6)
    assert.ok(layout.zones.sea.top - (8 + 20) >= 844 - 8 - bottom(layout.zones.tools))
  })

  test('the cell fits the largest grid in the parking, two ferries holding two rows of cells in the sea and the longest waiting row', () => {
    for (const [width, height] of [
      [1920, 1080],
      [390, 844],
      [844, 390],
    ]) {
      const { cell, ship, zones } = gameLayout(screen(width, height), parts)
      assert.equal(cell, Math.floor(cell))
      assert.ok(6 * cell + 5 * 4 + 16 <= Math.min(zones.board.width, zones.board.height) + 1e-6, `${width}: grid`)
      assert.ok(ship.visible + parts.marks <= zones.sea.height + 1e-6 && 2 * ship.width + 8 <= zones.sea.width + 1e-6, `${width}: ferries`)
      // At most the top `HULL.crop` of the ferry is cut, and only as much as the sea needs.
      assert.ok(ship.visible >= ship.height * (1 - HULL.crop) - 1e-9 && ship.visible <= ship.height, `${width}: cut top`)
      assert.ok(Math.abs(ship.height - shipHeightFor(cell, 4)) < 1e-9 && Math.abs(ship.width / ship.height - HULL.aspect) < 1e-9)
      assert.ok(6 * cell + 5 * 4 + 16 <= zones.queue.width && cell + 16 <= zones.queue.height, `${width}: waiting row`)
    }
    // The deck of a ferry is two cells and a gap high.
    assert.ok(Math.abs(shipHeightFor(50, 4) * (HULL.deck.bottom - HULL.deck.top) - 104) < 1e-9)
    // Cutting the top of the ferry is what lets the cells grow on a window where the sea sets the scale.
    const whole = gameLayout(screen(1920, 1080), parts)
    assert.ok(whole.ship.visible < whole.ship.height && whole.cell > Math.floor((0.32 * (whole.zones.sea.height - parts.marks) - 4) / 2))
    // A taller window gives larger cells, a level never changes them: the grid of the level is not an input.
    assert.ok(gameLayout(screen(1920, 1080), parts).cell > gameLayout(screen(1366, 768), parts).cell)
  })

  for (const [width, height] of [
    [844, 390],
    [640, 360],
    [568, 320],
  ]) {
    test(`${width} × ${height}: a low window keeps the column and puts the boosters and the top bar beside it`, () => {
      const layout = gameLayout(screen(width, height), parts)
      const { sea, queue, board, tools } = layout.zones
      assert.equal(layout.stage.height, height)
      assert.equal(layout.toolsBeside, true)
      assert.ok(tools.left >= right(board) && right(tools) <= width - 8 && tools.height >= parts.tools(tools.width))
      // The notes stand left of the column at the quay edge, by the ramps, so the waiting row comes right under the quay.
      const { notes } = layout.zones
      assert.equal(layout.notesBeside, true)
      assert.ok(right(notes) <= sea.left - 8 + 1e-6 && notes.left >= 8 && notes.width > 0, 'left of the column')
      assert.ok(notes.top < bottom(sea) && bottom(sea) < bottom(notes) && notes.top >= 8 + 60, 'at the quay edge, under the top bar')
      assert.ok(Math.abs(queue.top - bottom(sea) - parts.queueLabel) < 1e-6)
      assert.ok(bottom(sea) <= queue.top && bottom(queue) <= board.top)
      assert.deepEqual(layout.topBar, { left: 8, right: 8 })
      // The ferries, the waiting row and the parking are one block in the middle of the window height, the picture
      // moved down with the ramps; it never moves up.
      assert.ok(sea.top >= 0.07 * height + layout.stage.top - 1e-6, 'the sea starts at its band or lower')
      assert.ok(Math.abs(bottom(sea) - layout.stage.top - 0.4 * height) < 1e-6, 'the ramps on the quay edge')
      if (layout.stage.top > 0) assert.ok(Math.abs(sea.top - 8 - (height - 8 - bottom(board))) < 1e-6, 'the room left shared evenly')
      // The parking keeps room around the grid for the tap areas of its small cars.
      const room = (board.height - (6 * layout.cell + 5 * 4)) / 2
      assert.ok(layout.cell < 44 && room >= tapReach(layout.cell, 4, 44) - 1e-9 && room >= 8, `${width}: tap room ${room}`)
      assert.ok(bottom(board) <= height - 8)
    })
  }

  test('the tap area of a small car reaches 44 px, at most to the middle of the neighbouring cell', () => {
    assert.equal(tapReach(50, 4, 44), 0)
    assert.equal(tapReach(40, 4, 44), 2)
    assert.equal(tapReach(24, 4, 44), 10)
    assert.equal(tapReach(13, 4, 44), 10.5)
  })
})

describe('places on the deck', () => {
  const placed = (capacity: number, sizes: number[]) => deckPlaces(capacity, sizes).map(({ column, row, span, vehicle }) => [column, row, span, vehicle])

  test('one place per unit in columns of two from the bow', () => {
    assert.deepEqual(placed(1, []), [[0, 0, 1, null]])
    assert.deepEqual(placed(3, [1]), [
      [0, 0, 1, 0],
      [0, 1, 1, null],
      [1, 0, 1, null],
    ])
  })

  test('a vehicle of 2 always takes a whole column, even after a single car', () => {
    assert.deepEqual(placed(4, [1, 2]), [
      [0, 0, 2, 1],
      [1, 0, 1, 0],
      [1, 1, 1, null],
    ])
    assert.deepEqual(placed(3, [1, 2]), [
      [0, 0, 2, 1],
      [1, 0, 1, 0],
    ])
    assert.deepEqual(placed(4, [1, 2, 1]), [
      [0, 0, 2, 1],
      [1, 0, 1, 0],
      [1, 1, 1, 2],
    ])
    assert.deepEqual(placed(4, [2, 2]), [
      [0, 0, 2, 0],
      [1, 0, 2, 1],
    ])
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
