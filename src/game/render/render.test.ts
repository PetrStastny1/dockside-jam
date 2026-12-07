import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { deckPlaces } from './deck.ts'
import { BANDS, FERRY, gameLayout, HULL, queuePlace, tapReach, type Box, type LayoutParts, type LayoutScreen } from './layout.ts'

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

describe('one column in bands of its height, the cell from the grid of the level', () => {
  const inset = { top: 8, right: 8, bottom: 8, left: 8 }
  const screen = (width: number, height: number): LayoutScreen => ({ width, height, inset, topBar: { height: 60, left: 160, right: 140 }, gap: 8 })
  const parts = (cols: number, rows: number): LayoutParts => ({ grid: { cols, rows }, cellGap: 4, pad: 8, tools: { width: 148, height: 52 }, target: 44 })
  const right = (box: Box) => box.left + box.width
  const bottom = (box: Box) => box.top + box.height
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6

  for (const [width, height] of [
    [390, 844],
    [1920, 1080],
    [2560, 1440],
    [1366, 768],
    [320, 568],
  ]) {
    test(`${width} × ${height}: the bands are the shares of the column height, the column as wide as the reference allows`, () => {
      const layout = gameLayout(screen(width, height), parts(4, 3))
      const { column, zones } = layout
      assert.ok(near(column.height, height) && near(column.width, Math.min(width, (height * 941) / 1672)), 'column')
      assert.ok(near(2 * column.left + column.width, width), 'centred')
      // The portrait picture stays at the window height in the middle, behind and around the column.
      assert.ok(near(layout.stage.height, height) && near(layout.stage.width, (height * 2) / 3) && near(2 * layout.stage.left + layout.stage.width, width))
      const share = (value: number) => value / height
      assert.ok(near(share(zones.sea.top), BANDS.sea[0]) && near(share(bottom(zones.sea)), BANDS.sea[1]), 'ferries 9–40 %')
      assert.ok(near(share(zones.queue.top), BANDS.queue[0]) && near(share(bottom(zones.queue)), BANDS.queue[1]), 'waiting row 41–50 %')
      assert.ok(near(share(zones.board.top), BANDS.board[0]) && near(share(bottom(zones.board)), BANDS.board[1]), 'parking 52–87 %')
      assert.ok(near(share(zones.tools.top), BANDS.tools[0]) && near(bottom(zones.tools), height - 8), 'boosters 88 % to the bottom')
      assert.equal(layout.toolsBeside, false)
      // The waiting row and the parking span the column less a margin of 8 px, also from the window edge.
      const [left, edge] = [Math.max(column.left + 8, 8), Math.min(right(column) - 8, width - 8)]
      for (const zone of [zones.queue, zones.board, zones.tools]) assert.ok(near(zone.left, left) && near(right(zone), edge), 'across the column')
      assert.ok(near(layout.topBar.left, left) && near(layout.topBar.right, width - edge))
    })
  }

  test('each ferry is 35 % of the column wide with its ramp on the quay edge; a narrow column widens them up to 40 % to reach up the band', () => {
    for (const [width, height] of [
      [1920, 1080],
      [2560, 1440],
    ]) {
      const { ferries, column, zones, ship } = gameLayout(screen(width, height), parts(4, 3))
      for (const ferry of ferries) {
        assert.ok(near(ferry.width / column.width, FERRY.width), `${width}: 35 %`)
        assert.ok(near(bottom(ferry), bottom(zones.sea)) && ferry.top >= zones.sea.top - 1e-6, `${width}: on the quay edge, inside the band`)
      }
      assert.ok(ship.visible >= ship.height * (1 - HULL.crop) - 1e-9 && ship.visible <= ship.height, `${width}: at most the top is cut`)
      assert.ok(right(ferries[0]) < ferries[1].left, 'side by side')
    }
    const phone = gameLayout(screen(390, 844), parts(4, 3))
    for (const ferry of phone.ferries) {
      assert.ok(ferry.width / phone.column.width > FERRY.width && ferry.width / phone.column.width <= FERRY.widest + 1e-9, 'wider on a phone')
      assert.ok(Math.abs(ferry.width / ferry.height - HULL.aspect) < 1e-9, 'the whole sprite in view')
    }
    assert.ok(right(phone.ferries[0]) < phone.ferries[1].left)
    // A top bar taller than its band (68 px on a 568 px window, band 51 px) keeps the ferries and the notes under it.
    const small = gameLayout(screen(320, 568), parts(4, 3))
    for (const ferry of small.ferries) assert.ok(ferry.top >= 8 + 60 - 1e-6 && near(bottom(ferry), 0.4 * 568))
    assert.ok(near(small.zones.notes.top, 68))
    assert.ok(small.ship.visible >= small.ship.height * (1 - HULL.crop) - 1e-9)
  })

  test('the cell is the parking width over the columns of the grid, the band height over the rows for a tall grid', () => {
    const [width, height] = [390, 844]
    const wide = gameLayout(screen(width, height), parts(4, 3))
    const board = wide.zones.board
    assert.equal(wide.cell, Math.floor((board.width - 16 - 3 * 4) / 4), '4 × 3 fills the width')
    const tall = gameLayout(screen(width, height), parts(4, 6))
    assert.equal(tall.cell, Math.floor((board.height - 16 - 5 * 4) / 6), '4 × 6 fills the height')
    assert.ok(tall.cell < wide.cell)
    const five = gameLayout(screen(width, height), parts(5, 5))
    assert.ok(five.cell < wide.cell && five.cell === Math.floor(Math.min(board.width - 16 - 16, board.height - 16 - 16) / 5), '5 × 5')
    // The same window, the same level: one cell; a smaller grid has larger cells, never a campaign-wide scale.
    assert.equal(gameLayout(screen(width, height), parts(3, 2)).cell, Math.floor((board.width - 16 - 2 * 4) / 3))
    for (const layout of [wide, tall, five]) assert.ok(layout.deckCell <= layout.cell && layout.deckCell > 0)
  })

  test('the waiting places share the width of the row, as tall as a cell or the band; a waiting car is the smaller of them', () => {
    const queue = { left: 8, top: 0, width: 374, height: 76 }
    assert.deepEqual(queuePlace(queue, 5, 4, 4, 86), { width: 70, height: 68, size: 68 })
    assert.deepEqual(queuePlace(queue, 6, 4, 4, 86), { width: 57, height: 68, size: 57 })
    assert.deepEqual(queuePlace(queue, 5, 4, 4, 40), { width: 70, height: 40, size: 40 })
  })

  for (const [width, height] of [
    [844, 390],
    [640, 360],
    [568, 320],
  ]) {
    test(`${width} × ${height}: a low window keeps the bands and puts the boosters and the top bar beside the column`, () => {
      const layout = gameLayout(screen(width, height), parts(4, 6))
      const { board, tools } = layout.zones
      assert.equal(layout.toolsBeside, true)
      assert.ok(tools.left >= right(layout.column) && right(tools) <= width - 8 && tools.height >= 52)
      assert.deepEqual(layout.topBar, { left: 8, right: 8 })
      assert.ok(near(board.top, 0.52 * height) && near(bottom(board), 0.87 * height))
      // The parking keeps room around the grid for the tap areas of its small cars.
      const room = (board.height - (6 * layout.cell + 5 * 4)) / 2
      assert.ok(layout.cell < 44 && room >= tapReach(layout.cell, 4, 44) - 1e-9 && room >= 8, `${width}: tap room ${room}`)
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
