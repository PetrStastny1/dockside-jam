// Finds the sprites of a sheet by transparency (tools/art/sprites.ts): connected opaque regions, not a fixed grid, so a
// sheet may be laid out irregularly. Tiny specks are attached to the nearest sprite or dropped; the rest are ordered
// row by row, left to right, which is the colour order of BRIEF §9 (or hull 1–5). A sheet whose sprites touch (the
// painted hulls, FERRY-<n>-PAINT) is cut by its fixed grid instead (`cutGrid`).

export interface SpriteBox {
  x: number
  y: number
  width: number
  height: number
}

export interface SpriteCut {
  box: SpriteBox
  /** One byte per pixel of the box, row by row: 1 for the sprite and its soft edge, 0 for anything else (haze, other sprites). */
  keep: Uint8Array
}

export interface SheetGrid {
  rows: number
  columns: number
}

/** Pixels at least this opaque belong to a sprite; fainter ones are the soft edge of the transparent background. */
const VISIBLE_ALPHA = 64
/** A region smaller than this share of the largest one is a speck, not a sprite. */
const SPECK_SHARE = 0.05
/** A speck within this share of the longer sheet side from a sprite belongs to it. */
const ATTACH_DISTANCE = 0.02
/** Soft edge kept around a sprite (px); fainter haze farther out, which some sheets have, is cleared. */
const MARGIN = 3

interface Region {
  label: number
  area: number
  left: number
  right: number
  top: number
  bottom: number
}

/** How the vehicle sheets are laid out: 5 × 2 on a landscape sheet, 2 × 5 on a portrait one; the ferry sheet is one row of 5. */
export const vehicleSheetGrid = (width: number, height: number): SheetGrid => (width >= height ? { rows: 2, columns: 5 } : { rows: 5, columns: 2 })
export const HULL_SHEET_GRID: SheetGrid = { rows: 1, columns: 5 }
/** A painted hull sheet: the hull in the 10 colours of BRIEF §9, two rows of five. */
export const PAINTED_HULL_SHEET_GRID: SheetGrid = { rows: 2, columns: 5 }
/** How far from a line of the fixed grid (share of a cell) the cut may move to the emptiest line of pixels. */
const SEAM_REACH = 0.1

function labelRegions(alpha: Uint8Array, width: number, height: number): { labels: Int32Array; regions: Region[] } {
  const labels = new Int32Array(width * height)
  const regions: Region[] = []
  const stack = new Int32Array(width * height)
  for (let start = 0; start < alpha.length; start++) {
    if (alpha[start] < VISIBLE_ALPHA || labels[start] !== 0) continue
    const label = regions.length + 1
    const region: Region = { label, area: 0, left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }
    let size = 0
    stack[size++] = start
    labels[start] = label
    while (size > 0) {
      const at = stack[--size]
      const x = at % width
      const y = (at - x) / width
      region.area++
      region.left = Math.min(region.left, x)
      region.right = Math.max(region.right, x)
      region.top = Math.min(region.top, y)
      region.bottom = Math.max(region.bottom, y)
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
          const next = ny * width + nx
          if (alpha[next] < VISIBLE_ALPHA || labels[next] !== 0) continue
          labels[next] = label
          stack[size++] = next
        }
      }
    }
    regions.push(region)
  }
  return { labels, regions }
}

/** Marks every pixel within `radius` px (square neighbourhood) of a marked one. */
function dilate(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const result = new Uint8Array(mask.length)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x] === 0) continue
      for (let ny = Math.max(0, y - radius); ny <= Math.min(height - 1, y + radius); ny++) {
        result.fill(1, ny * width + Math.max(0, x - radius), ny * width + Math.min(width - 1, x + radius) + 1)
      }
    }
  }
  return result
}

/**
 * Sprites grouped into rows. Rows are the bands of the sheet that no sprite crosses, each with the same number of
 * sprites, ordered left to right. The layout is read from the sheet, not from its proportions: a sheet of tall sprites
 * (bus, truck) is portrait yet still two rows of five. Without such bands the centres are sliced into `grid.rows`.
 */
