// Port names on the route map: each name sits beside its point on the side where it hits neither another name nor
// another point. Measured on screen, so it works under the shell zoom; positions are written as percentages of the map.

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))

/** Visible marker of a point in px at design size (shell.css): locked 20, open 26, the current port 30; the target is 44. */
const markerSize = (point: HTMLElement) => (point.hasAttribute('data-current') ? 30 : (point as HTMLButtonElement).disabled ? 20 : 26)
const TARGET = 44
const GAP = 2 / TARGET
const RESTARTS = 60
const DIRECTIONS = [0, 180, 270, 90, 315, 225, 45, 135, 292.5, 247.5, 337.5, 202.5, 22.5, 157.5, 67.5, 112.5]

/** Puts the names beside their points inside `visible` (screen px; the whole map frame when not given). */
export function placeMapLabels(frame: HTMLElement, visible?: { left: number; top: number; right: number; bottom: number }): void {
  const map = frame.getBoundingClientRect()
  if (map.width === 0) return
  const area = visible ?? map
  const points = [...frame.querySelectorAll<HTMLElement>('.map-point')]
  const labels = new Map(
    [...frame.querySelectorAll<HTMLElement>('.map-label')].map((label) => [label.dataset.portLabel ?? '', label]),
  )
  const markers = points.map((point) => {
    const rect = point.getBoundingClientRect()
    const half = (rect.width * markerSize(point)) / TARGET / 2
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    return { id: point.dataset.port ?? '', x, y, half, gap: rect.width * GAP, box: { left: x - half, top: y - half, right: x + half, bottom: y + half } }
  })
  const items = markers.flatMap((marker) => {
    const label = labels.get(marker.id)
    if (!label) return []
    const { width, height } = label.getBoundingClientRect()
    const { x, y, half, gap } = marker
    // Spots around the point: right, left, above, below, then the diagonals and the angles between, each one also
    // pushed out by one and two label heights.
    const spots: [number, number][] = DIRECTIONS.flatMap((degrees) =>
      [0, 0.9, 1.8].map((push): [number, number] => {
        const cos = Math.cos((degrees * Math.PI) / 180)
        const sin = Math.sin((degrees * Math.PI) / 180)
        const reach = half + gap + push * height
        return [x + reach * cos - width / 2 + (width / 2) * cos, y + reach * sin - height / 2 + (height / 2) * sin]
      }),
    )
    const boxes = spots.map(([left, top]): Box => ({ left, top, right: left + width, bottom: top + height }))
    return [{ label, boxes, choice: 0 }]
  })
  const cost = (item: (typeof items)[number], index: number): number => {
    const box = item.boxes[index]
    const outside = Math.max(0, area.left - box.left) + Math.max(0, box.right - area.right) + Math.max(0, area.top - box.top) + Math.max(0, box.bottom - area.bottom)
    return (
      outside * 1000 +
      items.reduce((sum, other) => (other === item ? sum : sum + overlap(box, other.boxes[other.choice])), 0) +
      markers.reduce((sum, marker) => sum + overlap(box, marker.box), 0) +
      // Prefer the nearer spots when the overlap is the same.
      index * 0.01
    )
  }
  // Each name takes the spot that hurts least given the others, until nothing improves. A crowded map can get stuck
  // in a poor arrangement, so a few restarts from other starting spots (a fixed sequence, not random) follow while
  // something still overlaps; the arrangement with the least overlap wins.
  const total = () => items.reduce((sum, item) => sum + cost(item, item.choice), 0)
  const settle = () => {
    for (let pass = 0; pass < 12; pass++) {
      let changed = false
      for (const item of items) {
        let best = item.choice
        for (let index = 0; index < item.boxes.length; index++) if (cost(item, index) < cost(item, best)) best = index
        if (best !== item.choice) {
          item.choice = best
          changed = true
        }
      }
      if (!changed) break
    }
  }
  settle()
  let best = { total: total(), choices: items.map((item) => item.choice) }
  for (let restart = 1; restart <= RESTARTS && best.total >= 1; restart++) {
    items.forEach((item, index) => {
      item.choice = (index * 7 + restart * restart * 5 + restart * 13) % item.boxes.length
    })
    settle()
    if (total() < best.total) best = { total: total(), choices: items.map((item) => item.choice) }
  }
  items.forEach((item, index) => {
    item.choice = best.choices[index]
  })
  for (const { label, boxes, choice } of items) {
    label.style.left = `${((boxes[choice].left - map.left) / map.width) * 100}%`
    label.style.top = `${((boxes[choice].top - map.top) / map.height) * 100}%`
  }
  frame.dataset.labels = 'placed'
}
