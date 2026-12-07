// Layout of the game screen (BRIEF, "Jeden sloupec a pevné měřítko s předností", 7 Dec 2026). One layout for every
// window: the portrait backdrop at the full window height, centred, a blurred continuation at the sides of a wider
// window and only the sides cut on a narrower one. The game is one column on the free places of that picture: the
// ferries on its sea, the waiting row on the quay, the parking below and the boosters at the bottom. The column is as
// wide as the visible picture, so the window height limits its width.
//
// Fixed scale: one cell size for the whole campaign, from the largest grid width and height of all levels, the ferry
// sprite whose deck holds two rows of cells, and the waiting row at its longest. A smaller grid is centred in the
// parking and never stretched. A window too low for the boosters under the parking puts them beside the column, and the
// top bar too when it does not fit the band above the sea.

import { BACKDROP_SIZE, BACKDROP_ZONES, type ZoneName } from './backdrop.ts'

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

/** The largest width and the largest height of the given grids `[width, height]`, which need not be one grid. */
export function largestGrid(grids: Iterable<readonly [number, number]>): GridSize {
  let cols = 0
  let rows = 0
  for (const [width, height] of grids) {
    cols = Math.max(cols, width)
    rows = Math.max(rows, height)
  }
  return { cols, rows }
}

/**
 * The ferry sprite `ferry-<n>.webp` (317 × 512): width per height and its open deck in fractions of the sprite. The deck
 * holds two rows of cells, so its height sets the ferry size for a cell size.
 */
export const HULL = { aspect: 317 / 512, deck: { top: 0.43, bottom: 0.75, left: 0.23, right: 0.77 } } as const
/** Places on the deck one behind the other; the ferry capacity (at most 4) fills columns of this many. */
export const DECK_ROWS = 2

export const shipHeightFor = (cell: number, gap: number): number => (DECK_ROWS * cell + (DECK_ROWS - 1) * gap) / (HULL.deck.bottom - HULL.deck.top)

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
  /** The largest grid of the campaign (`largestGrid`). */
  grid: GridSize
  /** Gap between cells, also between deck places and waiting places. */
  cellGap: number
  /** Padding of the parking around its cells and of the waiting row around its places. */
  pad: number
  /** The most waiting places an attempt can have (the start plus every +1 space). */
  queuePlaces: number
  /** Height the boosters need in a box of this width (they wrap into two rows when it is narrow). */
  tools(width: number): number
}

export interface GameLayout {
  /** The backdrop picture; its height is the window height. */
  stage: Box
  /** Left and right offsets of the top bar: over the visible picture, or the whole window when it lies beside. */
  topBar: { left: number; right: number }
  zones: Record<ZoneName, Box>
  /** The boosters stand right of the column because the band under the parking is too low for them. */
  toolsBeside: boolean
  /** Size of one square cell in CSS px; vehicles on the deck and in the waiting row have the same. */
  cell: number
  ship: { width: number; height: number }
}

const span = (left: number, right: number, top: number, bottom: number): Box => ({
  left,
  top,
  width: Math.max(0, right - left),
  height: Math.max(0, bottom - top),
})

const fitCells = (length: number, count: number, gap: number, pad: number) => (length - 2 * pad - (count - 1) * gap) / count

export function gameLayout(screen: LayoutScreen, parts: LayoutParts): GameLayout {
  const { inset, gap, topBar: bar } = screen
  const size = BACKDROP_SIZE.portrait
  const height = screen.height
  const width = (height * size.width) / size.height
  const stage = { left: (screen.width - width) / 2, top: 0, width, height }
  const shares = BACKDROP_ZONES.portrait
  const columnRight = Math.min(stage.left + shares.sea.x1 * width, screen.width - inset.right)

  const zone = (name: ZoneName, top: number): Box => {
    const share = shares[name]
    return span(
      Math.max(stage.left + share.x0 * width, inset.left),
      Math.min(stage.left + share.x1 * width, screen.width - inset.right),
      Math.max(share.y0 * height, top),
      Math.min(share.y1 * height, height - inset.bottom),
    )
  }

  // A window too low for the boosters under the parking has them right of the column, and then the top bar too when it
  // is taller than the band above the sea and its parts fit beside the picture. Otherwise both stay in the column.
  const barBottom = inset.top + bar.height
  let tools = zone('tools', barBottom)
  let toolsBeside = false
  if (tools.height < parts.tools(tools.width)) {
    const beside = span(columnRight + gap, screen.width - inset.right, barBottom, height - inset.bottom)
    if (beside.width > 0 && beside.height >= parts.tools(beside.width)) {
      tools = beside
      toolsBeside = true
    }
  }
  const band = shares.sea.y0 * height
  const barBeside =
    toolsBeside && barBottom > band && stage.left >= inset.left + bar.left + gap && stage.left >= inset.right + bar.right + gap
  const topBar = barBeside
    ? { left: inset.left, right: inset.right }
    : { left: Math.max(stage.left, 0) + inset.left, right: Math.max(stage.left, 0) + inset.right }
  const top = barBeside ? Math.max(band, inset.top) : Math.max(band, barBottom)
  const sea = zone('sea', top)
  const queue = zone('queue', top)
  const board = zone('board', top)

  const { cellGap: g, pad } = parts
  const deckShare = HULL.deck.bottom - HULL.deck.top
  const cell = Math.floor(
    Math.min(
      fitCells(board.width, parts.grid.cols, g, pad),
      fitCells(board.height, parts.grid.rows, g, pad),
      fitCells(queue.width, parts.queuePlaces, g, pad),
      queue.height - 2 * pad,
      // Two ferries side by side across the sea, each as tall as the sea at most.
      (deckShare * sea.height - (DECK_ROWS - 1) * g) / DECK_ROWS,
      (deckShare * ((sea.width - gap) / 2 / HULL.aspect) - (DECK_ROWS - 1) * g) / DECK_ROWS,
    ),
  )
  const shipHeight = shipHeightFor(cell, g)
  return {
    stage,
    topBar,
    zones: { sea, queue, board, tools },
    toolsBeside,
    cell,
    ship: { width: shipHeight * HULL.aspect, height: shipHeight },
  }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
