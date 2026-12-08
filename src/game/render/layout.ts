// Layout of the game screen (BRIEF, "Přestavba herní obrazovky podle předlohy s předností", v1.4 with its add-ons C
// and D, "Po náčrtu 2" B2 and "Náčrt 6 schválen", and the reference docs/game/reference/pristav-uroven.png). The
// backdrop of the window's orientation covers the window (`coverBox`), and the parts are placed by the coordinates of
// that picture, so the ramps land on its quay edge (`QUAY_EDGE`).
//
// Portrait: one centred column as wide as the window and at most as wide as the reference (941 : 1672): the top bar
// and the ferries with their ramps on the quay edge in bands of the picture height, then the waiting row, the parking
// right under it and the boosters right under the parking, as far apart as in the reference (`GAPS`); a window taller
// than the reference keeps the paving under the boosters. The parking is the width of the column (less a margin) and
// the cell is its width over the columns of the grid, at most the pitch of the reference, less for a tall grid.
//
// Landscape (add-on C, B2): the free places of the landscape picture (backdrop.ts `BACKDROP_ZONES`), each part at its
// own scale: the two ferries fill the sea at the top left under the top bar, the waiting row lies on the quay under
// them, the boosters at the bottom of the quay and the parking fills the square at the right. A window wider than 16:9
// lays the scene as a 16:9 window of its height; its blurred continuation fills the sides.
//
// Everything on the ground is seen from above like the backdrop and the sprites, so cells are shortened into the depth
// (`DEPTH`), in one perspective (`parkingPlane`) shared by the parking, the waiting row and the decks. A car on the
// parking, in the waiting row and on a deck is drawn about 18 % larger than in sketch 6 (`LANE`, `DECK_CAR`). The far and
// near margins of the asphalt then grow to hold the arrows at those edges of the grid (`ARROW_ROOM`, add-on "nejplnější
// pruh"): on a portrait window into the paving under the boosters, on a landscape one up over the edge of the square;
// the cell never shrinks for them, and the near one lies before the origin of the plane, so the cars are drawn as large.

import { BACKDROP_SIZE, BACKDROP_ZONES, type Orientation, type ZoneShare } from './backdrop.ts'
import { spriteAspect } from './spriteNames.ts'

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

/**
 * Bands of the portrait column from the reference, as `[top, bottom]` shares of the picture height: the top bar and the
 * ferries; the waiting row starts at its band, the parking and the boosters follow it (`GAPS`).
 */
export const BANDS = {
  header: [0, 0.09],
  sea: [0.09, 0.4],
  queue: [0.41, 0.5],
} as const

/**
 * Gaps of the reference down the column, in shares of its height: from the waiting places to the asphalt of the
 * parking (y 833 to 871 of 1672 px) and from the asphalt to the round boosters (1467 to 1506 px).
 */
export const GAPS = { queue: 38 / 1672, tools: 39.5 / 1672 } as const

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
 * Each ferry is `width` of the column wide, its middle at `column` across it, as in the reference (313 of 941 px, the
 * middles at x 313.5 and 690). A column narrower than the reference (a phone) widens the ferries up to `widest` so they
 * still reach up the ferry band. The sea of the landscape picture takes ferries up to `widest` of its width, their
 * middles at `centres` across it.
 */
export const FERRY = { width: 313 / 941, widest: 0.4, column: [313.5 / 941, 690 / 941], centres: [0.28, 0.72] } as const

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
/** Rows of places on a deck: a ferry takes at most 4 in rows of two, and a vehicle of 2 lies along both rows. */
export const DECK_ROWS = 2

/**
 * The whole scene is seen from above at about 62° like the backdrop and the sprites (BRIEF v1.4, "jeden pohled"): a row
 * of the parking is drawn this much as deep on screen as it is wide there, and so are a waiting place and a place on a
 * deck. Measured on the parking of the reference (docs/art/PROMPTY.md, "Herní plocha v1.4"): rows 187 px, columns
 * 211.5 px at the middle of the parking, 187 / 211.5 = 0.884 = sin 62°.
 */
export const DEPTH = 0.88

