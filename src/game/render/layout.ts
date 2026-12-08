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
 * The painted hull sprite `ferry-<n>-<colour>.webp` (about 300 × 496, docs/art/PROMPTY.md FERRY-<n>-PAINT), bow up and
 * the stern open, without a ramp: width per height, the open deck between the bridge and the stern band, narrowed to
 * the opening between the stern posts, the stern edge the ramp hangs from, and how far below it the screen draws the
 * ramp (as in the reference: 60 of 313 px of a ferry, 0.19 of its width), all in shares of the sprite height (width for
 * `left` and `right`). Measured on the delivered sheets, the same for the five hulls within 1 %.
 */
const SPRITE = { aspect: 300 / 496, deck: { top: 0.42, bottom: 0.89, left: 0.25, right: 0.75 }, stern: 0.905, ramp: 0.115, mast: 0.2 } as const
const box = 1 + SPRITE.ramp
/**
 * A ferry as drawn: the hull sprite with its ramp below, in shares of that box. Width per height; `sprite`, the share of
 * the height the sprite takes; the deck the places are painted on; `stern`, where the ramp starts; `crop`, the largest
 * share the top bar may cut at the top (only the mast and the top of the bridge).
 */
export const HULL = {
  aspect: SPRITE.aspect / box,
  sprite: 1 / box,
  deck: { top: SPRITE.deck.top / box, bottom: SPRITE.deck.bottom / box, left: SPRITE.deck.left, right: SPRITE.deck.right },
  stern: SPRITE.stern / box,
  crop: SPRITE.mast / box,
} as const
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
 * The parking and the waiting row are planes in perspective (BRIEF v1.4, "Po náčrtu 2", A1): square cells on a plane
 * tipped back by `tilt` degrees about its near edge, seen through a perspective that draws its far edge `convergence`
 * of its near edge wide. The convergence is chosen to be seen by eye, which goes before matching the tilt (BRIEF v1.4,
 * "Po náčrtu 3", 3: the outer curb 0.88–0.92 as wide at the top as at the bottom): the parking 0.895, the waiting row
 * 0.905 and the short ferry deck 0.85. The tilt is that of the reference parking (docs/design/v14/measure3-plane-l5-
 * 390x844.json: 561 px high over 907.3 px near at 0.858, 4 × 3 square cells).
 */
export const PLANE = { tilt: 16, convergence: { board: 0.895, queue: 0.905, deck: 0.85 } } as const

const tilt = (PLANE.tilt * Math.PI) / 180
/** Depth on screen per depth in the plane, over the whole plane: the tilt and the far edge pulled in. */
export const planeDepth = (convergence: number): number => Math.cos(tilt) * convergence
/** The CSS perspective distance at which a plane `height` deep has its far edge `convergence` of its near edge. */
export const planePerspective = (height: number, convergence: number): number => (height * Math.sin(tilt) * convergence) / (1 - convergence)
/**
 * How much smaller the plane is drawn in the middle of a bay `share` of its depth deep than at the near edge of the bay,
 * taken in the middle of the plane: 1 - scale(middle of the bay) / scale(near edge).
 */
export function bayMiddle(share: number, convergence: number): number {
  const distance = convergence / (1 - convergence)
  return share / 2 / (distance + 0.5)
}

/** Scale of the plane at `share` of its depth from the near edge: 1 at the near edge, `convergence` at the far one. */
export function planeScale(share: number, convergence: number): number {
  const distance = convergence / (1 - convergence)
  return distance / (distance + share)
}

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
  /** Depth of a cell on screen in the far row of the parking, the shortest side of a cell (it sets the tap reach). */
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
const boardDepth = planeDepth(PLANE.convergence.board)
const queueDepth = planeDepth(PLANE.convergence.queue)
const farScale = Math.cos(tilt) * PLANE.convergence.board ** 2
/**
 * Depth on screen of a cell `cell` deep in the far row of the parking, its shortest: the perspective shortens the plane
 * by cos(tilt) and draws it at the square of its scale, `convergence` at the far edge.
 */
export const farRowDepth = (cell: number): number => Math.round(cell * farScale)

/**
 * Plane depth of the asphalt above and below the grid: the padding, or more so that the tap reach of small cars stays on
 * the parking even at its far edge, where the plane is drawn shortest.
 */
export const asphaltMargin = (pad: number, reach: number): number => Math.max(pad, Math.ceil(reach / farScale))
const deckDepth = (shipWidth: number) => ((HULL.deck.bottom - HULL.deck.top) * shipWidth) / HULL.aspect
/** The widest vehicle whose two rows fit the deck of a ferry `shipWidth` wide. */
const deckFit = (shipWidth: number, gap: number) => fitCells(deckDepth(shipWidth), DECK_ROWS, gap, 0) / DEPTH
/** The ferry whose deck takes two rows of vehicles `cell` wide, the inverse of `deckFit`. */
const shipFor = (cell: number, gap: number) => ((DECK_ROWS * cell * DEPTH + (DECK_ROWS - 1) * gap) * HULL.aspect) / (HULL.deck.bottom - HULL.deck.top)

/**
 * Room for the near curb below the plane of the parking, in cells: game.css draws it 0.125 of a cell deep times the
 * share of its band in the curb picture (tokens.css `--curb-near-band`, 1.38 now), kept with a margin so a new picture
 * needs no change here.
 */
export const CURB_BELOW = 0.22

