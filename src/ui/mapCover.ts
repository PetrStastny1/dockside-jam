// The route map as a cover (BRIEF v1.4 add-on D): the picture fills the window like the game's backdrop, the surplus is
// cut, and a window wider than 16:9 shows the blurred continuation beside it. A port the cut would hide, or that would
// lie under the top bar, is moved to the nearest place where its whole touch target is on the visible map.

import { coverBox, WIDEST_SCENE, type Box } from '../game/render/layout.ts'

export interface MapPlace {
  id: string
  /** Position on the picture in percent. */
  x: number
  y: number
}

export interface MapCoverOptions {
  /** The window the map fills, in px of whatever unit the caller measures in. */
  stage: { width: number; height: number }
  picture: { width: number; height: number }
  /** Where the visible map starts at the top: the bottom of the bar that lies over it. */
  barBottom: number
  /** Half of the touch target of a port. */
  margin: number
  ports: readonly MapPlace[]
}

export interface MapCover {
  /** The picture in the stage. */
  frame: Box
  /** The part of the picture that is on screen and not under the bar. */
  visible: Box
  /** Port positions in percent of the picture; `moved` when they differ from the place on the picture. */
  ports: (MapPlace & { moved: boolean })[]
}

export function mapCover({ stage, picture, barBottom, margin, ports }: MapCoverOptions): MapCover {
  const frame = coverBox(stage.width, stage.height, picture, WIDEST_SCENE)
  const left = Math.max(0, frame.left)
  const top = Math.max(barBottom, frame.top)
  const right = Math.min(stage.width, frame.left + frame.width)
  const bottom = Math.min(stage.height, frame.top + frame.height)
  const visible = { left, top, width: right - left, height: bottom - top }
  const between = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high))
  return {
    frame,
    visible,
    ports: ports.map(({ id, x, y }) => {
      const px = between(frame.left + (x / 100) * frame.width, left + margin, right - margin)
      const py = between(frame.top + (y / 100) * frame.height, top + margin, bottom - margin)
      const placed = { x: ((px - frame.left) / frame.width) * 100, y: ((py - frame.top) / frame.height) * 100 }
      return { id, ...placed, moved: Math.abs(placed.x - x) > 1e-9 || Math.abs(placed.y - y) > 1e-9 }
    }),
  }
}