/**
 * The parking, the waiting row and the decks are planes in perspective (BRIEF v1.4, "Po náčrtu 2", A1), tipped back by
 * `tilt` degrees about their near edge. The parking is seen as in the reference (BRIEF v1.4, "Po náčrtu 5"): the middle
 * of its far row is drawn `backRow` as wide as the middle of its near row, 10 % smaller, about as the outer lines of
 * the reference are there (789 against 887 px at y 963 and 1370, 11 %; its outer lines are 0.858 as wide at the top
 * as at the bottom, which 11 % between the middles of the rows makes 0.84 here), so the parking is almost a
 * rectangle; and every row is as deep on screen as `DEPTH` of its width there, as the rows of the reference are, so a
 * car standing upright, which shrinks with the width, fills its lane alike in every row (`parkingPlane`). A grid of
 * fewer than `shallowest` rows narrows per row as one of that many, so a parking of two rows is not drawn as a steep
 * wedge. The waiting row and the decks are seen through the same perspective (BRIEF v1.4, "Po náčrtu 4", 4 and 5):
 * narrower by the same share per pixel up the screen. A ramp is Petr's picture RAMP-3D, drawn in its own view.
 */
export const PLANE = { tilt: 16, backRow: 0.9, shallowest: 3 } as const

const tilt = (PLANE.tilt * Math.PI) / 180
const cosTilt = Math.cos(tilt)
const sinTilt = Math.sin(tilt)
/** The CSS perspective distance at which a plane `height` deep has its far edge `convergence` of its near edge. */
export const planePerspective = (height: number, convergence: number): number => (height * sinTilt * convergence) / (1 - convergence)
/** The far edge of a plane `height` deep against its near edge under the perspective distance `perspective`. */
export const planeConvergence = (perspective: number, height: number): number => perspective / (perspective + height * sinTilt)
/** Depth in its plane of a plane drawn `drawn` px high, tipped by `PLANE.tilt` under the perspective `perspective`. */
export const planeFor = (drawn: number, perspective: number): number => (drawn * perspective) / (cosTilt * perspective - drawn * sinTilt)
/** Depth on screen per depth in the plane, over the whole plane: the tilt and the far edge pulled in. */
export const planeDepth = (convergence: number): number => cosTilt * convergence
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
  /** Padding of the parking around its grid, and of the waiting row around its places. */
  pad: number
  queuePad: number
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
  /** The parking drawn in perspective at `cell`. */
  plane: ParkingPlane
  /** Depth of a cell on screen in the far row of the parking, the shortest side of a cell (it sets the tap reach). */
  cellDepth: number
  /** Width of a car on a deck as drawn in the plane of the deck (`DECK_CAR`). */
  deckCar: number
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

/**
 * The pitch of the columns of the reference parking per width of the picture: 907 px between its outer lines at the
 * near row over 4 columns, of 941 px.
 */
export const REFERENCE_PITCH = 907 / 4 / 941

/**
 * The asphalt of the reference narrows less than its lines: `top` as wide at its far edge as at its near edge (827 and
 * 919 px), wider beside the grid far away. It fades into the paving over `fade` of a cell, at least `fadeMin` px.
 */
export const ASPHALT = { top: 827 / 919, fade: 0.12, fadeMin: 8 } as const

/**
 * How far the asphalt of `plane` reaches beyond its sides at its far edge, in px of the plane, for it to be `ASPHALT.top`
 * as wide on screen there as at its near edge (both drawn against the origin of the plane, `lift` above its near edge).
 */
export const asphaltSpread = (plane: ParkingPlane): number => {
  const far = planeConvergence(plane.perspective, plane.depth - plane.lift)
  return Math.max(0, (plane.width * ((ASPHALT.top * plane.nearScale) / far) - plane.width) / 2)
}

const fitCells = (length: number, count: number, gap: number, pad: number) => (length - 2 * pad - (count - 1) * gap) / count

/**
 * The parking of `cell` drawn in perspective (`PLANE`): the depth in its plane of each row (far first) and of the
 * asphalt around the grid, the perspective distance, and what it gives on screen. The plane is drawn at its own size at
 * the origin of its transform, `pad` before its grid, and smaller by `slope` per pixel up the screen from there; a row
 * of `DEPTH` of its width there is deeper in the plane the farther it lies, which the rows of the grid take (screen.ts
 * sets them so). A deeper near margin lies before the origin (`lift`), so it never draws the grid smaller.
 */