function rowsOf(bounds: Region[], grid: SheetGrid): { box: Region; index: number }[][] {
  const items = bounds.map((box, index) => ({ box, index }))
  const bands: typeof items[] = []
  let bandBottom = -Infinity
  for (const item of [...items].sort((a, b) => a.box.top - b.box.top)) {
    if (item.box.top > bandBottom) bands.push([])
    bands[bands.length - 1].push(item)
    bandBottom = Math.max(bandBottom, item.box.bottom)
  }
  const sliced = bands.every((band) => band.length === bands[0].length) && bands.length * bands[0].length === grid.rows * grid.columns
    ? bands
    : Array.from({ length: grid.rows }, (_, row) =>
        [...items].sort((a, b) => a.box.top + a.box.bottom - (b.box.top + b.box.bottom)).slice(row * grid.columns, (row + 1) * grid.columns),
      )
  return sliced.map((row) => row.sort((a, b) => a.box.left + a.box.right - (b.box.left + b.box.right)))
}

const gap = (a: Region, b: Region) => Math.max(0, a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom)

/**
 * The sprites of a sheet from its alpha channel (one byte per pixel), ordered row by row and left to right.
 * Throws with the sheet size and the counts when the number of sprites is not rows × columns.
 */
export function cutSheet(alpha: Uint8Array, width: number, height: number, grid: SheetGrid): SpriteCut[] {
  if (alpha.length !== width * height) throw new Error(`alpha has ${alpha.length} values, expected ${width * height}`)
  const { labels, regions } = labelRegions(alpha, width, height)
  const largest = Math.max(0, ...regions.map((region) => region.area))
  const sprites = regions.filter((region) => region.area >= largest * SPECK_SHARE)
  const expected = grid.rows * grid.columns
  if (sprites.length !== expected) {
    throw new Error(`found ${sprites.length} sprites in a ${width} × ${height} sheet (${regions.length - sprites.length} specks ignored), expected ${expected}`)
  }

  // Region label -> index of the sprite it belongs to; a speck with no sprite nearby is dropped (-1).
  const owner = new Map<number, number>(sprites.map((sprite, index) => [sprite.label, index]))
  const bounds = sprites.map((sprite) => ({ ...sprite }))
  for (const speck of regions) {
    if (owner.has(speck.label)) continue
    let nearest = -1
    let nearestGap = ATTACH_DISTANCE * Math.max(width, height)
    sprites.forEach((sprite, index) => {
      const distance = gap(speck, sprite)
      if (distance <= nearestGap) {
        nearest = index
        nearestGap = distance
      }
    })
    owner.set(speck.label, nearest)
    if (nearest < 0) continue
    const box = bounds[nearest]
    box.left = Math.min(box.left, speck.left)
    box.right = Math.max(box.right, speck.right)
    box.top = Math.min(box.top, speck.top)
    box.bottom = Math.max(box.bottom, speck.bottom)
  }

  const ordered = rowsOf(bounds, grid).flat()

  return ordered.map(({ box, index }) => {
    const x = Math.max(0, box.left - MARGIN)
    const y = Math.max(0, box.top - MARGIN)
    const cut: SpriteBox = { x, y, width: Math.min(width, box.right + 1 + MARGIN) - x, height: Math.min(height, box.bottom + 1 + MARGIN) - y }
    const own = new Uint8Array(cut.width * cut.height)
    const free = new Uint8Array(cut.width * cut.height)
    for (let row = 0; row < cut.height; row++) {
      for (let column = 0; column < cut.width; column++) {
        const label = labels[(cut.y + row) * width + cut.x + column]
        if (owner.get(label) === index) own[row * cut.width + column] = 1
        else if (label === 0) free[row * cut.width + column] = 1
      }
    }
    const soft = dilate(own, cut.width, cut.height, MARGIN)
    const keep = own.map((mine, at) => (mine === 1 || (soft[at] === 1 && free[at] === 1) ? 1 : 0))
    return { box: cut, keep }
  })
}

