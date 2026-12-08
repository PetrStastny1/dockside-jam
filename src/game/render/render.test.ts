import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { deckPlaces } from './deck.ts'
import {
  BANDS,
  bayMiddle,
  boardPlane,
  coverBox,
  DEPTH,
  drawnBoard,
  farRowDepth,
  FERRY,
  gameLayout,
  HULL,
  orientationOf,
  PLANE,
  planeDepth,
  planePerspective,
  planeScale,
  QUAY_EDGE,
  QUEUE_PLACE_MIN,
  queuePlace,
  tapReach,
  WIDEST_SCENE,
  type Box,
  type LayoutParts,
  type LayoutScreen,
} from './layout.ts'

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

/** A car of the far row of `rows` as drawn in the middle of its bay, in a parking `depth` px deep (game.css `--plane-k`). */
const drawnFar = (cell: number, rows: number, depth: number) =>
  cell * planeScale((rows - 1) / rows, PLANE.convergence.board) * (1 - bayMiddle(cell / depth, PLANE.convergence.board))
/** A waiting car of `size` as drawn in the middle of its place, the row `pad` px padded around it. */
const drawnWaiting = (size: number, pad: number) => size * (1 - bayMiddle(size / (size + 2 * pad), PLANE.convergence.queue))

describe('layout: the backdrop covers the window, the parts lie on its free places', () => {
  const inset = { top: 8, right: 8, bottom: 8, left: 8 }
  const screen = (width: number, height: number): LayoutScreen => ({ width, height, inset, topBar: { height: 60 }, gap: 8 })
  const parts = (cols: number, rows: number, places = 6): LayoutParts => ({ grid: { cols, rows }, cellGap: 4, pad: 8, places, badge: 8, target: 44 })
  const right = (box: Box) => box.left + box.width
  const bottom = (box: Box) => box.top + box.height
  const near = (a: number, b: number, within = 1e-6) => Math.abs(a - b) < within
  const inside = (inner: Box, outer: Box) =>
    inner.left >= outer.left - 1e-6 && right(inner) <= right(outer) + 1e-6 && inner.top >= outer.top - 1e-6 && bottom(inner) <= bottom(outer) + 1e-6
  const overlap = (a: Box, b: Box) => a.left < right(b) && b.left < right(a) && a.top < bottom(b) && b.top < bottom(a)

  test('cover: the picture fills the window, the surplus cut evenly; a window wider than 16:9 is covered as 16:9', () => {
    const portrait = { width: 1024, height: 1536 }
    const landscape = { width: 1536, height: 1024 }
    // A phone cuts the sides of the portrait picture, a 16:9 window the top and the bottom of the landscape one (~8 %).
    assert.deepEqual(coverBox(390, 844, portrait), { left: (390 - (844 * 2) / 3) / 2, top: 0, width: (844 * 2) / 3, height: 844 })
    const desktop = coverBox(1920, 1080, landscape, WIDEST_SCENE)
    assert.deepEqual(desktop, { left: 0, top: -100, width: 1920, height: 1280 })
    assert.ok(near(-desktop.top / desktop.height, 0.078, 0.001))
    // 21:9: the scene of a 16:9 window of that height in the middle, the sides left for the blurred backdrop.
    assert.deepEqual(coverBox(2560, 1080, landscape, WIDEST_SCENE), { left: 320, top: -100, width: 1920, height: 1280 })
    // 1366 × 768 is wider than 16:9 by a third of a pixel: covered whole, no hairline strips at its sides.
    const laptop = coverBox(1366, 768, landscape, WIDEST_SCENE)
    assert.equal(laptop.left, 0)
    assert.equal(laptop.width, 1366)
    assert.equal(orientationOf(390, 844), 'portrait')
    assert.equal(orientationOf(844, 390), 'landscape')
    assert.equal(orientationOf(800, 800), 'portrait')
  })

  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [768, 1024],
  ]) {
    test(`${width} × ${height}: a portrait window has the column in bands of the portrait picture, the ramps on its quay edge`, () => {
      const layout = gameLayout(screen(width, height), parts(4, 3))
      const { stage, zones } = layout
      assert.equal(layout.orientation, 'portrait')
      assert.equal(layout.fill, false)
      assert.deepEqual(stage, coverBox(width, height, { width: 1024, height: 1536 }))
      const at = (share: number) => stage.top + share * stage.height
      // The quay edge of the picture is y 614–620 of 1536; the ramps land on its middle.
      for (const ferry of layout.ferries) assert.ok(near(bottom(ferry), at(QUAY_EDGE.portrait / 1536)) && QUAY_EDGE.portrait >= 614 && QUAY_EDGE.portrait <= 620)
      // The parking is its grid and curb as drawn in its band 52–87 %: the whole band unless the width limits the grid.
      // Of what it leaves, the waiting row (41–50 %) takes what its cars need to be as large as in the far row, the
      // parking moving down by it, and the boosters move up by the rest.
      const band = (BANDS.board[1] - BANDS.board[0]) * stage.height
      const grow = bottom(zones.queue) - at(BANDS.queue[1])
      assert.ok(near(zones.queue.top, at(BANDS.queue[0])) && grow >= 0, 'waiting row from 41 % to at least 50 %')
      assert.ok(near(zones.board.top, at(BANDS.board[0]) + grow) && near(zones.board.height, Math.min(band, drawnBoard(layout.cell, parts(4, 3)))), 'parking')
      const rise = band - zones.board.height - grow
      assert.ok(rise >= -1e-6 && near(zones.tools.top, at(BANDS.tools[0]) - rise) && near(bottom(zones.tools), height - 8 - rise), 'boosters right under it')
      // A waiting car (padding of 8 px at most) as large as in the far row, unless the parking leaves too little.
      const depth = boardPlane(layout.cell, parts(4, 3))
      const waiting = drawnWaiting(queuePlace(zones.queue, 5, 4, 8, layout.cell, 3, depth).size, 8)
      if (rise > 1e-6) assert.ok(Math.abs(waiting - drawnFar(layout.cell, 3, depth)) <= 1, 'as large as in the far row')
      else assert.ok(waiting <= drawnFar(layout.cell, 3, depth) + 1, 'at most as large as in the far row')
      // The waiting row and the parking span the column less a margin of 8 px, the column at most 941 : 1672 wide.
      const column = Math.min(width, (height * 941) / 1672)
      const [left, edge] = [Math.max((width - column) / 2 + 8, 8), Math.min((width + column) / 2 - 8, width - 8)]
      for (const zone of [zones.queue, zones.board, zones.tools]) assert.ok(near(zone.left, left) && near(right(zone), edge), 'across the column')
      assert.deepEqual(layout.topBar, { left, right: width - edge })
      // Large round boosters, never under the target size, inside their band with the badges.
      assert.ok(layout.button >= 44 && layout.button <= zones.tools.height - 8 + 1e-9)
    })
  }

  test('a phone: on 390 × 844 the picture height is the window, so the bands are its shares; the ferries 40 % of the column', () => {
    const phone = gameLayout(screen(390, 844), parts(4, 3))
    const share = (value: number) => value / 844
    assert.ok(near(share(phone.zones.sea.top), BANDS.sea[0]) && near(share(bottom(phone.zones.sea)), 617 / 1536))
    for (const ferry of phone.ferries) {
      assert.ok(ferry.width / 390 > FERRY.width && ferry.width / 390 <= FERRY.widest + 1e-9, 'wider on a phone')
      assert.ok(near(ferry.width / ferry.height, HULL.aspect), 'the whole sprite in view')
    }
    assert.ok(right(phone.ferries[0]) < phone.ferries[1].left)
    // A top bar taller than its band (68 px on a 568 px window, band 51 px) keeps the ferries and the notes under it.
    const small = gameLayout(screen(320, 568), parts(4, 3))
    for (const ferry of small.ferries) assert.ok(ferry.top >= 8 + 60 - 1e-6)
    assert.ok(near(small.zones.notes.top, 68))
    assert.ok(small.ship.visible >= small.ship.height * (1 - HULL.crop) - 1e-9)
  })

  test('portrait: the cell is the parking width over the columns of the grid, the band height over the rows for a tall grid', () => {
    const wide = gameLayout(screen(390, 844), parts(4, 3))
    const board = wide.zones.board
    const band = (BANDS.board[1] - BANDS.board[0]) * 844
    assert.equal(wide.cell, Math.floor((board.width - 16 - 3 * 4) / 4), '4 × 3 fills the width')
    assert.ok(drawnBoard(wide.cell, parts(4, 3)) < band, 'and leaves part of the band')
    // The plane of the parking is drawn shorter than it is deep, so a tall grid fits the band height with larger cells:
    // the largest whose plane and near curb fit the band.
    for (const [cols, rows] of [
      [4, 6],
      [5, 5],
    ]) {
      const tall = gameLayout(screen(390, 844), parts(cols, rows))
      assert.ok(tall.cell < Math.floor((board.width - 16 - (cols - 1) * 4) / cols), `${cols} × ${rows} is limited by the height`)
      assert.ok(drawnBoard(tall.cell, parts(cols, rows)) <= band + 1, `${cols} × ${rows} fits the band`)
      assert.ok(drawnBoard(tall.cell + 1, parts(cols, rows)) > band, `${cols} × ${rows} fills the band`)
      assert.ok(near(tall.zones.board.height, Math.min(band, drawnBoard(tall.cell, parts(cols, rows)))))
    }
    assert.equal(gameLayout(screen(390, 844), parts(3, 2)).cell, Math.floor((board.width - 16 - 2 * 4) / 3))
    for (const layout of [wide, gameLayout(screen(390, 844), parts(4, 6)), gameLayout(screen(390, 844), parts(5, 5))]) {
      assert.equal(layout.cellDepth, farRowDepth(layout.cell), 'the far row as drawn')
      // A vehicle may be smaller on a portrait deck: two rows of it fit the deck of the ferry.
      assert.ok(layout.deckCell <= layout.cell && layout.deckCell > 0)
      const deck = ((HULL.deck.bottom - HULL.deck.top) * layout.ship.width) / HULL.aspect
      assert.ok(2 * layout.deckCell * DEPTH + 4 <= deck + 1e-9)
    }
  })

  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [2560, 1440],
    [1024, 768],
    [844, 390],
  ]) {
    test(`${width} × ${height}: a landscape window lays the scene on the free places of the landscape picture`, () => {
      for (const [cols, rows] of [
        [4, 3],
        [5, 5],
        [6, 4],
        [4, 6],
      ]) {
        const layout = gameLayout(screen(width, height), parts(cols, rows))
        const { stage, zones, ferries, ship } = layout
        const label = `${width}: ${cols} × ${rows}`
        assert.equal(layout.orientation, 'landscape')
        assert.deepEqual(stage, coverBox(width, height, { width: 1536, height: 1024 }, WIDEST_SCENE))
        const x = (share: number) => stage.left + share * stage.width
        // The ferries side by side in the sea at the left, the ramps on the quay edge y 532 of 1024, under the top bar.
        for (const ferry of ferries) {
          assert.ok(near(bottom(ferry), stage.top + (532 / 1024) * stage.height), `${label}: on the quay edge`)
          assert.ok(ferry.top >= 8 + 60 - 1e-6 && ferry.left >= 0 && right(ferry) <= x(0.49) + 1e-6, `${label}: in the sea under the top bar`)
        }
        assert.ok(right(ferries[0]) < ferries[1].left)
        assert.ok(ship.visible >= ship.height * (1 - HULL.crop) - 1e-6, `${label}: at most the top is cut`)
        assert.ok(near(layout.topBar.left, 8) && near(width - layout.topBar.right, x(0.49)), `${label}: the top bar over the sea`)
        // The waiting row under the quay edge, the boosters under it, the parking at the right: apart, in the window.
        assert.ok(zones.queue.top >= bottom(ferries[0]) && zones.tools.top >= bottom(zones.queue), label)
        assert.ok(zones.board.left >= x(0.52) - 1e-6 && right(zones.board) <= width - 8 + 1e-6, label)
        for (const [a, b] of [
          [zones.board, zones.queue],
          [zones.board, zones.tools],
          [zones.board, ferries[1]],
        ]) assert.ok(!overlap(a, b), `${label}: apart`)
        for (const zone of [zones.queue, zones.board, zones.tools]) assert.ok(inside(zone, { left: 0, top: 0, width, height }), label)
        // One size of a vehicle: the parking, the waiting row and the deck, which takes two rows of it.
        assert.equal(layout.deckCell, layout.cell)
        const deck = ((HULL.deck.bottom - HULL.deck.top) * ship.width) / HULL.aspect
        assert.ok(near(2 * layout.cell * DEPTH + 4, deck, 1e-6), `${label}: the deck fits two rows`)
        // The grid fits the parking with its padding, never stretched over it.
        const drawn = planeDepth(PLANE.convergence.board)
        assert.ok(cols * layout.cell + (cols - 1) * 4 + 16 <= zones.board.width + 1e-6 && (rows * layout.cell + (rows - 1) * 4 + 16) * drawn <= zones.board.height + 1e-6, label)
        // Every waiting place at least QUEUE_PLACE_MIN of a cell wide less the perspective, a waiting vehicle as large on
        // screen as one in the far row of the parking.
        const farRow = planeScale((rows - 1) / rows, PLANE.convergence.board)
        const depth = rows * layout.cell + (rows - 1) * 4 + 16
        assert.ok(queuePlace(zones.queue, 6, 4, 8, layout.cell, rows, depth).width >= QUEUE_PLACE_MIN * layout.cell * farRow - 1, label)
        const { size } = queuePlace(zones.queue, 6, 4, 4, layout.cell, rows, depth)
        assert.ok(Math.abs(drawnWaiting(size, 4) - drawnFar(layout.cell, rows, depth)) <= 1, `${label}: as large as in the far row`)
        assert.ok(layout.button >= 44)
      }
    })
  }

  test('landscape: the vehicle is the largest the deck of the largest ferry takes; a grid that does not fit makes the whole scene smaller', () => {
    const small = gameLayout(screen(1920, 1080), parts(4, 3))
    const large = gameLayout(screen(1920, 1080), parts(5, 5))
    // On 1920 × 1080 every grid of the campaign fits at the scale of the largest ferries the sea takes (40 % of it from
    // the window margin, and as tall as the sea under the top bar but for the mast), less the rounding of the cell to
    // whole pixels: a cell one pixel larger needs a larger ferry.
    assert.equal(small.cell, large.cell)
    const sea = small.zones.sea
    const widest = Math.min(sea.width * FERRY.widest, (sea.height / (1 - HULL.crop)) * HULL.aspect)
    assert.ok(near(sea.width, 1920 * 0.49 - 8))
    const perPixel = (2 * DEPTH * HULL.aspect) / (HULL.deck.bottom - HULL.deck.top)
    assert.ok(small.ship.width <= widest + 1e-6 && small.ship.width + perPixel > widest, `${small.ship.width}`)
    // A grid larger than the parking takes (9 × 9) sets the cell, and the ferries shrink with it by the same factor.
    const fits = gameLayout(screen(1366, 768), parts(5, 5))
    const huge = gameLayout(screen(1366, 768), parts(9, 9))
    assert.ok(huge.cell < fits.cell)
    assert.ok(near(huge.ship.width / fits.ship.width, (2 * huge.cell * DEPTH + 4) / (2 * fits.cell * DEPTH + 4)))
    // A 21:9 window lays the scene of 16:9 of its height, the blurred sides shown: the same cell and ferries but for the
    // window margin, which no longer narrows the sea there.
    const wide = gameLayout(screen(2560, 1080), parts(4, 3))
    assert.equal(wide.fill, true)
    assert.equal(small.fill, false)
    assert.ok(wide.cell - small.cell <= 1 && wide.cell >= small.cell)
    assert.ok(near(wide.zones.sea.left, 320) && near(right(wide.zones.board), 320 + 0.97 * 1920))
  })

  test('the whole ground shares one view: about 62° from above, measured on the reference', () => {
    // Rows of 187 px and columns of 211.5 px in the middle of the parking of docs/game/reference/pristav-uroven.png.
    assert.ok(Math.abs(DEPTH - 187 / 211.5) < 0.01)
    assert.ok(Math.abs((Math.asin(DEPTH) * 180) / Math.PI - 62) < 1)
  })

  test('the waiting places: square, shared across the row; a waiting vehicle as large as in the far row, less in a low band', () => {
    const queue = { left: 8, top: 0, width: 374, height: 70 }
    // 86 px cells, 3 rows in a parking 282 px deep: a car of the far row stands where the parking is drawn at 0.927 and
    // is drawn as in the middle of its bay, 78.4 px; a waiting car as large in the middle of its shallower place is
    // 82 px. The band of 70 px drawn at cos 16° × 0.905 takes 72 less the padding.
    assert.ok(near(planeScale(2 / 3, PLANE.convergence.board), 0.927, 0.001))
    assert.ok(near(drawnFar(86, 3, 282), 78.4, 0.1))
    assert.deepEqual(queuePlace(queue, 5, 4, 4, 86, 3, 282), { width: 70, height: 72, size: 72 })
    assert.deepEqual(queuePlace(queue, 6, 4, 4, 86, 3, 282), { width: 57, height: 72, size: 72 })
    const high = queuePlace({ ...queue, height: 90 }, 5, 4, 4, 86, 3, 282)
    assert.deepEqual(high, { width: 70, height: 82, size: 82 })
    assert.ok(Math.abs(drawnWaiting(high.size, 4) - drawnFar(86, 3, 282)) <= 1)
    const small = queuePlace(queue, 5, 4, 4, 40, 3, 144)
    assert.ok(small.size === small.width && small.size === small.height && Math.abs(drawnWaiting(small.size, 4) - drawnFar(40, 3, 144)) <= 1)
  })

  test('the parking, the waiting row and the deck are planes at the tilt of the reference, converging to be seen', () => {
    // The tilt: the outer line of the reference parking is 907.3 px near at 0.858 and 561 px high over 4 × 3 square cells.
    const { tilt, convergence } = PLANE
    assert.ok(Math.abs((907.3 * 3) / 4 * Math.cos((tilt * Math.PI) / 180) * 0.858 - 561) < 561 * 0.01)
    // BRIEF v1.4, "Po náčrtu 3", 3: the sides seen to converge, 0.88–0.92 of the near width at the far edge; the short
    // deck of a ferry converges more to show over its few pixels.
    for (const plane of [convergence.board, convergence.queue]) assert.ok(plane >= 0.88 && plane <= 0.92)
    assert.ok(convergence.deck < convergence.board)
    // The perspective distance draws the far edge of a plane of any depth at its convergence.
    for (const depth of [80, 300, 520]) {
      const distance = planePerspective(depth, convergence.board)
      assert.ok(near(distance / (distance + depth * Math.sin((tilt * Math.PI) / 180)), convergence.board))
    }
    assert.equal(planeScale(0, convergence.board), 1)
    assert.ok(near(planeScale(1, convergence.board), convergence.board))
    assert.ok(planeScale(0.5, convergence.board) > convergence.board && planeScale(0.5, convergence.board) < 1)
  })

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
