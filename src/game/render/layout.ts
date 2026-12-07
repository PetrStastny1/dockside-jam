// Layout of the game screen (BRIEF, "Přestavba herní obrazovky podle předlohy s předností", v1.4 with its add-ons C
// and D, and the reference docs/game/reference/pristav-uroven.png). The backdrop of the window's orientation covers
// the whole window (`coverBox`), and the parts are placed by the coordinates of that picture, so the ramps land on its
// quay edge (`QUAY_EDGE`).
//
// Portrait: one centred column as wide as the window and at most as wide as the reference (941 : 1672), cut into bands
// by shares of the picture height: the top bar, the ferries with their ramps on the quay edge, the waiting row, the
// parking and the boosters. The parking is the width of the column (less a margin) and the cell is its width over the
// columns of the grid, limited by the band height for a tall grid. A vehicle may be smaller on a deck.
//
// Landscape (add-on C): the free places of the landscape picture (backdrop.ts `BACKDROP_ZONES`): the two ferries in the
// sea at the top left under the top bar, the waiting row on the quay under them, the boosters below it and the parking
// centred on the square at the right. A vehicle is one size on the parking, in the waiting row and on a deck: the
// largest that fits two rows on the deck of the largest ferry the sea takes. When the grid or the waiting row does not
// fit at that size, the whole scene is smaller by one factor. A window wider than 16:9 lays the scene as a 16:9 window
// of its height; its blurred continuation fills the sides.
//
// Everything on the ground is seen from above like the backdrop and the sprites, so cells are shortened into the depth
// (`DEPTH`).

import { BACKDROP_SIZE, BACKDROP_ZONES, type Orientation, type ZoneShare } from './backdrop.ts'

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface GridSize {
  cols: number
  rows: number
}

/** Bands of the portrait column from the reference, as `[top, bottom]` shares of the picture height. */
export const BANDS = {
  header: [0, 0.09],
  sea: [0.09, 0.4],
  queue: [0.41, 0.5],
  board: [0.52, 0.87],
  tools: [0.88, 1],
} as const

/**
 * The quay edge of the backdrop pictures in their own pixels, where the ramps land (BRIEF v1.4 add-on D,
 * docs/art/PROMPTY.md): 614–620 of 1536 on the portrait picture, 532 of 1024 on the landscape one.
 */
export const QUAY_EDGE: Record<Orientation, number> = { portrait: 617, landscape: 532 }

/** The widest scene: a window wider than this is laid out as one of this width per height (LOG, add-ons A–D). */
export const WIDEST_SCENE = 16 / 9

/** Width per height of the portrait column (the reference picture, 941 × 1672). */
export const COLUMN_ASPECT = 941 / 1672

/**
 * Each ferry is about `width` of the column wide, its middle at `centres` across the column (or across the sea of the
 * landscape picture). A column narrower than the reference (a phone) widens the ferries up to `widest` so they still
 * reach up the ferry band; the sea of the landscape picture takes ferries up to `widest` of its width.
 */
export const FERRY = { width: 0.35, widest: 0.4, centres: [0.28, 0.72] } as const

/**
 * The ferry sprite `ferry-<n>.webp` (317 × 512): width per height, the open deck the places are painted on in fractions
 * of the sprite (from just under the bridge to the top of the ramp) and the largest share of its height the top bar
 * may cut at the top (only the mast and the top of the bridge).
 */
export const HULL = { aspect: 317 / 512, deck: { top: 0.39, bottom: 0.765, left: 0.2, right: 0.8 }, crop: 0.2 } as const
/** Places on the deck one behind the other; the ferry capacity (at most 4) fills columns of this many. */
export const DECK_ROWS = 2

/**
 * The whole scene is seen from above at about 62° like the backdrop and the sprites (BRIEF v1.4, "jeden pohled"): ground
 * shortened into the depth, so a cell, a waiting place on the paving and a place on a deck are this much as deep as
 * they are wide. Measured on the parking of the reference (docs/art/PROMPTY.md, "Herní plocha v1.4"): rows 187 px,
 * columns 211.5 px at the middle of the parking, 187 / 211.5 = 0.884 = sin 62°.
 */
