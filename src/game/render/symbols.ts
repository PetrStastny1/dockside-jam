// Colour patches and their symbols (BRIEF §9). The same shape in the same colour sits on the car, both ferry cards and
// the full Schedule, so the colour can be told apart without seeing colour.

import type { ColorId } from '../../content/types.ts'

function starPoints(): string {
  const points: string[] = []
  for (let index = 0; index < 10; index++) {
    const radius = index % 2 === 0 ? 10.5 : 4.4
    const angle = (Math.PI / 5) * index - Math.PI / 2
    points.push(`${(12 + radius * Math.cos(angle)).toFixed(2)},${(12.6 + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return points.join(' ')
}

/** Shapes in a 24 × 24 box, drawn in the symbol colour of the patch. */
const SHAPES: Record<ColorId, string> = {
  R: '<polygon points="12,2 22,12 12,22 2,12"/>',
  B: '<circle cx="12" cy="12" r="9"/>',
  Y: '<polygon points="12,2.5 22,20.5 2,20.5"/>',
  G: '<rect x="4" y="4" width="16" height="16"/>',
  O: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  V: `<polygon points="${starPoints()}"/>`,
  P: '<path d="M12 21 3.6 12.6a5 5 0 0 1 7.1-7.1L12 6.8l1.3-1.3a5 5 0 0 1 7.1 7.1z"/>',
  T: '<path d="M2 9.5q2.5-4 5-0t5 0 5 0 5 0M2 16.5q2.5-4 5-0t5 0 5 0 5 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  W: '<path d="M15.5 2.5a9.5 9.5 0 1 0 6 16.8A8 8 0 0 1 15.5 2.5z"/>',
  K: '<rect x="4" y="3" width="4" height="18"/><rect x="10" y="3" width="4" height="18"/><rect x="16" y="3" width="4" height="18"/>',
}

export const symbolSvg = (color: ColorId): string =>
  `<svg class="symbol" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SHAPES[color]}</svg>`

/** Background and symbol colour of a patch, read from the tokens `--car-<id>` and `--car-<id>-symbol`. */
export const patchStyle = (color: ColorId): string =>
  `--patch: var(--car-${color.toLowerCase()}); --patch-symbol: var(--car-${color.toLowerCase()}-symbol)`

/** A colour patch with its symbol and the double light and dark edge. */
export const patchHtml = (color: ColorId, extraClass = ''): string =>
  `<span class="patch ${extraClass}" style="${patchStyle(color)}" data-color="${color}">${symbolSvg(color)}</span>`

/** A tarp hides the colour: grey patch with a white question mark. */
export const tarpPatchHtml = (): string =>
  '<span class="patch patch-tarp"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/></svg></span>'
