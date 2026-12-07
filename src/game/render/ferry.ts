// A ferry seen from above, bow towards the sea and the open stern towards the ramp. The skin changes only hull,
// stripe, cabin, ornament and the gold trim; the ferry colour, symbol, capacity, berth mark and pair code are drawn by
// the screen around it, so a skin can never hide game information (BRIEF §9).

import type { FerrySkin, Ornament, SkinLook } from '../../content/types.ts'

export interface FerryLook {
  look: SkinLook
  /** The gold variant of a port skin: gold trim, flag and ornament. */
  gold: FerrySkin['gold'] | null
}

/** Ornaments in a 12 × 12 box centred on the cabin roof. */
const ORNAMENTS: Record<Ornament, string> = {
  waves: '<path d="M-6-2q1.5-2.5 3 0t3 0 3 0 3 0M-6 3q1.5-2.5 3 0t3 0 3 0 3 0" fill="none" stroke-width="1.6"/>',
  stars: '<path d="M0-6 1.6-1.8 6-1.8 2.5 1 3.8 5.5 0 2.8-3.8 5.5-2.5 1-6-1.8-1.6-1.8z" stroke="none"/>',
  stripes: '<path d="M-6-3h12M-6 0h12M-6 3h12" fill="none" stroke-width="1.6"/>',
  anchor: '<g fill="none" stroke-width="1.5"><circle cx="0" cy="-4" r="1.4"/><path d="M0-2.6V5M-4 1.5a4 4 0 0 0 8 0M-2.5-.5h5"/></g>',
  leaf: '<path d="M-5 5C-5-3 1-6 6-6 6 0 2 5-5 5zM-5 5 2-2" stroke-width="1.2"/>',
  crown: '<path d="M-6 4V-4l3 3 3-5 3 5 3-3v8z" stroke="none"/>',
  sun: '<g stroke-width="1.4"><circle cx="0" cy="0" r="2.8" stroke="none"/><path d="M0-6v2M0 4v2M-6 0h2M4 0h2M-4.2-4.2l1.4 1.4M2.8 2.8l1.4 1.4M-4.2 4.2l1.4-1.4M2.8-2.8l1.4-1.4" fill="none"/></g>',
  snow: '<path d="M0-6V6M-5.2-3 5.2 3M-5.2 3 5.2-3" fill="none" stroke-width="1.6"/>',
}

/** Pixel size of the hull sprites `ferry-<n>.webp`: bow up, open deck, ramp down (they differ by a few pixels). */
const HULL_BOX = [317, 512] as const

/** The drawn ship in a 100 × 140 box: for the shell screens, and in the game only if a hull sprite is missing. */
export function ferrySvg({ look, gold }: FerryLook): string {
  const trim = gold ? gold.trim : look.stripe
  const flag = gold
    ? `<path d="M50 14V3" stroke="${gold.trim}" stroke-width="2"/><path d="M50 3h12l-3 3.5 3 3.5H50z" fill="${gold.flag}"/>`
    : ''
  const ornamentColor = gold ? gold.trim : look.stripe
  return `<svg class="ferry-ship" viewBox="0 0 100 140" aria-hidden="true">
  <path d="M50 4C78 10 94 28 94 52v76q0 8-8 8H14q-8 0-8-8V52C6 28 22 10 50 4z" fill="${look.hull}" stroke="${trim}" stroke-width="${gold ? 4 : 2.5}"/>
  <path d="M50 11C73 16 87 31 87 52v72H13V52c0-21 14-36 37-41z" fill="none" stroke="${look.stripe}" stroke-width="4"/>
  ${flag}
  <rect x="28" y="16" width="44" height="18" rx="5" fill="${look.cabin}" stroke="var(--vehicle-outline)" stroke-width="1"/>
  <g transform="translate(50 25)" fill="${ornamentColor}" stroke="${ornamentColor}">${ORNAMENTS[look.ornament]}</g>
  <rect x="18" y="40" width="64" height="92" rx="4" fill="var(--ferry-deck)"/>
</svg>`
}

/** The next ferry as a small ship in its colour (`--patch`), bow up; the screen puts the colour symbol on its deck. */
export const miniFerrySvg = (): string =>
  '<svg class="next-ship" viewBox="0 0 100 140" aria-hidden="true"><path d="M50 4C78 10 94 28 94 52v76q0 8-8 8H14q-8 0-8-8V52C6 28 22 10 50 4z" fill="var(--patch)" stroke="var(--car-edge-light)" stroke-width="6"/><rect x="28" y="20" width="44" height="18" rx="5" fill="var(--car-edge-light)"/></svg>'

/**
 * The skin over a hull sprite (`ferry-<n>.webp`, in its pixel box): a swallow-tailed pennant on the front of the bridge,
 * between the lifebuoys, with the ornament, in the cabin and stripe colours, gold for the gold variant. Several skins
 * share a hull, so the pennant tells them apart; it stays under the cut top of the ferry (layout.ts `HULL.crop`) and
 * clear of the deck, the ramp and their colour symbols. It is positioned so it paints over the sprite, whose shadow
 * filter would otherwise lift the sprite above it.
 */
export function ferrySkinOverlaySvg({ look, gold }: FerryLook): string {
  const edge = gold ? gold.trim : look.stripe
  const field = gold ? gold.flag : look.cabin
  return `<svg class="ferry-skin" viewBox="0 0 ${HULL_BOX[0]} ${HULL_BOX[1]}" preserveAspectRatio="none" style="position: relative" aria-hidden="true">
  <path d="M125 178h66l-13 18 13 18h-66z" fill="${field}" stroke="${edge}" stroke-width="${gold ? 6 : 4}" stroke-linejoin="round"/>
  <g transform="translate(150 196) scale(1.5)" fill="${edge}" stroke="${edge}">${ORNAMENTS[look.ornament]}</g>
</svg>`
}