export interface ParkingPlane {
  /** CSS perspective distance of the plane tipped by `PLANE.tilt`. */
  perspective: number
  /** How much smaller the plane is drawn per pixel up the screen from its origin. */
  slope: number
  /** Depth of the plane before its origin: its near margin beyond the padding (screen.ts `--plane-origin`). */
  lift: number
  /** How far above the bottom of its box the near edge of the plane is drawn on screen, and how much larger than its
   * own size (`width` is that much wider on screen there). */
  raised: number
  nearScale: number
  /** Depth in the plane of each row, the far one first. */
  rows: number[]
  /** Asphalt around the grid in the plane: beyond the far row, before the near one, at the sides. */
  margin: { far: number; near: number; side: number }
  /** Depth of the whole plane, its height on screen, and its width (on screen at the origin). */
  depth: number
  height: number
  width: number
  /** Depth on screen of the far row, the shallowest of the grid (it sets the tap reach). */
  farRow: number
  /** Scale of the middle of each row against the origin, the far one first. */
  rowScale: number[]
}

/** Height on screen above the origin of a point `depth` deep in a plane drawn smaller by `slope` per pixel up. */
const screenAt = (slope: number, depth: number) => (depth * cosTilt) / (1 + slope * depth * cosTilt)
/** The inverse of `screenAt`: under a perspective the scale falls linearly up the screen, 1 - slope * y at height y. */
const depthAt = (slope: number, y: number) => y / (cosTilt * (1 - slope * y))

/**
 * The white arrow painted in front of a car at the far or near edge of the grid takes the margin of the asphalt beyond
 * it (game.css `.car-chevron`): the whole arrow is 0.39 of a cell long, its head 25 of its 68 px, and it takes 0.9 of
 * its room. A margin of `ARROW_ROOM` of a cell holds that head whole, so the fullest lane of the campaign keeps the
 * arrows out of its ends (BRIEF v1.4, "Doplněk k WP21f: nejplnější pruh").
 */
export const ARROW_ROOM = (0.39 * 25) / 68 / 0.9

/**
 * The asphalt is the grid and its margins (BRIEF v1.4, "Po náčrtu 5", 2); with `room`, it is as wide as the room at its
 * near edge, nearly the whole window as in the reference. Its far and near margins are `edge` deep, at least the
 * padding (`parts.pad`, as sketch 6 drew them); `ARROW_ROOM` of a cell holds the arrows at those edges.
 */
export function parkingPlane(cell: number, parts: LayoutParts, room?: { width: number }, edge = parts.pad): ParkingPlane {
  const { grid, cellGap: g, pad, target } = parts
  // Each row with its gap is a pitch drawn `DEPTH` of its width deep; the middles of two pitches are `ratio` apart.
  const ratio = PLANE.backRow ** (1 / (Math.max(grid.rows, PLANE.shallowest) - 1))
  const half = (1 - ratio) / (1 + ratio)
  const pitch = cell + g
  const slope = (2 * half) / (DEPTH * pitch)
  const [screen, plane] = [(depth: number) => screenAt(slope, depth), (y: number) => depthAt(slope, y)]
  const rows: number[] = []
  const rowScale: number[] = []
  let depth = pad
  for (let row = 0; row < grid.rows; row++) {
    const scale = 1 - slope * screen(depth)
    const end = plane(screen(depth) + (DEPTH * pitch * scale) / (1 + half))
    rows.unshift(end - depth - g)
    rowScale.unshift(scale / (1 + half))
    depth = end
  }
  const top = depth - g
  const farRow = screen(top) - screen(top - rows[0])
  // Small cars of the far row take taps around them; the asphalt beyond and beside the grid holds that reach.
  const reach = tapReach(farRow, g, target)
  const far = Math.max(edge, plane(screen(top) + reach) - top)
  const gridWidth = grid.cols * cell + (grid.cols - 1) * g
  const lift = edge - pad
  const perspective = Math.tan(tilt) / slope
  const nearScale = planeConvergence(perspective, -lift)
  const side = Math.max(pad, reach, room ? (room.width / nearScale - gridWidth) / 2 : 0)
  return {
    perspective,
    slope,
    lift,
    raised: lift + screen(-lift),
    nearScale,
    rows,
    margin: { far, near: edge, side },
    depth: lift + top + far,
    height: screen(top + far) - screen(-lift),
    width: gridWidth + 2 * side,
    farRow,
    rowScale,
  }
}