/**
 * The largest cell of `grid` in `board`, its rows drawn in perspective with the near curb below them (`drawnBoard`).
 * Small cells take taps around them; the parking keeps that reach around its grid, which in turn makes cells smaller.
 * The far row is the shortest on screen, so it sets the reach.
 */
function boardCell(board: Box, { grid, cellGap: g, pad, target }: LayoutParts): number {
  const deep = (reach: number) => (board.height / boardDepth - 2 * asphaltMargin(pad, reach) - (grid.rows - 1) * g) / (grid.rows + CURB_BELOW / boardDepth)
  const cellFor = (reach: number) => Math.floor(Math.min(fitCells(board.width, grid.cols, g, Math.max(pad, reach)), deep(reach)))
  let cell = cellFor(0)
  for (let reach = 0; tapReach(farRowDepth(cell), g, target) > reach; ) {
    reach = tapReach(farRowDepth(cell), g, target)
    cell = cellFor(reach)
  }
  return cell
}

/** Depth in its plane of the parking of `cell`: the rows and the asphalt margins (screen.ts sets them so). */
export const boardPlane = (cell: number, { grid, cellGap: g, pad, target }: LayoutParts): number =>
  grid.rows * cell + (grid.rows - 1) * g + 2 * asphaltMargin(pad, tapReach(farRowDepth(cell), g, target))

/** Height on screen of the parking of `cell`: its plane, and the near curb below it. */
export const drawnBoard = (cell: number, parts: LayoutParts): number => Math.ceil(boardPlane(cell, parts) * boardDepth + CURB_BELOW * cell)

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

  const band = span(left, edge, at(BANDS.board[0]), at(BANDS.board[1]))
  // The parking fills its band (BRIEF v1.4, "Po náčrtu 3", 2) and the waiting row takes from the top of it what its cars
  // need to be as large as in the far row (B1): a grid limited by the width leaves room for that, one that fills the
  // band gives it up with a smaller cell. The parking moves down by it, and the boosters move up by what is left to
  // stand right under the parking (as in v1.3); the rest of the window is below them.
  const queueBand = at(BANDS.queue[1]) - at(BANDS.queue[0])
  const growFor = (size: number) =>
    Math.max(0, Math.ceil((waitingSize(size, parts.grid.rows, boardPlane(size, parts), parts.pad) + 2 * parts.pad) * queueDepth) - queueBand)
  let cell = boardCell(band, parts)
  while (growFor(cell) > 0 && drawnBoard(cell, parts) + growFor(cell) > band.height) cell--
  const grow = growFor(cell)
  const drawn = Math.min(band.height - grow, drawnBoard(cell, parts))
  const queue = span(left, edge, at(BANDS.queue[0]), at(BANDS.queue[1]) + grow)
  const board = span(left, edge, band.top + grow, band.top + grow + drawn)
  const rise = band.height - drawn - grow
  const tools = span(left, edge, at(BANDS.tools[0]) - rise, height - inset.bottom - rise)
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
    cellDepth: farRowDepth(cell),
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
      queueZone.height / queueDepth - 2 * pad,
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
  const queue = span(queueZone.left, right(queueZone), queueZone.top, queueZone.top + Math.ceil((cell + 2 * pad) * queueDepth))
  const tools = span(queueZone.left, right(queueZone), bottom(queue) + gap, height - inset.bottom)
  return {
    orientation: 'landscape',
    stage,
    fill: stage.width < width,
    topBar: { left: inset.left, right: width - right(water) },
    zones: { sea, notes: sea, queue, board, tools },
    ferries: [ferry(FERRY.centres[0]), ferry(FERRY.centres[1])],
    cell,
    cellDepth: farRowDepth(cell),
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
 * The size of a waiting vehicle drawn as large as a car of the far row of `rows` rows in a parking `board` px deep, both
 * drawn as in the middle of their place (`bayMiddle`), which takes more of the shallow waiting row (`pad` around it).
 */
function waitingSize(cell: number, rows: number, board: number, pad: number): number {
  const farCar = cell * planeScale((rows - 1) / rows, PLANE.convergence.board) * (1 - bayMiddle(cell / board, PLANE.convergence.board))
  let size = farCar
  // The shrink of the waiting place depends on its size: a few steps settle it well under a pixel.
  for (let step = 0; step < 4; step++) size = farCar / (1 - bayMiddle(size / (size + 2 * pad), PLANE.convergence.queue))
  return size
}

/**
 * The waiting places for `places` places across the waiting row: as wide as a cell or narrower to share the row, square
 * in the plane of the row. A waiting vehicle is drawn at `size`: as large on screen as a car in the far row of the
 * parking (`rows` rows) next to it (BRIEF v1.4, "Po náčrtu 2", B1), or less when the band of the row is lower (a portrait
 * window); its sprite is narrower than its cell, so a narrower place still holds it. A car stands on the near edge of
 * its place: that of the far row lies (rows - 1) / rows deep in the parking (`board` px deep, `waitingSize`), that of
 * the waiting row at its near edge.
 */
export function queuePlace(
  queue: Box,
  places: number,
  gap: number,
  pad: number,
  cell: number,
  rows: number,
  board: number,
): { width: number; height: number; size: number } {
  const size = Math.floor(Math.min(waitingSize(cell, rows, board, pad), queue.height / queueDepth - 2 * pad))
  return { width: Math.floor(Math.min(size, fitCells(queue.width, places, gap, pad))), height: size, size }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
