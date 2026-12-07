// Layout of the game screen (BRIEF, "Přestavba herní obrazovky podle předlohy s předností", v1.4, and the reference
// docs/game/reference/pristav-uroven.png). One centred column as tall as the window and at most as wide as the
// reference (941 : 1672), cut into bands by shares of its height: the top bar, the ferries with their ramps on the quay
// edge, the waiting row, the parking and the boosters. The portrait backdrop stands behind it at the window height, its
// quay edge on the bottom of the ferry band, and shows around a narrower column.
//
// The cell follows the grid of the level: the parking is always the width of the column (less a margin) and the cell
// is its width over the columns of the grid, limited by the band height for a tall grid. A window too low for the
// boosters in their band puts them right of the column, and the top bar across the window when it does not fit its band.

import { BACKDROP_SIZE } from './backdrop.ts'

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

/** Bands of the column from the reference, as `[top, bottom]` shares of its height. */
export const BANDS = {
  header: [0, 0.09],
  sea: [0.09, 0.4],
  queue: [0.41, 0.5],
  board: [0.52, 0.87],
  tools: [0.88, 1],
} as const

/** Width per height of the column (the reference picture, 941 × 1672). */
export const COLUMN_ASPECT = 941 / 1672

/**
 * Each ferry is about `width` of the column wide, its middle at `centres` across the column. A column narrower than the
 * reference (a phone) widens the ferries up to `widest` so they still reach up the ferry band.
 */
export const FERRY = { width: 0.35, widest: 0.4, centres: [0.28, 0.72] } as const

/**
 * The ferry sprite `ferry-<n>.webp` (317 × 512): width per height, its open deck in fractions of the sprite and the
 * largest share of its height the sea band may cut at the top (only the mast and the top of the bridge).
 */
export const HULL = { aspect: 317 / 512, deck: { top: 0.43, bottom: 0.75, left: 0.23, right: 0.77 }, crop: 0.2 } as const
/** Places on the deck one behind the other; the ferry capacity (at most 4) fills columns of this many. */
export const DECK_ROWS = 2

export interface LayoutScreen {
  width: number
  height: number
  /** Space the parts keep from the screen edges: safe areas and a margin. */
  inset: { top: number; right: number; bottom: number; left: number }
  /** The top bar: its height with the gap below, and the width of its left part (title) and right part (coins, pause). */
  topBar: { height: number; left: number; right: number }
  /** Gap between the column and parts beside it. */
  gap: number
}

export interface LayoutParts {
  /** The grid of the level: it sets the cell. */
  grid: GridSize
  /** Gap between cells, also between deck places and waiting places. */
  cellGap: number
  /** Padding of the parking and of the waiting row around their places. */
  pad: number
  /** The smallest box the boosters fit in (the round buttons at the target size with their count badges). */
  tools: { width: number; height: number }
  /** Smallest tap target; the parking keeps room around its grid for the tap areas of small cars (`tapReach`). */
  target: number
}

export interface GameLayout {
  /** The backdrop picture at the window height, in the middle of the window. */
  stage: Box
  /** The column at the window height: the bands are shares of its height. */
  column: Box
  /** Left and right offsets of the top bar: over the column, or the whole window when it lies beside. */
  topBar: { left: number; right: number }
  zones: { sea: Box; notes: Box; queue: Box; board: Box; tools: Box }
  /** The part of each ferry in view (left, right), its bottom on the quay edge. */
  ferries: [Box, Box]
  /** The boosters stand right of the column because their band is too low for them. */
  toolsBeside: boolean
  /** Size of one square cell of the parking in CSS px. */
  cell: number
  /** Size of a place on a deck: the cell, smaller when the deck of the ferry is too small for it. */
  deckCell: number
  /** The whole ferry sprite and the part of it in view: at most `HULL.crop` of it is cut at the top. */
  ship: { width: number; height: number; visible: number }
}

const span = (left: number, right: number, top: number, bottom: number): Box => ({
  left,
  top,
  width: Math.max(0, right - left),
  height: Math.max(0, bottom - top),
})

