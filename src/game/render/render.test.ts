import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import type { FerrySkin, FleetSkin } from '../../content/types.ts'
import { cascadeDurations, sequenceLength, type Step } from './cascade.ts'
import { ferrySkinOverlaySvg } from './ferry.ts'
import { deckPlaces } from './deck.ts'
import { spriteAspect } from './spriteNames.ts'
import {
  ARROW_ROOM,
  BANDS,
  bayMiddle,
  coverBox,
  DECK_CAR,
  DECK_GAP,
  DEPTH,
  FERRY,
  GAPS,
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
  queuePlace,
  REFERENCE_PITCH,
  ROUND_BUTTON,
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
  const parts = (cols: number, rows: number, places = 6): LayoutParts => ({ grid: { cols, rows }, cellGap: 4, pad: 8, queuePad: 4, places, badge: 8, target: 44 })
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
    test(`${width} × ${height}: a portrait window has the column of the reference, the parking right under the waiting row and the boosters right under it`, () => {
      const layout = gameLayout(screen(width, height), parts(4, 3))
      const { stage, zones } = layout
      assert.equal(layout.orientation, 'portrait')
      assert.equal(layout.fill, false)
      assert.deepEqual(stage, coverBox(width, height, { width: 1024, height: 1536 }))
      const at = (share: number) => stage.top + share * stage.height
      // The quay edge of the picture is y 614–620 of 1536; the ramps land on its middle.
      for (const ferry of layout.ferries) assert.ok(near(bottom(ferry), at(QUAY_EDGE.portrait / 1536)) && QUAY_EDGE.portrait >= 614 && QUAY_EDGE.portrait <= 620)
      // The waiting row from 41 % as deep as its cars need to be as large as along the far row of the parking (B1).
      assert.ok(near(zones.queue.top, at(BANDS.queue[0])), 'waiting row from 41 %')
      const waiting = queuePlace(zones.queue, 5, 4, 4, layout.cell, layout.plane)
      assert.ok(Math.abs(drawnWaiting(waiting.size, 4, layout.plane) - drawnFar(layout.cell, layout.plane)) <= 1, 'as large as in the far row')
      // The parking the gap of the reference under the painted places (BRIEF v1.4, "Náčrt 6 schválen", 2), as deep as
      // its asphalt; the boosters the gap of the reference under it, the rest of the window under them.
      assert.ok(near(zones.board.top, bottom(zones.queue) - 4 + GAPS.queue * height), 'the parking under the waiting row')
      assert.ok(near(zones.board.height, Math.ceil(layout.plane.height)), 'as deep as its asphalt')
      assert.ok(near(zones.tools.top + 8, bottom(zones.board) + GAPS.tools * height) && near(bottom(zones.tools), height - 8), 'the boosters under it')
      assert.ok(zones.tools.top + 8 + layout.button <= height - 8 + 1e-9, 'the boosters in the window')
      // The far and near margins hold the arrows at those edges of the grid, taking the paving under the boosters; where
      // it runs out they are narrower, never under the padding, and the cell stays (add-on "nejplnější pruh").
      const { margin } = layout.plane
      const full = near(margin.near, Math.max(8, ARROW_ROOM * layout.cell))
      const wide = parkingPlane(layout.cell, parts(4, 3), undefined, margin.near + 0.5)
      const room = zones.tools.top + 8 + layout.button > height - 8 - 2 || wide.width * wide.nearScale > zones.board.width
      assert.ok(margin.near >= 8 && (full || room), 'room for the arrows, or no paving left or no width')
      // The waiting row and the boosters span the column less a margin of 8 px, the column at most 941 : 1672 wide; the
      // parking reaches half the margin further, nearly the whole column as in the reference.
      const column = Math.min(width, (height * 941) / 1672)
      const [left, edge] = [Math.max((width - column) / 2 + 8, 8), Math.min((width + column) / 2 - 8, width - 8)]
      for (const zone of [zones.queue, zones.tools]) assert.ok(near(zone.left, left) && near(right(zone), edge), 'across the column')
      assert.ok(near(zones.board.left, left - 4) && near(right(zones.board), edge + 4), 'the parking across the column')
      assert.ok(near(layout.plane.width * layout.plane.nearScale, zones.board.width, 1e-6), 'the asphalt across the column')
      // A car is never larger against the column than in the reference.
      assert.ok(layout.cell + 4 <= REFERENCE_PITCH * column, 'the pitch of the reference at most')
      assert.deepEqual(layout.topBar, { left, right: width - edge })
      // Large round boosters as in the reference, never under the target size.
      assert.ok(near(layout.button, Math.max(44, layout.ship.width * ROUND_BUTTON)))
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

  test('portrait: the cell is the pitch of the reference at most, the height between the waiting row and the boosters for a tall grid', () => {
    const wide = gameLayout(screen(390, 844), parts(4, 3))
    const board = wide.zones.board
    // 4 × 3 has the columns of the reference (907 of 941 px between its outer lines over 4 columns), its cars as large.
    // On a phone the asphalt with its padding of 8 px is a little narrower than the outer lines of the reference.
    const fits = Math.floor((board.width - 16 - 3 * 4) / 4)
    assert.equal(wide.cell, Math.min(Math.floor(REFERENCE_PITCH * 390 - 4), fits), '4 × 3 as in the reference')
    assert.ok(fits - wide.cell <= 1, 'or as wide as the parking takes')
    assert.ok(bottom(wide.zones.tools) - wide.zones.tools.top - 8 - wide.button > 0, 'and leaves the paving under the boosters')
    // A tall grid is limited by the height: the largest cell whose parking fits between the waiting row and the boosters.
    const limit = 844 - 8 - wide.button - GAPS.tools * 844
    for (const [cols, rows] of [
      [4, 6],
      [3, 6],
    ]) {
      const tall = gameLayout(screen(390, 844), parts(cols, rows))
      assert.ok(tall.cell < Math.floor((board.width - 16 - (cols - 1) * 4) / cols), `${cols} × ${rows} is limited by the height`)
      assert.ok(bottom(tall.zones.board) <= limit + 1, `${cols} × ${rows} fits over the boosters`)
      // One pixel more of cell does not fit: a larger cell needs a deeper waiting row too, and a deeper parking.
      const larger = parkingPlane(tall.cell + 1, parts(cols, rows))
      assert.ok(tall.zones.board.top + Math.ceil(larger.height) > limit - 2, `${cols} × ${rows} fills the height`)
      assert.ok(tall.plane.height <= tall.zones.board.height + 1e-6, `${cols} × ${rows} under the waiting row`)
    }
    // A grid of fewer columns keeps the cars of the reference, its asphalt wider around it.
    assert.equal(gameLayout(screen(390, 844), parts(3, 2)).cell, Math.floor(REFERENCE_PITCH * 390 - 4))
    const five = gameLayout(screen(390, 844), parts(5, 5))
    assert.ok(five.cell < wide.cell && 5 * five.cell + 4 * 4 + 16 <= board.width, '5 × 5 fits the width')
    for (const layout of [wide, gameLayout(screen(390, 844), parts(4, 6)), five, gameLayout(screen(390, 844), parts(3, 6))]) {
      assert.equal(layout.cellDepth, layout.plane.farRow, 'the far row as drawn')
      // A car on the deck 21 % larger than in the reference against its ferry in its plane, within half the deck less the gap between its places.
      assert.ok(near(layout.deckCar, Math.min(DECK_CAR * layout.ship.width, ((HULL.deck.right - HULL.deck.left) * layout.ship.width - 4 * DECK_GAP) / 2)))
      assert.ok(layout.deckCar / layout.ship.width >= (63.5 / 313) * 1.15, 'larger than in sketch 6')
    }
  })

  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [2560, 1440],
    [1024, 768],
    [844, 390],
  ]) {
    test(`${width} × ${height}: a landscape window lays each part on its free place of the landscape picture at its own scale`, () => {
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
        const [x, y] = [(share: number) => stage.left + share * stage.width, (share: number) => stage.top + share * stage.height]
        // The ferries whole in the sea under the top bar, their ramps on the quay edge y 532 of 1024; they fill the sea
        // in height or `widest` of it in width each.
        const quay = y(532 / 1024)
        for (const ferry of ferries) {
          assert.ok(near(bottom(ferry), quay), `${label}: on the quay edge`)
          assert.ok(ferry.top >= 8 + 60 - 1e-6 && ferry.left >= 0 && right(ferry) <= x(0.49) + 1e-6, `${label}: in the sea under the top bar`)
        }
        assert.equal(ship.visible, ship.height, `${label}: nothing cut`)
        assert.ok(near(ship.height, quay - 68) || near(ship.width, zones.sea.width * FERRY.widest), `${label}: they fill the sea`)
        assert.ok(right(ferries[0]) < ferries[1].left)
        assert.ok(near(layout.topBar.left, 8) && near(width - layout.topBar.right, Math.min(x(0.49), width - 8)), `${label}: the top bar over the sea`)
        // The parking fills the square right of the sea: its grid as large as the square takes with the narrow margins
        // of sketch 6, its asphalt as wide; the margins for the arrows at the far and near edge reach up over the edge
        // of the square as far as they need, at most to the top of the window (add-on "nejplnější pruh").
        const square = {
          left: Math.max(x(0.52), 8),
          top: Math.max(y(0.13), 8),
          width: Math.min(x(0.93), width - 8) - Math.max(x(0.52), 8),
          height: Math.min(y(0.97), height - 8) - Math.max(y(0.13), 8),
        }
        const narrow = parkingPlane(layout.cell, parts(cols, rows))
        assert.ok(narrow.height <= square.height + 1e-6 && narrow.width <= square.width + 1e-6, `${label}: the grid in the square`)
        const larger = parkingPlane(layout.cell + 1, parts(cols, rows))
        assert.ok(larger.width > square.width || larger.height > square.height, `${label}: fills the square`)
        const { margin } = layout.plane
        const wide = parkingPlane(layout.cell, parts(cols, rows), undefined, margin.near + 0.5)
        const room = zones.board.top <= 8 + 2 || wide.width * wide.nearScale > square.width
        assert.ok(margin.near >= 8 && (near(margin.near, Math.max(8, ARROW_ROOM * layout.cell)) || room), `${label}: room for the arrows, or the window full or the square`)
        assert.ok(near(bottom(zones.board), bottom(square)) && zones.board.top >= 8 - 1e-6 && zones.board.top <= square.top + 1e-6, `${label}: up over the edge of the square`)
        assert.ok(near(zones.board.left, square.left) && near(zones.board.width, square.width), label)
        assert.ok(Math.ceil(layout.plane.height) <= zones.board.height + 1e-6 && near(layout.plane.width * layout.plane.nearScale, zones.board.width, 1e-6), `${label}: the asphalt on its place`)
        // The waiting row right under the quay edge, the boosters at the bottom of the quay, apart, in the window.
        assert.ok(near(zones.queue.top, quay + 8) && zones.tools.top >= bottom(zones.queue), label)
        assert.ok(near(bottom(zones.tools), height - 8) && zones.tools.height >= layout.button + 8 - 1e-9, `${label}: the boosters at the bottom`)
        for (const [a, b] of [
          [zones.board, zones.queue],
          [zones.board, zones.tools],
          [zones.board, ferries[1]],
        ]) assert.ok(!overlap(a, b), `${label}: apart`)
        for (const zone of [zones.queue, zones.board, zones.tools]) assert.ok(inside(zone, { left: 0, top: 0, width, height }), label)
        // A waiting vehicle as large on screen as one in the far row of the parking, or as its place on the quay takes.
        const { size } = queuePlace(zones.queue, 6, 4, 4, layout.cell, layout.plane)
        assert.ok(drawnWaiting(size, 4, layout.plane) <= drawnFar(layout.cell, layout.plane) + 1, `${label}: at most as large as in the far row`)
        assert.ok(layout.button >= 44)
        assert.ok(near(layout.deckCar, Math.min(DECK_CAR * ship.width, ((HULL.deck.right - HULL.deck.left) * ship.width - 4 * DECK_GAP) / 2)), `${label}: the deck car`)
      }
    })
  }

  test('landscape: each part at its own scale; a 21:9 window lays the scene of 16:9 and shows the blurred sides', () => {
    const small = gameLayout(screen(1920, 1080), parts(4, 3))
    const large = gameLayout(screen(1920, 1080), parts(5, 5))
    // The ferries do not change with the grid, the parking does (BRIEF v1.4, "Po náčrtu 2", B2).
    assert.deepEqual(small.ferries, large.ferries)
    assert.ok(large.cell < small.cell)
    const wide = gameLayout(screen(2560, 1080), parts(4, 3))
    assert.equal(wide.fill, true)
    assert.equal(small.fill, false)
    assert.ok(Math.abs(wide.cell - small.cell) <= 1)
    assert.ok(near(wide.zones.sea.left, 320) && near(right(wide.zones.board), 320 + 0.93 * 1920))
  })

  test('the whole ground shares one view: about 62° from above, measured on the reference', () => {
    // Rows of 187 px and columns of 211.5 px in the middle of the parking of docs/game/reference/pristav-uroven.png.
    assert.ok(Math.abs(DEPTH - 187 / 211.5) < 0.01)
    assert.ok(Math.abs((Math.asin(DEPTH) * 180) / Math.PI - 62) < 1)
  })

  test('the waiting places: square, shared across the row; a waiting vehicle as large as in the far row, less in a low band', () => {
    const queue = { left: 8, top: 0, width: 374, height: 50 }
    const plane = parkingPlane(86, { grid: { cols: 4, rows: 3 }, cellGap: 4, pad: 8, queuePad: 4, places: 5, badge: 8, target: 44 })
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
      const parts: LayoutParts = { grid: { cols: 4, rows }, cellGap: 4, pad: 8, queuePad: 4, places: 5, badge: 8, target: 44 }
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

  test('a vehicle stands in the middle of its cells in its lane, 18 % larger than sketch 6, as far apart nose to tail as in the reference', () => {
    const parts: LayoutParts = { grid: { cols: 4, rows: 4 }, cellGap: 4, pad: 8, queuePad: 4, places: 5, badge: 8, target: 44 }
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
      const deep = pitchFar - pitchNear
      const middle = (pitchNear + pitchFar) / 2
      const foot = screenAt(plane, bottom + stand.base)
      const drawn = { height: stand.picture.height * scaleAt(bottom + stand.base) * (1 - stand.shrink), width: stand.picture.width * (1 - plane.slope * middle) }
      assert.ok(near(foot + drawn.height / 2, middle, 1e-9), `${label}: in the middle`)
      const pitch = 84 * (1 - plane.slope * middle)
      const pitchAcross = columns * pitch
      // Nose to tail the gap of the reference: 31 of a pitch of 227 px, a row drawn DEPTH of its pitch deep.
      const apart = (31 / 227) * pitch
      if (way === 'across') {
        // As long as sketch 6 drew it (the gap of the reference already), 18 % higher than its picture.
        if (short) assert.ok(drawn.width / pitchAcross < LANE.across, `${label}: shorter`)
        else assert.ok(near(drawn.width / pitchAcross, LANE.across, 1e-9), `${label}: as long as in sketch 6`)
        assert.ok(pitch - drawn.width / columns >= apart - 1e-9 || short, `${label}: apart nose to tail`)
        assert.ok(near(drawn.height, Math.min((LANE.grow * drawn.width) / aspect, LANE.long * deep), 1e-9), `${label}: higher`)
        const [laneNear, laneFar] = [screenAt(plane, bottom + stand.lane.bottom), screenAt(plane, bottom + stand.lane.bottom + stand.lane.depth)]
        assert.ok(near(laneFar - laneNear, Math.min(drawn.height / LANE.fill, deep), 1e-9), `${label}: across its lane, at most its row`)
      } else {
        // 18 % wider than sketch 6, and longer as far as the gap nose to tail lets it.
        const before = rows[1] > rows[0] ? LANE.long * deep * aspect : LANE.along * pitchAcross
        assert.ok(near(drawn.width, LANE.grow * before, 1e-9), `${label}: wider`)
        const length = before / aspect
        assert.ok(near(drawn.height, Math.max(length, Math.min(LANE.grow * length, deep - DEPTH * apart)), 1e-9), `${label}: longer`)
        assert.ok(drawn.height <= Math.max(length, deep - DEPTH * apart) + 1e-9, `${label}: apart nose to tail`)
        assert.ok(near(stand.lane.width, Math.min(stand.picture.width / LANE.fill, columns * 84), 1e-9), `${label}: across its lane`)
      }
      // Inside its cells, so a tap on the picture is a tap on the vehicle.
      assert.ok(foot >= screenAt(plane, bottom) - 1e-9 && foot + drawn.height <= screenAt(plane, bottom + depth) + 1e-9, `${label}: inside its cells`)
    }
  })

  test('the waiting row and the decks narrow as the parking does: one perspective', () => {
    const plane = parkingPlane(80, { grid: { cols: 4, rows: 3 }, cellGap: 4, pad: 8, queuePad: 4, places: 5, badge: 8, target: 44 })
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
  /** `[column, row, rows, vehicle, open]` of each place. */
  const placed = (capacity: number, sizes: number[]) =>
    deckPlaces(capacity, sizes).map(({ column, row, rows, vehicle, open }) => [column, row, rows, vehicle, open])
  /** The cells `column,row` of the places, the open ones or all. */
  const cellsOf = (capacity: number, sizes: number[], only: (open: boolean, vehicle: number | null) => boolean) =>
    deckPlaces(capacity, sizes)
      .filter(({ open, vehicle }) => only(open, vehicle))
      .flatMap(({ column, row, rows }) => Array.from({ length: rows }, (_, index) => `${column},${row + index}`))
      .sort()
  const loads = [
    [1, []],
    [1, [1]],
    [2, []],
    [2, [1]],
    [2, [1, 1]],
    [2, [2]],
    [3, []],
    [3, [1]],
    [3, [1, 1]],
    [3, [1, 1, 1]],
    [3, [2]],
    [3, [1, 2]],
    [3, [2, 1]],
    [4, []],
    [4, [1, 1, 1, 1]],
    [4, [2]],
    [4, [2, 1]],
    [4, [1, 2]],
    [4, [1, 1, 2]],
    [4, [2, 1, 1]],
    [4, [2, 2]],
  ] as const

  test('every capacity has the same 2 × 2 places the size of a car, open column by column from the bow', () => {
    // The left one at the bow, the left one at the stern, the right one at the bow, the right one at the stern.
    const open = (capacity: number) => cellsOf(capacity, [], (isOpen) => isOpen)
    assert.deepEqual(open(1), ['0,0'])
    assert.deepEqual(open(2), ['0,0', '0,1'])
    assert.deepEqual(open(3), ['0,0', '0,1', '1,0'])
    assert.deepEqual(open(4), ['0,0', '0,1', '1,0', '1,1'])
    assert.deepEqual(placed(3, [1, 1]), [
      [0, 0, 1, 0, true],
      [1, 0, 1, null, true],
      [0, 1, 1, 1, true],
      [1, 1, 1, null, false],
    ])
    for (const [capacity, sizes] of loads) {
      const label = `${capacity}: ${sizes}`
      // Each place drawn once, as many units open as the ferry takes.
      assert.deepEqual(cellsOf(capacity, [...sizes], () => true), ['0,0', '0,1', '1,0', '1,1'], label)
      assert.deepEqual(cellsOf(capacity, [...sizes], (isOpen) => isOpen), open(capacity), label)
      // A vehicle only ever stands on a place open on the empty ferry; a closed place is never taken or opened.
      const taken = cellsOf(capacity, [...sizes], (_, vehicle) => vehicle !== null)
      assert.ok(
        taken.every((cell) => open(capacity).includes(cell)),
        label,
      )
      assert.equal(taken.length, sizes.reduce((sum, size) => sum + size, 0), label)
    }
  })

  test('a vehicle of 2 takes the two places of an open column, one behind the other, even after single cars', () => {
    // A ferry of 2: its open left column.
    assert.deepEqual(placed(2, [2]), [
      [0, 0, 2, 0, true],
      [1, 0, 1, null, false],
      [1, 1, 1, null, false],
    ])
    // A ferry of 3: the left column, the only one open whole; the car at the right bow.
    assert.deepEqual(placed(3, [1, 2]), [
      [0, 0, 2, 1, true],
      [1, 0, 1, 0, true],
      [1, 1, 1, null, false],
    ])
    assert.deepEqual(placed(4, [1, 1, 2]), [
      [0, 0, 2, 2, true],
      [1, 0, 1, 0, true],
      [1, 1, 1, 1, true],
    ])
    assert.deepEqual(placed(4, [2, 2]), [
      [0, 0, 2, 0, true],
      [1, 0, 2, 1, true],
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