/**
 * The emptiest line of pixels within `SEAM_REACH` of a cell of each line of the fixed grid, along one axis: where two
 * sprites drawn a little off the grid come closest, so neither loses its edge (the fenders of the hulls).
 */
function seams(alpha: Uint8Array, width: number, height: number, count: number, across: 'x' | 'y'): number[] {
  const length = across === 'x' ? width : height
  const cell = length / count
  const filled = (at: number) => {
    let total = 0
    if (across === 'x') for (let y = 0; y < height; y++) total += alpha[y * width + at] >= VISIBLE_ALPHA ? 1 : 0
    else for (let x = 0; x < width; x++) total += alpha[at * width + x] >= VISIBLE_ALPHA ? 1 : 0
    return total
  }
  const lines = [0]
  for (let line = 1; line < count; line++) {
    const middle = Math.round(line * cell)
    const reach = Math.round(cell * SEAM_REACH)
    let best = middle
    let bestFilled = filled(middle)
    for (let at = middle - reach; at <= middle + reach; at++) {
      const value = filled(at)
      if (value < bestFilled || (value === bestFilled && Math.abs(at - middle) < Math.abs(best - middle))) [best, bestFilled] = [at, value]
    }
    lines.push(best)
  }
  return [...lines, length]
}

/**
 * The sprites of a sheet laid out on a fixed grid of `grid` cells, row by row and left to right: each cell between the
 * seams of the grid (`seams`) holds one sprite, cut to the largest opaque region in it with the specks near it, so a
 * piece of a neighbour that reaches over the seam is cleared.
 */
export function cutGrid(alpha: Uint8Array, width: number, height: number, grid: SheetGrid): SpriteCut[] {
  if (alpha.length !== width * height) throw new Error(`alpha has ${alpha.length} values, expected ${width * height}`)
  const xs = seams(alpha, width, height, grid.columns, 'x')
  const ys = seams(alpha, width, height, grid.rows, 'y')
  return ys.slice(0, -1).flatMap((top, row) =>
    xs.slice(0, -1).map((left, column) => {
      const [cellWidth, cellHeight] = [xs[column + 1] - left, ys[row + 1] - top]
      const own = new Uint8Array(cellWidth * cellHeight)
      for (let y = 0; y < cellHeight; y++) own.set(alpha.subarray((top + y) * width + left, (top + y) * width + left + cellWidth), y * cellWidth)
      const regions = labelRegions(own, cellWidth, cellHeight).regions
      const largest = Math.max(0, ...regions.map((region) => region.area))
      if (regions.filter((region) => region.area >= largest * SPECK_SHARE).length === 0) {
        throw new Error(`cell ${row * grid.columns + column + 1} of a ${width} × ${height} sheet is empty`)
      }
      // The sprite of the cell is the one its largest region belongs to; cutSheet keeps it with its specks.
      const [{ box, keep }] = cutSheet(onlyLargest(own, cellWidth, cellHeight), cellWidth, cellHeight, { rows: 1, columns: 1 })
      return { box: { ...box, x: box.x + left, y: box.y + top }, keep }
    }),
  )
}

/** The alpha of a cell with every region as large as a sprite cleared except the largest (a neighbour cut by the seam). */
function onlyLargest(alpha: Uint8Array, width: number, height: number): Uint8Array {
  const { labels, regions } = labelRegions(alpha, width, height)
  const largest = regions.reduce((best, region) => (region.area > best.area ? region : best))
  const cleared = new Set(regions.filter((region) => region !== largest && region.area >= largest.area * SPECK_SHARE).map((region) => region.label))
  return alpha.map((value, at) => (cleared.has(labels[at]) ? 0 : value))
}