export const DEPTH = 0.88

/**
 * A waiting place is at least this share of a cell wide: a waiting vehicle faces the ferries, and the sprite of a car
 * seen from behind is about 0.57 of its cell wide.
 */
export const QUEUE_PLACE_MIN = 0.7

/** The large round boosters are this share of a ferry wide, as in the reference (140 of 313 px). */
export const ROUND_BUTTON = 0.45

export interface LayoutScreen {
  width: number
  height: number
  /** Space the parts keep from the screen edges: safe areas and a margin. */
  inset: { top: number; right: number; bottom: number; left: number }
  /** The top bar: its height with the gap below. */
  topBar: { height: number }
  /** Gap between parts. */
  gap: number
}

export interface LayoutParts {
  /** The grid of the level: it sets the cell. */
  grid: GridSize
  /** Gap between cells, also between deck places and waiting places. */
  cellGap: number
  /** Padding of the parking and of the waiting row around their places. */
  pad: number
  /** The most places the waiting row can have (its capacity with every extra place). */
  places: number
  /** How far the count badges stick out above a booster button. */
  badge: number
  /** Smallest tap target; the parking keeps room around its grid for the tap areas of small cars (`tapReach`). */
  target: number
}

export interface GameLayout {
  orientation: Orientation
  /** The backdrop picture covering the window (wider than a 16:9 window only by `fill`). */
  stage: Box
  /** The window is wider than the scene: its blurred continuation fills the sides. */
  fill: boolean
  /** Left and right offsets of the top bar: over the column, or over the sea on a landscape window. */
  topBar: { left: number; right: number }
  zones: { sea: Box; notes: Box; queue: Box; board: Box; tools: Box }
  /** The part of each ferry in view (left, right), its bottom on the quay edge. */
  ferries: [Box, Box]
  /** Width of one cell of the parking in CSS px. */
  cell: number
  /** Depth of a cell as drawn, shortened by the view: `cell` × `DEPTH`. */
  cellDepth: number
  /** Width of a vehicle on a deck: the cell, smaller on a portrait window when the deck is too small for it. */
  deckCell: number
  /** Width of a painted place on the deck: the vehicle width, narrower when two do not fit across the deck. */
  deckPlace: number
  /** The whole ferry sprite and the part of it in view: at most `HULL.crop` of it is cut at the top. */
  ship: { width: number; height: number; visible: number }
  /** Diameter of the large round boosters. */
  button: number
}

/** Portrait on a window as tall as wide or taller, landscape on a wider one. */
export const orientationOf = (width: number, height: number): Orientation => (width > height ? 'landscape' : 'portrait')

/**
 * The picture of `picture` size covering a window (CSS `object-fit: cover`), the surplus cut evenly at both sides. A
 * window wider than `widest` is covered as one of that width per height, in its middle.
 */
export function coverBox(width: number, height: number, picture: { width: number; height: number }, widest = Number.POSITIVE_INFINITY): Box {
  // A window wider than `widest` by less than a pixel (1366 × 768) is covered whole, without hairline strips.
  const scene = width - height * widest < 1 ? width : height * widest
  const scale = Math.max(scene / picture.width, height / picture.height)
  const [w, h] = [picture.width * scale, picture.height * scale]
  return { left: (width - w) / 2, top: (height - h) / 2, width: w, height: h }
}

const span = (left: number, right: number, top: number, bottom: number): Box => ({
  left,
  top,
  width: Math.max(0, right - left),
  height: Math.max(0, bottom - top),
})
const right = (box: Box) => box.left + box.width
const bottom = (box: Box) => box.top + box.height

