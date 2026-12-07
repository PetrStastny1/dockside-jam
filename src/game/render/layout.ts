// Layout of the game screen (BRIEF, "Jeden sloupec a pevné měřítko s předností", 7 Dec 2026). One layout for every
// window: the portrait backdrop at the full window height, centred, a blurred continuation at the sides of a wider
// window and only the sides cut on a narrower one. The game is one column on that picture: the ferries on its sea with
// their ramps on the quay edge, and under the quay edge, one close under another, the notes, the waiting row, the
// parking and the boosters at the bottom. The column is as wide as the visible picture, so the window height limits
// its width.
//
// Fixed scale: one cell size for the whole campaign, from the largest grid width and height of all levels, the ferry
// sprite whose deck holds two rows of cells (its top cut by the sea, docs/decisions/LOG.md "Kontrola celku v1.2") and
// the waiting row at its longest. A smaller grid is centred in the parking and never stretched. A window too low for the
// boosters under the parking puts them beside the column, and the top bar too when it does not fit the band above the
// sea.
//
// Compact quay (BRIEF, "Výzva k otočení a rozložení nábřeží s předností", 7 Dec 2026): the ferries, the waiting row,
// the grid of the level and the boosters right under it form one block, and the height left over is shared evenly above
// the ferries and below the boosters. The picture moves down with the block so the ramps stay on its quay edge; it never
// moves up, so its top band is never cut, and the bottom of the picture (paving) is what goes out of view.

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
 * The ferry sprite `ferry-<n>.webp` (317 × 512): width per height, its open deck in fractions of the sprite and the
 * share of its height cut at the top. The deck holds two rows of cells, so its height sets the ferry size for a cell
 * size. The cut takes only the mast and the top of the bridge (arbiter B); 0 shows the whole ferry (arbiter A).
 */
export const HULL = { aspect: 317 / 512, deck: { top: 0.43, bottom: 0.75, left: 0.23, right: 0.77 }, crop: 0.2 } as const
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
  /** The largest grid of the campaign (`largestGrid`): it sets the scale. */
  grid: GridSize
  /** Rows of the grid of the level: they set only how tall the parking is, never the scale. */
  levelRows: number
  /** Gap between cells, also between deck places and waiting places. */
  cellGap: number
  /** Padding of the parking around its cells and of the waiting row around its places. */
  pad: number
  /** The most waiting places an attempt can have (the start plus every +1 space). */
  queuePlaces: number
  /** Height the boosters need in a box of this width (they wrap into two rows when it is narrow). */
  tools(width: number): number
  /** Height of the band on top of the sea for the priority marks over the ferries. */
  marks: number
  /** Height of the band for the tip and the tide: under the quay edge, or left of the ramps on a low window. */
  notes: number
  /** How far the label of the waiting row rises above it. */
  queueLabel: number
  /** Smallest tap target; the parking keeps room around its grid for the tap areas of small cars (`tapReach`). */
  target: number
}

export interface GameLayout {
  /** The backdrop picture; its height is the window height, its top moved down by the spare room above the ferries. */
  stage: Box
  /** Left and right offsets of the top bar: over the visible picture, or the whole window when it lies beside. */
  topBar: { left: number; right: number }
  zones: Record<ZoneName | 'notes', Box>
  /** The boosters stand right of the column because the band under the parking is too low for them. */
  toolsBeside: boolean
  /** The tip and the tide stand left of the column at the quay edge, by the ramps, to leave the cells their height. */
  notesBeside: boolean
  /** Size of one square cell in CSS px; vehicles on the deck and in the waiting row have the same. */
  cell: number
  /** Room the parking keeps above (and below) the largest grid for the tap areas of small cars, beyond `pad`. */
  tapRoom: number
  /** The whole ferry sprite and the part of it in view under the marks: at most `HULL.crop` of it is cut at the top. */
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
  const { inset, gap, topBar: bar } = screen
  const size = BACKDROP_SIZE.portrait
  const height = screen.height
  const width = (height * size.width) / size.height
  const stage = { left: (screen.width - width) / 2, top: 0, width, height }
  const shares = BACKDROP_ZONES.portrait
  const columnLeft = Math.max(stage.left + shares.sea.x0 * width, inset.left)
  const columnRight = Math.min(stage.left + shares.sea.x1 * width, screen.width - inset.right)
  const bottomEdge = height - inset.bottom

  const across = (name: ZoneName) => {
    const share = shares[name]
    return { left: Math.max(stage.left + share.x0 * width, inset.left), right: Math.min(stage.left + share.x1 * width, screen.width - inset.right) }
  }