const fitCells = (length: number, count: number, gap: number, pad: number) => (length - 2 * pad - (count - 1) * gap) / count

export function gameLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  const { inset, gap, topBar: bar, height } = screen
  const picture = BACKDROP_SIZE.portrait
  const stageWidth = (height * picture.width) / picture.height
  const stage = { left: (screen.width - stageWidth) / 2, top: 0, width: stageWidth, height }
  const columnWidth = Math.min(screen.width, height * COLUMN_ASPECT)
  const column = { left: (screen.width - columnWidth) / 2, top: 0, width: columnWidth, height }
  const columnRight = column.left + columnWidth
  // The parts keep a margin from the column edges and from the window edges (with the safe areas).
  const left = Math.max(column.left + gap, inset.left)
  const right = Math.min(columnRight - gap, screen.width - inset.right)
  const at = (share: number) => share * height
  const bottomEdge = height - inset.bottom

  // A window too low for the boosters in their band has them right of the column, and then the top bar across the
  // window too when its band is too low for it and its parts fit beside the column.
  const barBottom = inset.top + bar.height
  const beside = span(columnRight + gap, screen.width - inset.right, barBottom, bottomEdge)
  const toolsBeside =
    bottomEdge - at(BANDS.tools[0]) < parts.tools.height && beside.width >= parts.tools.width && beside.height >= parts.tools.height
  const barBeside =
    toolsBeside && barBottom > at(BANDS.header[1]) && column.left >= inset.left + bar.left + gap && column.left >= inset.right + bar.right + gap
  const topBar = barBeside ? { left: inset.left, right: inset.right } : { left, right: screen.width - right }

  const sea = span(column.left, columnRight, at(BANDS.sea[0]), at(BANDS.sea[1]))
  const quay = sea.top + sea.height
  // A top bar taller than its band (a small window) takes the top of the ferry band: the ferries stay under it.
  const notesTop = barBeside ? sea.top : Math.max(sea.top, barBottom)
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
  // The tip and the tide lie over the top of the ferry band, under the top bar.
  const notes = span(left, right, notesTop, quay)

  const queue = span(left, right, at(BANDS.queue[0]), at(BANDS.queue[1]))
  const board = span(left, right, at(BANDS.board[0]), at(BANDS.board[1]))
  const tools = toolsBeside ? beside : span(left, right, at(BANDS.tools[0]), bottomEdge)

  const { cellGap: g, pad, grid } = parts
  const cellFor = (boardPad: number) =>
    Math.floor(Math.min(fitCells(board.width, grid.cols, g, boardPad), fitCells(board.height, grid.rows, g, boardPad)))
  // Small cells take taps around them; the parking keeps that reach around its grid, which in turn makes cells smaller.
  let cell = cellFor(pad)
  for (let boardPad = pad; tapReach(cell, g, parts.target) > boardPad; ) {
    boardPad = tapReach(cell, g, parts.target)
    cell = cellFor(boardPad)
  }
  const deck = HULL.deck
  const deckCell = Math.floor(
    Math.min(cell, fitCells((deck.bottom - deck.top) * ship.height, DECK_ROWS, g, 0), fitCells((deck.right - deck.left) * ship.width, 2, g, 0)),
  )

  return {
    stage,
    column,
    topBar,
    zones: { sea, notes, queue, board, tools },
    ferries: [ferry(FERRY.centres[0]), ferry(FERRY.centres[1])],
    toolsBeside,
    cell,
    deckCell,
    ship,
  }
}

/**
 * A waiting place for `places` places across the waiting row: the places share its width, as tall as a cell or less
 * when the band is lower. A waiting vehicle is drawn at `size`, the cell or the place when the place is smaller (the
 * band of the waiting row decides then).
 */
export function queuePlace(queue: Box, places: number, gap: number, pad: number, cell: number): { width: number; height: number; size: number } {
  const width = Math.floor(fitCells(queue.width, places, gap, pad))
  const height = Math.floor(Math.min(cell, queue.height - 2 * pad))
  return { width, height, size: Math.min(width, height) }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