const fitCells = (length: number, count: number, gap: number, pad: number) => (length - 2 * pad - (count - 1) * gap) / count
const depthOf = (width: number) => Math.round(width * DEPTH)
const deckDepth = (shipWidth: number) => ((HULL.deck.bottom - HULL.deck.top) * shipWidth) / HULL.aspect
/** The widest vehicle whose two rows fit the deck of a ferry `shipWidth` wide. */
const deckFit = (shipWidth: number, gap: number) => fitCells(deckDepth(shipWidth), DECK_ROWS, gap, 0) / DEPTH
/** The ferry whose deck takes two rows of vehicles `cell` wide, the inverse of `deckFit`. */
const shipFor = (cell: number, gap: number) => ((DECK_ROWS * cell * DEPTH + (DECK_ROWS - 1) * gap) * HULL.aspect) / (HULL.deck.bottom - HULL.deck.top)

/**
 * The largest cell of `grid` in `board`. Small cells take taps around them; the parking keeps that reach around its
 * grid, which in turn makes cells smaller. The depth is the shorter side of a cell, so it sets the reach.
 */
function boardCell(board: Box, { grid, cellGap: g, pad, target }: LayoutParts): number {
  const cellFor = (boardPad: number) =>
    Math.floor(Math.min(fitCells(board.width, grid.cols, g, boardPad), fitCells(board.height, grid.rows, g, boardPad) / DEPTH))
  let cell = cellFor(pad)
  for (let boardPad = pad; tapReach(depthOf(cell), g, target) > boardPad; ) {
    boardPad = tapReach(depthOf(cell), g, target)
    cell = cellFor(boardPad)
  }
  return cell
}

const roundButton = (ship: number, tools: Box, parts: LayoutParts) =>
  Math.max(parts.target, Math.min(ship * ROUND_BUTTON, tools.height - parts.badge))

function portraitLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  const { inset, gap, topBar: bar, width, height } = screen
  const stage = coverBox(width, height, BACKDROP_SIZE.portrait)
  const columnWidth = Math.min(width, height * COLUMN_ASPECT)
  const column = { left: (width - columnWidth) / 2, width: columnWidth }
  // The parts keep a margin from the column edges and from the window edges (with the safe areas).
  const left = Math.max(column.left + gap, inset.left)
  const edge = Math.min(column.left + columnWidth - gap, width - inset.right)
  const at = (share: number) => stage.top + share * stage.height
  const quay = at(QUAY_EDGE.portrait / BACKDROP_SIZE.portrait.height)

  const sea = span(column.left, column.left + columnWidth, at(BANDS.sea[0]), quay)
  // A top bar taller than its band (a small window) takes the top of the ferry band: the ferries stay under it.
  const notesTop = Math.max(sea.top, inset.top + bar.height)
  const room = quay - notesTop
  // The ferry sprite at its share of the column width, or as tall as the room when that keeps it within `widest`; never
  // so tall that more than its top is cut.
  const heightAt = (share: number) => (share * columnWidth) / HULL.aspect
  const shipHeight = Math.min(Math.max(heightAt(FERRY.width), Math.min(room, heightAt(FERRY.widest))), room / (1 - HULL.crop))
  const ship = { width: shipHeight * HULL.aspect, height: shipHeight, visible: Math.min(shipHeight, room) }
  const ferry = (centre: number): Box => ({
    left: column.left + centre * columnWidth - ship.width / 2,
    top: quay - ship.visible,
    width: ship.width,
    height: ship.visible,
  })

  const queue = span(left, edge, at(BANDS.queue[0]), at(BANDS.queue[1]))
  const board = span(left, edge, at(BANDS.board[0]), at(BANDS.board[1]))
  const tools = span(left, edge, at(BANDS.tools[0]), height - inset.bottom)
  const cell = boardCell(board, parts)
  const deckCell = Math.floor(Math.min(cell, deckFit(ship.width, parts.cellGap)))
  return {
    orientation: 'portrait',
    stage,
    fill: false,
    topBar: { left, right: width - edge },
    // The tip and the tide lie over the top of the ferry band, under the top bar.
    zones: { sea, notes: span(left, edge, notesTop, quay), queue, board, tools },
    ferries: [ferry(FERRY.centres[0]), ferry(FERRY.centres[1])],
    cell,
    cellDepth: depthOf(cell),
    deckCell,
    deckPlace: deckPlaceOf(deckCell, ship.width, parts.cellGap),
    ship,
    button: roundButton(ship.width, tools, parts),
  }
}

function landscapeLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  const { inset, gap, topBar: bar, width, height } = screen
  const picture = BACKDROP_SIZE.landscape
  const stage = coverBox(width, height, picture, WIDEST_SCENE)
  // A free place of the picture in the window, inside the margins.
  const free = ({ x0, x1, y0, y1 }: ZoneShare): Box =>
    span(
      Math.max(stage.left + x0 * stage.width, inset.left),
      Math.min(stage.left + x1 * stage.width, width - inset.right),
      Math.max(stage.top + y0 * stage.height, inset.top),
      Math.min(stage.top + y1 * stage.height, height - inset.bottom),
    )
  const zones = BACKDROP_ZONES.landscape
  const quay = stage.top + (QUAY_EDGE.landscape / picture.height) * stage.height
  const water = free(zones.sea)
  // The top bar lies over the sea, the ferries under it.
  const barBottom = inset.top + bar.height
  const sea = span(water.left, right(water), barBottom, quay)
  const queueZone = free(zones.queue)
  const board = free(zones.board)

  // One size of a vehicle for the whole scene: the largest the deck of the largest ferry takes, smaller when the grid or
  // the waiting row does not fit at it.
  const { cellGap: g, pad } = parts
  const widestShip = Math.min(sea.width * FERRY.widest, (sea.height / (1 - HULL.crop)) * HULL.aspect)
  const cell = Math.floor(
    Math.min(
      deckFit(widestShip, g),
      boardCell(board, parts),
      fitCells(queueZone.width, parts.places, g, pad) / QUEUE_PLACE_MIN,
      (queueZone.height - 2 * pad) / DEPTH,
    ),
  )
  const shipWidth = shipFor(cell, g)
  const ship = { width: shipWidth, height: shipWidth / HULL.aspect, visible: Math.min(shipWidth / HULL.aspect, sea.height) }
  const ferry = (centre: number): Box => ({
    left: sea.left + centre * sea.width - ship.width / 2,
    top: quay - ship.visible,
    width: ship.width,
    height: ship.visible,
  })
  // The waiting row just under the quay edge, as deep as a waiting place; the boosters on the quay below it.
  const queue = span(queueZone.left, right(queueZone), queueZone.top, queueZone.top + depthOf(cell) + 2 * pad)
  const tools = span(queueZone.left, right(queueZone), bottom(queue) + gap, height - inset.bottom)
  return {
    orientation: 'landscape',
    stage,
    fill: stage.width < width,
    topBar: { left: inset.left, right: width - right(water) },
    zones: { sea, notes: sea, queue, board, tools },
    ferries: [ferry(FERRY.centres[0]), ferry(FERRY.centres[1])],
    cell,
    cellDepth: depthOf(cell),
    deckCell: cell,
    deckPlace: deckPlaceOf(cell, ship.width, g),
    ship,
    button: roundButton(ship.width, tools, parts),
  }
}

/** A painted deck place: the vehicle width, or half the deck less the gap when two of those do not fit across it. */
const deckPlaceOf = (deckCell: number, shipWidth: number, gap: number) =>
  Math.floor(Math.min(deckCell, fitCells((HULL.deck.right - HULL.deck.left) * shipWidth, 2, gap, 0)))

export function gameLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  return orientationOf(screen.width, screen.height) === 'landscape' ? landscapeLayout(screen, parts) : portraitLayout(screen, parts)
}

/**
 * The waiting places for `places` places across the waiting row: as wide as a cell or narrower to share the row, as
 * deep as a waiting vehicle. A waiting vehicle is drawn at `size`, the cell or less when the band of the row is lower
 * (a portrait window); its sprite is narrower than its cell, so a narrower place still holds it.
 */
export function queuePlace(queue: Box, places: number, gap: number, pad: number, cell: number): { width: number; height: number; size: number } {
  const size = Math.floor(Math.min(cell, (queue.height - 2 * pad) / DEPTH))
  return { width: Math.floor(Math.min(cell, fitCells(queue.width, places, gap, pad))), height: depthOf(size), size }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