  // A window whose band under the parking in the picture is too low for the boosters has them right of the column, and
  // then the top bar too when it is taller than the band above the sea and its parts fit beside the picture. Otherwise
  // both stay in the column.
  const barBottom = inset.top + bar.height
  const toolsAcross = across('tools')
  const toolsBand = bottomEdge - Math.max(shares.tools.y0 * height, barBottom)
  const beside = span(columnRight + gap, screen.width - inset.right, barBottom, bottomEdge)
  const toolsBeside =
    toolsBand < parts.tools(toolsAcross.right - toolsAcross.left) && beside.width > 0 && beside.height >= parts.tools(beside.width)
  const band = shares.sea.y0 * height
  const barBeside =
    toolsBeside && barBottom > band && stage.left >= inset.left + bar.left + gap && stage.left >= inset.right + bar.right + gap
  const topBar = barBeside
    ? { left: inset.left, right: inset.right }
    : { left: Math.max(stage.left, 0) + inset.left, right: Math.max(stage.left, 0) + inset.right }
  const seaAcross = across('sea')
  const sea = span(seaAcross.left, seaAcross.right, barBeside ? Math.max(band, inset.top) : Math.max(band, barBottom), shares.sea.y1 * height)
  const queueAcross = across('queue')
  const boardAcross = across('board')
  const toolsHeight = toolsBeside ? 0 : parts.tools(toolsAcross.right - toolsAcross.left)

  const { cellGap: g, pad, grid } = parts
  const deckShare = HULL.deck.bottom - HULL.deck.top
  const shipFor = (visible: number) => (deckShare * visible) / (1 - HULL.crop)
  // Under the quay edge: the notes, the waiting row, the parking and the boosters, a gap between each.
  // A low window whose top bar spreads beside the picture also has room left of the column for the notes.
  const notesBeside = barBeside
  const notesBelow = (notesBeside ? 0 : parts.notes) + parts.queueLabel
  const below = bottomEdge - sea.top - sea.height - notesBelow - (toolsBeside ? 0 : toolsHeight + gap) - gap
  const cellFor = (boardPad: number) =>
    Math.floor(
      Math.min(
        fitCells(boardAcross.right - boardAcross.left, grid.cols, g, boardPad),
        fitCells(queueAcross.right - queueAcross.left, parts.queuePlaces, g, pad),
        (below - 2 * pad - 2 * boardPad - (grid.rows - 1) * g) / (grid.rows + 1),
        // Two ferries side by side across the sea, in view under the marks.
        (shipFor(sea.height - parts.marks) - (DECK_ROWS - 1) * g) / DECK_ROWS,
        (deckShare * ((sea.width - gap) / 2 / HULL.aspect) - (DECK_ROWS - 1) * g) / DECK_ROWS,
      ),
    )
  // Small cells take taps around them; the parking keeps that reach around its grid, which in turn makes cells smaller.
  let cell = cellFor(pad)
  for (let boardPad = pad; tapReach(cell, g, parts.target) > boardPad; ) {
    boardPad = tapReach(cell, g, parts.target)
    cell = cellFor(boardPad)
  }
  const boardPad = Math.max(pad, tapReach(cell, g, parts.target))

  const shipHeight = shipHeightFor(cell, g)
  // The compact block from the marks over the ferries to the boosters (or the grid when they stand beside), at the same
  // scale and with the same part of the ferry in view as on the picture alone.
  const visible = Math.min(shipHeight, sea.height - parts.marks)
  const queueHeight = cell + 2 * pad
  const boardHeight = parts.levelRows * cell + (parts.levelRows - 1) * g + 2 * boardPad
  const block = parts.marks + visible + notesBelow + queueHeight + gap + boardHeight + (toolsBeside ? 0 : gap + toolsHeight)
  const blockTop = barBeside ? inset.top : barBottom
  const spare = Math.max(0, bottomEdge - blockTop - block)
  // A window whose ferries have room above them on the picture keeps them there: moving the picture up would cut its
  // top band, so the block then starts lower and the spare room is not shared evenly.
  const pictureQuay = sea.top + sea.height
  const quay = Math.max(pictureQuay, blockTop + spare / 2 + parts.marks + visible)
  const shift = quay - pictureQuay
  const seaBox = span(sea.left, sea.left + sea.width, quay - parts.marks - visible, quay)

  const notes = notesBeside
    ? span(inset.left, columnLeft - gap, Math.max(quay - parts.notes / 2, barBottom), Math.max(quay - parts.notes / 2, barBottom) + parts.notes)
    : span(queueAcross.left, queueAcross.right, quay, quay + parts.notes)
  // The waiting row under the notes, with room above it for its label.
  const queue = span(queueAcross.left, queueAcross.right, quay + notesBelow, quay + notesBelow + queueHeight)
  const boardTop = queue.top + queue.height + gap
  const board = span(boardAcross.left, boardAcross.right, boardTop, boardTop + boardHeight)
  const toolsTop = boardTop + boardHeight + gap
  const tools = toolsBeside ? beside : span(toolsAcross.left, toolsAcross.right, toolsTop, toolsTop + toolsHeight)
  return {
    stage: { ...stage, top: shift },
    topBar,
    zones: { sea: seaBox, notes, queue, board, tools },
    toolsBeside,
    notesBeside,
    cell,
    tapRoom: boardPad - pad,
    ship: { width: shipHeight * HULL.aspect, height: shipHeight, visible },
  }
}

/**
 * How far the invisible tap area of a car reaches beyond its cell on each side: up to the target size, and at most to
 * the middle of the neighbouring cell, so the areas of two cars facing each other across a free cell never overlap.
 */
export const tapReach = (cell: number, gap: number, target: number): number => Math.min(gap + cell / 2, Math.max(0, (target - cell) / 2))
