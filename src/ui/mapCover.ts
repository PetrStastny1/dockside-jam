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
  const bounds = { left: left + margin, right: right - margin, top: top + margin, bottom: bottom - margin }
  const spots = ports.map(({ id, x, y }) => {
    const ideal = { x: frame.left + (x / 100) * frame.width, y: frame.top + (y / 100) * frame.height }
    const cut = { x: between(ideal.x, bounds.left, bounds.right), y: between(ideal.y, bounds.top, bounds.bottom) }
    return { id, ...cut, cut: Math.abs(cut.x - ideal.x) > 1e-9 || Math.abs(cut.y - ideal.y) > 1e-9 }
  })
  // Two targets must not overlap. A port the cut moved, or one that lies on another, takes the nearest free place (next
  // to a neighbour along the edge or inward); the others stay where the data has them.
  const size = margin * 2
  const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) >= size - 1e-6 || Math.abs(a.y - b.y) >= size - 1e-6
  const stays = (spot: (typeof spots)[number]) => !spot.cut && spots.every((other) => other === spot || apart(spot, other))
  const placed = spots.filter(stays)
  const movable = spots.filter((spot) => !placed.includes(spot)).sort((a, b) => Number(a.cut) - Number(b.cut))
  for (const spot of movable) {
    const xs = [spot.x, ...placed.flatMap((other) => [other.x - size, other.x + size])].map((x) => between(x, bounds.left, bounds.right))
    const ys = [spot.y, ...placed.flatMap((other) => [other.y - size, other.y + size])].map((y) => between(y, bounds.top, bounds.bottom))
    let best = { x: spot.x, y: spot.y, distance: Infinity }
    for (const x of xs) {
      for (const y of ys) {
        const distance = Math.hypot(x - spot.x, y - spot.y)
        if (distance < best.distance && placed.every((other) => apart({ x, y }, other))) best = { x, y, distance }
      }
    }
    spot.x = best.x
    spot.y = best.y
    placed.push(spot)
  }
  return {
    frame,
    visible,
    ports: ports.map(({ id, x, y }, index) => {
      const placedAt = { x: ((spots[index].x - frame.left) / frame.width) * 100, y: ((spots[index].y - frame.top) / frame.height) * 100 }
      return { id, ...placedAt, moved: Math.abs(placedAt.x - x) > 1e-9 || Math.abs(placedAt.y - y) > 1e-9 }
    }),
  }
}
