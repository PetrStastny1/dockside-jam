// Finds the ten sprites of a sheet by transparency (tools/art/sprites.ts). A sheet is a 5 × 2 grid in the colour order
// of BRIEF §9; each sprite is the box around the visible pixels of its cell.

export interface SpriteBox {
  x: number
  y: number
  width: number
  height: number
}

export const SHEET_COLUMNS = 5
export const SHEET_ROWS = 2
/** Pixels at least this opaque belong to a sprite; fainter ones are the soft edge of the transparent background. */
const VISIBLE_ALPHA = 32
/** Transparent margin kept around a sprite, inside its cell. */
const MARGIN = 2

/** Boxes of the ten sprites row by row, from the alpha channel (one byte per pixel). Throws with every bad cell. */
export function spriteBoxes(alpha: Uint8Array, width: number, height: number): SpriteBox[] {
  if (alpha.length !== width * height) throw new Error(`alpha has ${alpha.length} values, expected ${width * height}`)
  const boxes: SpriteBox[] = []
  const problems: string[] = []
  for (let row = 0; row < SHEET_ROWS; row++) {
    for (let column = 0; column < SHEET_COLUMNS; column++) {
      const cell = {
        left: Math.round((column * width) / SHEET_COLUMNS),
        right: Math.round(((column + 1) * width) / SHEET_COLUMNS),
        top: Math.round((row * height) / SHEET_ROWS),
        bottom: Math.round(((row + 1) * height) / SHEET_ROWS),
      }
      let left = Infinity
      let right = -Infinity
      let top = Infinity
      let bottom = -Infinity
      for (let y = cell.top; y < cell.bottom; y++) {
        for (let x = cell.left; x < cell.right; x++) {
          if (alpha[y * width + x] < VISIBLE_ALPHA) continue
          left = Math.min(left, x)
          right = Math.max(right, x)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y)
        }
      }
      const name = `cell ${row + 1}/${column + 1}`
      if (left === Infinity) {
        problems.push(`${name} is empty`)
        continue
      }
      if (left === cell.left || top === cell.top || right === cell.right - 1 || bottom === cell.bottom - 1) {
        problems.push(`${name}: the sprite touches the cell edge, the sheet is not a clean 5 × 2 grid on a transparent background`)
        continue
      }
      const x = Math.max(cell.left, left - MARGIN)
      const y = Math.max(cell.top, top - MARGIN)
      boxes.push({ x, y, width: Math.min(cell.right, right + 1 + MARGIN) - x, height: Math.min(cell.bottom, bottom + 1 + MARGIN) - y })
    }
  }
  if (problems.length > 0) throw new Error(problems.join('\n'))
  return boxes
}
