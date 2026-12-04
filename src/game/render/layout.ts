// Layout of the game screen over its backdrop (BRIEF, revision of 4 Dec 2026; docs/decisions/LOG.md, WP10). The
// backdrop is always shown whole in height and centred: a wider window shows a blurred continuation at the sides, a
// narrower one cuts only the sides. The sea, waiting row, parking and boosters lie on the free places of the picture,
// cut to the visible part, so every part grows and shrinks with the picture.
//
// All the rules for windows too small for 44 px targets are here:
// - Portrait: the picture grows taller than the window and the page scrolls (never cut at the top or bottom).
// - Landscape never scrolls and never switches pictures. A low window is one whose parking zone cannot give the grid of
//   the level 44 px cells (or whose boosters or waiting row do not fit their zones). Then the grid may reach beyond its
//   zone into the blurred side and over the top band (the top bar then keeps to the left column), and the left column
//   stacks the ferries, the waiting row and the boosters from the bottom; the ferries take what is left.

import { BACKDROP_SIZE, BACKDROP_ZONES, type Orientation, type ZoneName } from './backdrop.ts'

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface LayoutScreen {
  width: number
  height: number
  /** Space the parts keep from the screen edges: safe areas and a margin. */
  inset: { top: number; right: number; bottom: number; left: number }
  /** Height of the top bar with its gap below; the zones start under it. */
  topBar: number
  /** Gap between parts that are stacked instead of lying on the picture. */
  gap: number
}

/** The least room the parts need in CSS px, so cars and buttons keep 44 px targets. */
export interface LayoutMinimum {
  board: { width: number; height: number }
  /** Height of the sea zone in portrait: the smallest ferry and its ramp. Landscape ferries just shrink. */
  sea: number
  queue: number
  /** Height the boosters need in a zone of this width (they wrap into two rows when it is narrow). */
  tools(zoneWidth: number): number
}

export interface GameLayout {
  orientation: Orientation
  /** Landscape window below the threshold: the parts are stacked beside the grid instead of on the picture. */
  low: boolean
  /** The backdrop picture; its height is the height of the game. */
  stage: Box
  /** The top bar: across the visible picture, or only above the left column when the grid takes the top band. */
  topBar: { left: number; right: number }
  zones: Record<ZoneName, Box>
}

/** How much taller the portrait picture gets per step when the parts do not fit the window. */
const GROWTH = 1.02
/** Beyond this the window is unusable anyway; the layout stops growing. */
const MAX_GROWTH = 4

/** Portrait for tall windows, landscape from square on. */
export const orientationOf = (width: number, height: number): Orientation => (width >= height ? 'landscape' : 'portrait')

const span = (left: number, right: number, top: number, bottom: number): Box => ({
  left,
  top,
  width: Math.max(0, right - left),
  height: Math.max(0, bottom - top),
})

function zonesAt(orientation: Orientation, screen: LayoutScreen, height: number): GameLayout {
  const size = BACKDROP_SIZE[orientation]
  const width = (height * size.width) / size.height
  const stage = { left: (screen.width - width) / 2, top: 0, width, height }
  const { inset } = screen
  const zone = (name: ZoneName): Box => {
    const share = BACKDROP_ZONES[orientation][name]
    return span(
      Math.max(stage.left + share.x0 * width, inset.left),
      Math.min(stage.left + share.x1 * width, screen.width - inset.right),
      Math.max(share.y0 * height, inset.top + screen.topBar),
      Math.min(share.y1 * height, height - inset.bottom),
    )
  }
  return {
    orientation,
    low: false,
    stage,
    topBar: { left: Math.max(stage.left, 0) + inset.left, right: Math.max(screen.width - stage.left - width, 0) + inset.right },
    zones: { sea: zone('sea'), queue: zone('queue'), board: zone('board'), tools: zone('tools') },
  }
}

const boardFits = ({ zones }: GameLayout, minimum: LayoutMinimum) =>
  zones.board.width >= minimum.board.width && zones.board.height >= minimum.board.height

const fits = (layout: GameLayout, minimum: LayoutMinimum) =>
  boardFits(layout, minimum) &&
  layout.zones.queue.height >= minimum.queue &&
  layout.zones.tools.height >= minimum.tools(layout.zones.tools.width) &&
  (layout.orientation === 'landscape' || layout.zones.sea.height >= minimum.sea)

/** Landscape below the threshold: the grid as large as it must be on the right, the rest stacked on the left. */
function lowLandscape(screen: LayoutScreen, minimum: LayoutMinimum, onPicture: GameLayout): GameLayout {
  const { inset, gap } = screen
  const zone = onPicture.zones.board
  const underBar = inset.top + screen.topBar
  const bottom = screen.height - inset.bottom
  // Down to the bottom first, then up over the top band.
  const boardBottom = Math.max(zone.top + zone.height, Math.min(bottom, zone.top + minimum.board.height))
  const boardTop = Math.max(inset.top, Math.min(zone.top, boardBottom - minimum.board.height))
  // Right into the blurred side first, then left into the column of the sea.
  const boardRight = Math.max(zone.left + zone.width, Math.min(screen.width - inset.right, zone.left + minimum.board.width))
  const boardLeft = Math.min(zone.left, boardRight - minimum.board.width)
  const board = span(boardLeft, boardRight, boardTop, boardBottom)

  const columnLeft = inset.left
  const columnRight = boardLeft - gap
  const columnWidth = columnRight - columnLeft
  const tools = span(columnLeft, columnRight, bottom - minimum.tools(columnWidth), bottom)
  const queue = span(columnLeft, columnRight, tools.top - gap - minimum.queue, tools.top - gap)
  const sea = span(columnLeft, columnRight, underBar, queue.top - gap)
  const topBar = boardTop < underBar ? { left: inset.left, right: screen.width - columnRight } : onPicture.topBar
  return { ...onPicture, low: true, topBar, zones: { sea, queue, board, tools } }
}

/** The least portrait picture height from the window height up at which every part fits. */
function grownPortrait(screen: LayoutScreen, minimum: LayoutMinimum): GameLayout {
  let height = screen.height
  let layout = zonesAt('portrait', screen, height)
  while (!fits(layout, minimum) && height < screen.height * MAX_GROWTH) {
    height = Math.ceil(height * GROWTH)
    layout = zonesAt('portrait', screen, height)
  }
  return layout
}

export function gameLayout(screen: LayoutScreen, minimum: LayoutMinimum): GameLayout {
  if (orientationOf(screen.width, screen.height) === 'portrait') return grownPortrait(screen, minimum)
  const onPicture = zonesAt('landscape', screen, screen.height)
  return fits(onPicture, minimum) ? onPicture : lowLandscape(screen, minimum, onPicture)
}
