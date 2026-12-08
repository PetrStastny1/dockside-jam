import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { deckPlaces } from './deck.ts'
import { spriteAspect } from './spriteNames.ts'
import {
  BANDS,
  bayMiddle,
  coverBox,
  DEPTH,
  FERRY,
  gameLayout,
  HULL,
  LANE,
  orientationOf,
  parkingPlane,
  PLANE,
  planeConvergence,
  planeFor,
  planePerspective,
  planeScale,
  QUAY_EDGE,
  QUEUE,
  QUEUE_PLACE_MIN,
  queuePlace,
  REFERENCE_PITCH,
  standing,
  tapReach,
  WIDEST_SCENE,
  type Box,
  type LayoutParts,
  type LayoutScreen,
  type ParkingPlane,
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

/** The place of a car along the far row as drawn, the car taking `QUEUE.fill` of it as a waiting car does. */
const drawnFar = (cell: number, plane: ParkingPlane) =>
  (standing(plane, cell, 4, [0, 0], 1, 'along', spriteAspect('car', 'N')).picture.height * plane.rowScale[0]) / QUEUE.fill
/** A waiting car of `size` as drawn in the middle of its place, the row `pad` px padded around it. */
const drawnWaiting = (size: number, pad: number, plane: ParkingPlane) =>
  size * (1 - bayMiddle(size / (size + 2 * pad), planeConvergence(plane.perspective, size + 2 * pad)))
/** Height on screen of a point `depth` deep in the parking `plane` above its near edge. */
const screenAt = (plane: ParkingPlane, depth: number) => {
  const cos = Math.cos((PLANE.tilt * Math.PI) / 180)
  return (depth * cos) / (1 + plane.slope * depth * cos)
}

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
      // The parking takes its band 52–87 % (BRIEF v1.4, "Po náčrtu 5", 2) down to the boosters, which keep their band;
      // its asphalt is the grid and its margins as wide as the band, the paving above it takes what the grid leaves.
      // The waiting row (41–50 %) takes from its top what its cars need to be as large as a car along the far row.
      const grow = bottom(zones.queue) - at(BANDS.queue[1])
      assert.ok(near(zones.queue.top, at(BANDS.queue[0])) && grow >= 0, 'waiting row from 41 % to at least 50 %')
      assert.ok(near(zones.board.top, at(BANDS.board[0]) + grow) && near(bottom(zones.board), at(BANDS.board[1])), 'parking')
      assert.ok(layout.plane.height <= zones.board.height + 1e-6 && near(layout.plane.width, zones.board.width, 1e-6), 'the asphalt across the band')
      assert.ok(near(zones.tools.top, at(BANDS.tools[0])) && near(bottom(zones.tools), height - 8), 'boosters in their band')
      // A waiting car (padding of 8 px at most) at most as large as along the far row.
      const waiting = drawnWaiting(queuePlace(zones.queue, 5, 4, 8, layout.cell, layout.plane).size, 8, layout.plane)
      assert.ok(waiting <= drawnFar(layout.cell, layout.plane) + 1, 'at most as large as in the far row')
      // The waiting row and the boosters span the column less a margin of 8 px, the column at most 941 : 1672 wide; the
      // parking reaches half the margin further, nearly the whole column as in the reference.
      const column = Math.min(width, (height * 941) / 1672)
      const [left, edge] = [Math.max((width - column) / 2 + 8, 8), Math.min((width + column) / 2 - 8, width - 8)]
      for (const zone of [zones.queue, zones.tools]) assert.ok(near(zone.left, left) && near(right(zone), edge), 'across the column')
      assert.ok(near(zones.board.left, left - 4) && near(right(zones.board), edge + 4), 'the parking across the column')
      // A car is never larger against the column than in the reference.
      assert.ok(layout.cell + 4 <= REFERENCE_PITCH * column, 'the pitch of the reference at most')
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

  test('portrait: the cell is the pitch of the reference at most, the band height over the rows for a tall grid', () => {
    const wide = gameLayout(screen(390, 844), parts(4, 3))
    const board = wide.zones.board
    const band = (BANDS.board[1] - BANDS.board[0]) * 844
    // 4 × 3 has the columns of the reference (907 of 941 px between its outer lines over 4 columns), its cars as large.
    // On a phone the asphalt with its padding of 8 px is a little narrower than the outer lines of the reference.
    const fits = Math.floor((board.width - 16 - 3 * 4) / 4)
    assert.equal(wide.cell, Math.min(Math.floor(REFERENCE_PITCH * 390 - 4), fits), '4 × 3 as in the reference')
    assert.ok(fits - wide.cell <= 1, 'or as wide as the parking takes')
    assert.ok(Math.ceil(wide.plane.height) < band, 'and leaves part of the band to the paving')
    // A tall grid is limited by the band height: the largest cell whose parking as drawn fits the band.
    for (const [cols, rows] of [
      [4, 6],
      [3, 6],
    ]) {
      const tall = gameLayout(screen(390, 844), parts(cols, rows))
      assert.ok(tall.cell < Math.floor((board.width - 16 - (cols - 1) * 4) / cols), `${cols} × ${rows} is limited by the height`)
      assert.ok(tall.plane.height <= band + 1, `${cols} × ${rows} fits the band`)
      assert.ok(parkingPlane(tall.cell + 1, parts(cols, rows)).height > band, `${cols} × ${rows} fills the band`)
      assert.ok(tall.plane.height <= tall.zones.board.height + 1e-6, `${cols} × ${rows} under the waiting row`)
    }
    // A grid of fewer columns keeps the cars of the reference, its asphalt wider around it.
    assert.equal(gameLayout(screen(390, 844), parts(3, 2)).cell, Math.floor(REFERENCE_PITCH * 390 - 4))
    const five = gameLayout(screen(390, 844), parts(5, 5))
    assert.ok(five.cell < wide.cell && 5 * five.cell + 4 * 4 + 16 <= board.width, '5 × 5 fits the width')
    for (const layout of [wide, gameLayout(screen(390, 844), parts(4, 6)), gameLayout(screen(390, 844), parts(5, 5)), gameLayout(screen(390, 844), parts(3, 6))]) {
      assert.equal(layout.cellDepth, layout.plane.farRow, 'the far row as drawn')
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
        assert.ok(layout.plane.width <= zones.board.width + 1e-6 && layout.plane.height <= zones.board.height + 1e-6, label)
        // Every waiting place at least QUEUE_PLACE_MIN of a cell wide less the perspective, a waiting vehicle as large on
        // screen as one in the far row of the parking.
        const farRow = layout.plane.rowScale[0]
        assert.ok(queuePlace(zones.queue, 6, 4, 8, layout.cell, layout.plane).width >= QUEUE_PLACE_MIN * layout.cell * farRow - 1, label)
        const { size } = queuePlace(zones.queue, 6, 4, 4, layout.cell, layout.plane)
        assert.ok(Math.abs(drawnWaiting(size, 4, layout.plane) - drawnFar(layout.cell, layout.plane)) <= 1, `${label}: as large as in the far row`)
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
    const queue = { left: 8, top: 0, width: 374, height: 50 }
    const plane = parkingPlane(86, { grid: { cols: 4, rows: 3 }, cellGap: 4, pad: 8, places: 5, badge: 8, target: 44 })
    // A low band of 50 px takes the deepest place drawn within it less the padding of 4 px, smaller than a car of the far
    // row is drawn.
    const low = queuePlace(queue, 5, 4, 4, 86, plane)
    assert.ok(drawnWaiting(low.size, 4, plane) < drawnFar(86, plane))
    assert.ok(near(planeFor(50, plane.perspective) - 8, low.size, 1))
    // Nine places share the row: narrower than they are deep.
    assert.deepEqual(queuePlace(queue, 9, 4, 4, 86, plane), { ...low, width: Math.floor((374 - 8 - 8 * 4) / 9) })
    // A higher band takes a waiting car as large as in the far row, its place square.
    const high = queuePlace({ ...queue, height: 80 }, 5, 4, 4, 86, plane)
    assert.ok(high.width === high.size && high.height === high.size)
    assert.ok(Math.abs(drawnWaiting(high.size, 4, plane) - drawnFar(86, plane)) <= 1)
  })

  test('the parking: its far row 10 % smaller than its near row, every row drawn DEPTH of its width deep', () => {
    // BRIEF v1.4, "Po náčrtu 5": the back row 10–15 % smaller, as the reference (789 against 887 px); its rows about as
    // deep as wide.
    assert.ok(PLANE.backRow >= 0.85 && PLANE.backRow <= 0.9)
    for (const rows of [2, 3, 4, 5, 6]) {
      const parts: LayoutParts = { grid: { cols: 4, rows }, cellGap: 4, pad: 8, places: 5, badge: 8, target: 44 }
      const plane = parkingPlane(80, parts)
      // A grid of two rows narrows per row as one of three.
      const expected = rows < PLANE.shallowest ? PLANE.backRow ** (1 / (PLANE.shallowest - 1)) : PLANE.backRow
      assert.ok(near(plane.rowScale[0] / plane.rowScale[rows - 1], expected, 1e-9), `${rows} rows`)
      // Each row with its gap is drawn DEPTH of its width at its middle deep.
      let depth = plane.margin.near
      for (let row = rows - 1; row >= 0; row--) {
        const end = depth + plane.rows[row] + 4
        assert.ok(near(screenAt(plane, end) - screenAt(plane, depth), DEPTH * 84 * plane.rowScale[row], 1e-6), `${rows} rows, row ${row}`)
        depth = end
      }
      assert.ok(near(depth - 4 + plane.margin.far, plane.depth, 1e-9))
      // The CSS perspective draws the far edge as the screen mapping does.
      assert.ok(near(planeConvergence(plane.perspective, plane.depth), 1 - plane.slope * plane.height, 1e-9))
      assert.ok(near(plane.height, screenAt(plane, plane.depth), 1e-9))
      assert.equal(plane.width, 4 * 80 + 3 * 4 + 2 * plane.margin.side)
    }
  })

  test('a vehicle stands in the middle of its cells in its lane, as long or wide against its pitch as in the reference', () => {
    const parts: LayoutParts = { grid: { cols: 4, rows: 4 }, cellGap: 4, pad: 8, places: 5, badge: 8, target: 44 }
    const plane = parkingPlane(80, parts)
    const scaleAt = (depth: number) => 1 - plane.slope * screenAt(plane, depth)
    for (const [rows, columns, way, aspect, short] of [
      [[0, 0], 1, 'across', 1.316, false],
      [[3, 3], 1, 'across', 1.316, false],
      [[0, 0], 1, 'along', 0.684, false],
      [[2, 2], 1, 'along', 0.684, false],
      [[1, 2], 1, 'along', 0.447, false],
      // A van across the rows is short and tall: its lane takes the whole row, so it is shorter than its pitch.
      [[3, 3], 2, 'across', 1.855, true],
    ] as const) {
      const label = `${way} in rows ${rows.join('–')}`
      const stand = standing(plane, 80, 4, [rows[0], rows[1]], columns, way, aspect)
      const bottom = plane.margin.near + plane.rows.slice(rows[1] + 1).reduce((sum, row) => sum + row + 4, 0)
      const depth = plane.rows.slice(rows[0], rows[1] + 1).reduce((sum, row) => sum + row, 0) + (rows[1] - rows[0]) * 4
      const [pitchNear, pitchFar] = [screenAt(plane, bottom - 2), screenAt(plane, bottom + depth + 2)]
      const middle = (pitchNear + pitchFar) / 2
      const foot = screenAt(plane, bottom + stand.base)
      const drawn = { height: stand.picture.height * scaleAt(bottom + stand.base) * (1 - stand.shrink), width: stand.picture.width * (1 - plane.slope * middle) }
      assert.ok(near(foot + drawn.height / 2, middle, 1e-9), `${label}: in the middle`)
      assert.ok(near(stand.picture.width / stand.picture.height, aspect, 1e-9), label)
      const pitchAcross = columns * 84 * (1 - plane.slope * middle)
      if (way === 'across') {
        const [laneNear, laneFar] = [screenAt(plane, bottom + stand.lane.bottom), screenAt(plane, bottom + stand.lane.bottom + stand.lane.depth)]
        assert.ok(near(drawn.height / (laneFar - laneNear), LANE.fill, 1e-9), `${label}: across its lane`)
        if (short) {
          assert.ok(near(laneFar - laneNear, pitchFar - pitchNear, 1e-9), `${label}: the lane is the row`)
          assert.ok(drawn.width / pitchAcross < LANE.across, `${label}: shorter`)
        } else assert.ok(near(drawn.width / pitchAcross, LANE.across, 1e-9), `${label}: along its pitch`)
      } else {
        // A car as wide as in the reference; a van across two rows as long as they take.
        if (rows[1] > rows[0]) assert.ok(near(drawn.height, LANE.long * (pitchFar - pitchNear), 1e-9), `${label}: along its pitch`)
        else assert.ok(near(drawn.width / pitchAcross, LANE.along, 1e-9), `${label}: across its pitch`)
        assert.ok(drawn.height <= LANE.long * (pitchFar - pitchNear) + 1e-9, `${label}: within its pitch`)
        assert.ok(near(stand.picture.width / stand.lane.width, LANE.fill, 1e-9), `${label}: across its lane`)
        assert.ok(stand.lane.width < 84, `${label}: narrower than its column`)
      }
      // Inside its cells, so a tap on the picture is a tap on the vehicle.
      assert.ok(foot >= screenAt(plane, bottom) - 1e-9 && foot + drawn.height <= screenAt(plane, bottom + depth) + 1e-9, `${label}: inside its cells`)
    }
  })

  test('the waiting row and the decks narrow as the parking does: one perspective', () => {
    const plane = parkingPlane(80, { grid: { cols: 4, rows: 3 }, cellGap: 4, pad: 8, places: 5, badge: 8, target: 44 })
    // A plane drawn `drawn` px high under the perspective of the parking narrows by `slope` per pixel up.
    for (const drawn of [30, 60, 120]) {
      const depth = planeFor(drawn, plane.perspective)
      assert.ok(near(depth * Math.cos((PLANE.tilt * Math.PI) / 180) * planeConvergence(plane.perspective, depth), drawn, 1e-9))
      assert.ok(near(planeConvergence(plane.perspective, depth), 1 - plane.slope * drawn, 1e-9))
    }
    // The perspective distance draws the far edge of a plane of any depth at its convergence.
    for (const depth of [80, 300, 520]) {
      const distance = planePerspective(depth, 0.8)
      assert.ok(near(planeConvergence(distance, depth), 0.8))
    }
    assert.equal(planeScale(0, 0.8), 1)
    assert.ok(near(planeScale(1, 0.8), 0.8))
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

  test('one place per unit in rows of two from the bow, a single place in the middle', () => {
    assert.deepEqual(placed(1, []), [[0, 0, 1, null]])
    assert.deepEqual(placed(2, [1]), [
      [0, 0, 1, 0],
      [1, 0, 1, null],
    ])
    assert.deepEqual(placed(3, [1]), [
      [0, 0, 1, 0],
      [1, 0, 1, null],
      [0, 1, 1, null],
    ])
  })

  test('a vehicle of 2 always takes a whole column of two rows, even after a single car', () => {
    // A ferry of 2 places with a vehicle of 2 is one column of two rows.
    assert.deepEqual(placed(2, [2]), [[0, 0, 2, 0]])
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
    assert.deepEqual(placed(4, [1, 1, 1]), [
      [0, 0, 1, 0],
      [1, 0, 1, 1],
      [0, 1, 1, 2],
      [1, 1, 1, null],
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