/**
 * Lanes and vehicles of the parking as in the reference (BRIEF v1.4, "Oprava k bodu 2 náčrtu 4" and "Po náčrtu 5", 3),
 * measured on it against the pitch of its columns (907 px between its outer lines over 4 columns, 227 px at the near
 * row, 202 px at the far one): a car across the rows is `across` of its pitch long (185–197 of 227 px in the near row,
 * 173 of 202 in the far one, so cars nose to tail are 31–36 px apart as there), a car along them `along` of the pitch
 * wide (100 of 227, 91 of 202, at the upper end as the plane draws the far rows a little smaller against the window
 * than the reference does); and the lines of a lane lie so the vehicle takes `fill` of it across (a car across the rows
 * 119 of 149 px, one along them 100 of 125). A lane is at most its pitch wide, a vehicle along the rows at most `long`
 * of its pitch long: a short tall picture (a van across the rows) is then shorter.
 *
 * Sketch 6 drew the vehicles so; the finished screen draws them `grow` larger (BRIEF v1.4, "Náčrt 6 schválen", 1: the
 * beetles fill their lanes as fully as the saloons of the reference, mainly in width and height), but never closer nose
 * to tail than in the reference, `apart` of their pitch (31 of 227 px). A car across the rows, already that close in
 * sketch 6, keeps its length and grows in height; a car along the rows grows in width, and in length as far as that gap
 * lets it.
 */
export const LANE = { across: 0.85, along: 0.46, fill: 0.8, long: 0.92, grow: 1.18, apart: 31 / 227 } as const

export type Way = 'across' | 'along'

/** The area across a lane on the parking, in px of the plane from the near edge of the cells of its vehicle. */
export interface LaneSpan {
  /** Its near edge above the near edge of the cells, and its depth. */
  bottom: number
  depth: number
  /** Its width, centred on the cells. */
  width: number
}

/** A vehicle standing upright in its lane on the parking, in px of the plane from the near edge of its cells. */
export interface Standing {
  /** Its picture before the perspective. */
  picture: { width: number; height: number }
  /** Depth of the foot of the picture above the near edge of its cells. */
  base: number
  /** How much smaller the picture is drawn than at its foot: as in the middle of its cells. */
  shrink: number
  /** What the picture covers of the plane as drawn, for its shadow. */
  footprint: LaneSpan
  /** Its lane: across the rows as deep as makes the picture `LANE.fill` of it, along them as wide; as long as its
   * cells. */
  lane: LaneSpan
}

/**
 * A vehicle of the parking `plane` in the rows `far` to `near` (indices, the far row 0) and `columns` columns, lying
 * `way`, its picture `aspect` wide per high. It stands with its picture in the middle of its cells as drawn, in its
 * lane.
 */
