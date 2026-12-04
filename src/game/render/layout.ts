// Layout of the game screen over its backdrop (BRIEF, revision of 4 Dec 2026). The backdrop is always shown whole in
// height: it is as tall as the window and centred, a wider window shows a blurred continuation at the sides, a narrower
// one cuts only the sides. The sea, waiting row, parking and boosters lie on the free places of the picture, cut to the
// visible part, so every part grows and shrinks with the picture. Only when a window is too small for 44 px targets
// does the picture grow taller than the window, and the page scrolls; it is never cut at the top or bottom.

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
  /** Space the zones keep from the screen edges: safe areas and the top bar. */
  inset: { top: number; right: number; bottom: number; left: number }
}

/** The least room the parts need in CSS px, so cars and buttons keep 44 px targets. */
export interface LayoutMinimum {
  board: { width: number; height: number }
  /** Height of the sea zone: tip, priority marks, the smallest ferry and its ramp. */
  sea: number
  queue: number
  /** Height the boosters need in a zone of this width (they wrap into two rows when it is narrow). */
  tools(zoneWidth: number): number
}

export interface GameLayout {
  orientation: Orientation
  /** The backdrop picture; its height is the height of the game. */
  stage: Box
  zones: Record<ZoneName, Box>
}

/** How much taller the picture gets per step when the parts do not fit the window. */
const GROWTH = 1.02
/** Beyond this the window is unusable anyway; the layout stops growing. */
const MAX_GROWTH = 4

/** Portrait for tall windows, landscape from square on (unless the grid does not fit beside the sea). */
export const orientationOf = (width: number, height: number): Orientation => (width >= height ? 'landscape' : 'portrait')

function zonesAt(orientation: Orientation, screen: LayoutScreen, height: number): Pick<GameLayout, 'stage' | 'zones'> {
  const size = BACKDROP_SIZE[orientation]
  const width = (height * size.width) / size.height
  const stage = { left: (screen.width - width) / 2, top: 0, width, height }
  const zone = (name: ZoneName): Box => {
    const share = BACKDROP_ZONES[orientation][name]
    const left = Math.max(stage.left + share.x0 * width, screen.inset.left)
    const right = Math.min(stage.left + share.x1 * width, screen.width - screen.inset.right)
    const top = Math.max(share.y0 * height, screen.inset.top)
    const bottom = Math.min(share.y1 * height, height - screen.inset.bottom)
    return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }
  }
  return { stage, zones: { sea: zone('sea'), queue: zone('queue'), board: zone('board'), tools: zone('tools') } }
}

const fits = ({ zones }: Pick<GameLayout, 'zones'>, minimum: LayoutMinimum) =>
  zones.board.width >= minimum.board.width &&
  zones.board.height >= minimum.board.height &&
  zones.sea.height >= minimum.sea &&
  zones.queue.height >= minimum.queue &&
  zones.tools.height >= minimum.tools(zones.tools.width)

/** The least picture height from the window height up at which every part fits, or `null` when none does. */
function grown(orientation: Orientation, screen: LayoutScreen, minimum: LayoutMinimum): GameLayout | null {
  for (let height = screen.height; height <= screen.height * MAX_GROWTH; height = Math.ceil(height * GROWTH)) {
    const layout = zonesAt(orientation, screen, height)
    if (fits(layout, minimum)) return { orientation, ...layout }
  }
  return null
}

/**
 * The picture as tall as the window, or the least taller height at which every part fits. A window too narrow for the
 * grid beside the sea (a phone held sideways with a wide grid) takes the portrait picture instead.
 */
export function gameLayout(screen: LayoutScreen, minimum: LayoutMinimum): GameLayout {
  const preferred = orientationOf(screen.width, screen.height)
  const other: Orientation = preferred === 'portrait' ? 'landscape' : 'portrait'
  return grown(preferred, screen, minimum) ?? grown(other, screen, minimum) ?? { orientation: preferred, ...zonesAt(preferred, screen, screen.height * MAX_GROWTH) }
}