export function standing(plane: ParkingPlane, cell: number, gap: number, [far, near]: [number, number], columns: number, way: Way, aspect: number): Standing {
  const { fill } = LANE
  const [screen, depthOf] = [(depth: number) => screenAt(plane.slope, depth), (y: number) => depthAt(plane.slope, y)]
  const bottom = plane.margin.near - plane.lift + plane.rows.slice(near + 1).reduce((sum, row) => sum + row + gap, 0)
  const depth = plane.rows.slice(far, near + 1).reduce((sum, row) => sum + row, 0) + (near - far) * gap
  // The pitch of its cells as drawn: from the middle of the gap before them to the middle of the gap behind them.
  const [pitchNear, pitchFar] = [screen(bottom - gap / 2), screen(bottom + depth + gap / 2)]
  const middle = (pitchNear + pitchFar) / 2
  const scale = 1 - plane.slope * middle
  const across = (columns * (cell + gap)) * scale
  const deep = pitchFar - pitchNear
  // Drawn size of the picture: as in sketch 6 (as long or as wide as in the reference, its lane at most its pitch, a
  // vehicle along the rows at most `long` of its pitch), then `grow` larger as far as `room` allows, never smaller.
  const grown = (size: number, room: number) => Math.max(size, Math.min(LANE.grow * size, room))
  // Nose to tail it keeps the gap of the reference to the next vehicle: `apart` of a pitch, a row drawn `DEPTH` of it.
  const apart = LANE.apart * (cell + gap) * scale
  const drawn =
    way === 'across'
      ? (() => {
          const length = Math.min(LANE.across * across, fill * deep * aspect)
          return { width: length, height: grown(length / aspect, LANE.long * deep) }
        })()
      : (() => {
          // A van across two rows fills them as long as it takes, as wide as its picture makes it.
          const width = near > far ? LANE.long * deep * aspect : Math.min(LANE.along * across, LANE.long * deep * aspect)
          return { width: LANE.grow * width, height: grown(width / aspect, deep - DEPTH * apart) }
        })()
  const picture = { width: drawn.width / scale, height: drawn.height / scale }
  const foot = middle - drawn.height / 2
  const span = (height: number, width: number): LaneSpan => {
    const [spanNear, spanFar] = [depthOf(middle - height / 2), depthOf(middle + height / 2)]
    return { bottom: spanNear - bottom, depth: spanFar - spanNear, width }
  }
  return {
    picture,
    base: depthOf(foot) - bottom,
    shrink: 1 - scale / (1 - plane.slope * foot),
    footprint: span(drawn.height, picture.width),
    lane:
      way === 'across'
        ? span(Math.min(drawn.height / fill, deep), columns * (cell + gap))
        : { bottom: -gap / 2, depth: depth + gap, width: Math.min(picture.width / fill, columns * (cell + gap)) },
  }
}

/**
 * How much wider for its length a car along the rows of the parking `plane` is drawn than its picture (`LANE`): a
 * waiting car and a car on a deck are drawn as wide for their length.
 */
export function carFat(plane: ParkingPlane, cell: number, gap: number): number {
  const aspect = spriteAspect('car', 'N')
  const { picture } = standing(plane, cell, gap, [0, 0], 1, 'along', aspect)
  return picture.width / picture.height / aspect
}

/** The largest cell of `grid` whose parking (`parkingPlane`) fits `board` on screen. */
function boardCell(board: Box, parts: LayoutParts): number {
  const fits = (cell: number) => {
    const plane = parkingPlane(cell, parts)
    return plane.width <= board.width && plane.height <= board.height
  }
  let cell = Math.max(1, Math.floor(fitCells(board.width, parts.grid.cols, parts.cellGap, parts.pad)))
  while (cell > 1 && !fits(cell)) cell--
  return cell
}

/**
 * The deepest far and near margin up to `ARROW_ROOM` of a cell, never less than the padding, whose parking of `cell`
 * is still at most `width` wide on screen and `fits` in height: the grid keeps the cell its parking with the padding
 * takes, the arrows then take the room left around it (BRIEF v1.4, "Doplněk k WP21f: nejplnější pruh": the parking
 * grows, the cars never shrink). A deeper near margin draws the near edge of the asphalt a little wider.
 */
function arrowEdge(cell: number, parts: LayoutParts, width: number, fits: (plane: ParkingPlane) => boolean): number {
  const takes = (plane: ParkingPlane) => plane.width * plane.nearScale <= width && fits(plane)
  let edge = Math.max(parts.pad, ARROW_ROOM * cell)
  while (edge > parts.pad && !takes(parkingPlane(cell, parts, undefined, edge))) edge = Math.max(parts.pad, edge - 0.5)
  return edge
}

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

  // The waiting row under the quay edge, as deep as its cars need to be as large as along the far row of the parking
  // (B1); the parking right under it and the boosters right under the parking, as far apart as in the reference
  // (`GAPS`). The parking is the largest the rest of the window takes, at most at the pitch of the reference (a car is
  // never larger against the column than there); the window left under the boosters is paving (BRIEF v1.4, "Náčrt 6
  // schválen", 2).
  const button = Math.max(parts.target, ship.width * ROUND_BUTTON)
  const queueTop = at(BANDS.queue[0])
  const limit = height - inset.bottom - button - GAPS.tools * height
  // The asphalt reaches half the margin further than the other parts: nearly the whole column, as in the reference.
  const [boardLeft, boardRight] = [Math.max(column.left + gap / 2, inset.left - gap / 2), Math.min(column.left + columnWidth - gap / 2, width - inset.right + gap / 2)]
  let cell = Math.min(boardCell(span(boardLeft, boardRight, queueTop, limit), parts), Math.floor(REFERENCE_PITCH * columnWidth - parts.cellGap))
  let plane = parkingPlane(cell, parts)
  // The gap of the reference lies between the painted places and the asphalt, inside the padding of the row.
  const boardTop = (plane: ParkingPlane, size: number) => queueTop + queueDepthOf(plane, size, parts) - parts.queuePad + GAPS.queue * height
  while (cell > 1 && Math.ceil(plane.height) > limit - boardTop(plane, cell)) plane = parkingPlane(--cell, parts)
  // The margins for the arrows take the paving under the boosters.
  const margin = arrowEdge(cell, parts, boardRight - boardLeft, (deeper) => Math.ceil(deeper.height) <= limit - boardTop(deeper, cell))
  plane = parkingPlane(cell, parts, undefined, margin)
  const queue = span(left, edge, queueTop, queueTop + queueDepthOf(plane, cell, parts))
  const board = span(boardLeft, boardRight, boardTop(plane, cell), boardTop(plane, cell) + Math.ceil(plane.height))
  plane = parkingPlane(cell, parts, board, margin)
  const tools = span(left, edge, bottom(board) + GAPS.tools * height - parts.badge, height - inset.bottom)
  return {
    orientation: 'portrait',
    stage,
    fill: false,
    topBar: { left, right: width - edge },
    // The tip and the tide lie over the top of the ferry band, under the top bar.
    zones: { sea, notes: span(left, edge, notesTop, quay), queue, board, tools },
    ferries: [ferry(FERRY.column[0]), ferry(FERRY.column[1])],
    cell,
    plane,
    cellDepth: plane.farRow,
    deckCar: deckCarOf(ship.width, parts.cellGap),
    ship,
    button,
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
  // The top bar lies over the sea, the ferries whole under it.
  const sea = span(water.left, right(water), inset.top + bar.height, quay)
  // Each part takes its own place at its own scale (BRIEF v1.4, "Po náčrtu 2", B2): the ferries fill the sea, as tall as
  // it is under the top bar and at most `widest` of its width each; the parking fills the square.
  const shipHeight = Math.min(sea.height, (sea.width * FERRY.widest) / HULL.aspect)
  const ship = { width: shipHeight * HULL.aspect, height: shipHeight, visible: shipHeight }
  const ferry = (centre: number): Box => ({
    left: sea.left + centre * sea.width - ship.width / 2,
    top: quay - ship.visible,
    width: ship.width,
    height: ship.visible,
  })
  // The margins for the arrows reach up over the edge of the square, at most to the top of the window.
  const square = free(zones.board)
  const cell = boardCell(square, parts)
  const margin = arrowEdge(cell, parts, square.width, (deeper) => Math.ceil(deeper.height) <= bottom(square) - inset.top)
  const plane = parkingPlane(cell, parts, square, margin)
  const board = span(square.left, right(square), Math.min(square.top, bottom(square) - Math.ceil(plane.height)), bottom(square))
  // The waiting row right under the quay edge with its cars as large as along the far row of the parking (B1), or as
  // its place on the quay takes; the boosters at the bottom of the quay.
  const quayside = free(zones.queue)
  const top = quay + gap
  const queue = span(quayside.left, right(quayside), top, Math.min(top + queueDepthOf(plane, cell, parts), bottom(quayside)))
  const button = Math.max(parts.target, ship.width * ROUND_BUTTON)
  const tools = span(quayside.left, right(quayside), Math.max(bottom(queue) + gap, height - inset.bottom - button - parts.badge), height - inset.bottom)
  return {
    orientation: 'landscape',
    stage,
    fill: stage.width < width,
    topBar: { left: inset.left, right: width - right(water) },
    zones: { sea, notes: sea, queue, board, tools },
    ferries: [ferry(FERRY.centres[0]), ferry(FERRY.centres[1])],
    cell,
    plane,
    cellDepth: plane.farRow,
    deckCar: deckCarOf(ship.width, parts.cellGap),
    ship,
    button: Math.min(button, tools.height - parts.badge),
  }
}

/**
 * A boarded car is 63.5 of the 313 px of its ferry wide in the reference, and sketch 6 drew it so; the finished screen
 * draws it 15–20 % larger on screen (BRIEF v1.4, "Náčrt 6 schválen", upraveného znění 1): 21 % in the plane of the
 * deck, which its tilt draws a little smaller. At most as wide as its place, half the deck less the gap between the
 * places (render/deck.ts), shares of the ferry width.
 */
export const DECK_CAR = (63.5 / 313) * 1.21

/**
 * The places of a deck lie this share of the gap of the parking apart, so a car fills more of a narrow deck of a phone
 * (game.css `--deck-gap`).
 */
export const DECK_GAP = 0.5

/** Width of a car on the deck of a ferry `shipWidth` wide. */
const deckCarOf = (shipWidth: number, gap: number) => Math.min(DECK_CAR * shipWidth, fitCells((HULL.deck.right - HULL.deck.left) * shipWidth, 2, gap * DECK_GAP, 0))

export function gameLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  return orientationOf(screen.width, screen.height) === 'landscape' ? landscapeLayout(screen, parts) : portraitLayout(screen, parts)
}

/** Height on screen of the waiting row `depth` deep in its plane, under the perspective distance of the parking. */
const queueHeight = (depth: number, plane: ParkingPlane) => depth * planeDepth(planeConvergence(plane.perspective, depth))
/** Height on screen of a waiting row whose cars are as large as along the far row of the parking `plane` of `cell`. */
const queueDepthOf = (plane: ParkingPlane, cell: number, parts: LayoutParts) =>
  Math.ceil(queueHeight(waitingSize(cell, parts.cellGap, plane, parts.queuePad) + 2 * parts.queuePad, plane))

/**
 * A waiting place of the reference is 120 px deep and its car, facing the ferries, 118 px long: the car is `fill` of the
 * depth of its place (screen.ts sets it as `--car-along`).
 */
export const QUEUE = { fill: 0.9 } as const

/**
 * The size of a waiting place whose car, facing the ferries, is drawn as large as a car along the rows of the far row
 * of the parking `plane` (BRIEF v1.4, "Po náčrtu 2", B1), both drawn as in the middle of their place (`bayMiddle` for
 * the waiting row, `pad` around it).
 */
function waitingSize(cell: number, gap: number, plane: ParkingPlane, pad: number): number {
  const farCar = (standing(plane, cell, gap, [0, 0], 1, 'along', spriteAspect('car', 'N')).picture.height * plane.rowScale[0]) / QUEUE.fill
  let size = farCar
  // The shrink of the waiting place depends on its size: a few steps settle it well under a pixel.
  for (let step = 0; step < 4; step++) {
    const depth = size + 2 * pad
    size = farCar / (1 - bayMiddle(size / depth, planeConvergence(plane.perspective, depth)))
  }
  return size
}

/**
 * The waiting places for `places` places across the waiting row: as wide as a cell or narrower to share the row, square
 * in the plane of the row. A waiting vehicle is drawn at `size`: as large on screen as a car in the far row of the
 * parking `plane` next to it (BRIEF v1.4, "Po náčrtu 2", B1), or less when the band of the row is lower (a portrait
 * window); its sprite is narrower than its cell, so a narrower place still holds it.
 */
export function queuePlace(
  queue: Box,
  places: number,
  gap: number,
  pad: number,
  cell: number,
  plane: ParkingPlane,
): { width: number; height: number; size: number } {
  const deepest = planeFor(queue.height, plane.perspective)
  const size = Math.floor(Math.min(waitingSize(cell, gap, plane, pad), deepest - 2 * pad))
  return { width: Math.floor(Math.min(size, fitCells(queue.width, places, gap, pad))), height: size, size }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
