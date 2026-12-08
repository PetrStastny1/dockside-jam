// Line icons of the game screen in one stroke width (BRIEF §9), drawn here so the game needs no icon library.

const PATHS = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
  space: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  schedule: '<path d="M9 6h12"/><path d="M9 12h12"/><path d="M9 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  pause: '<path d="M9 5v14"/><path d="M15 5v14"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8.5 11h7"/>',
  tide: '<path d="M2 10c2.5-3 5-3 7.5 0s5 3 7.5 0c1.5-1.8 3-2.2 5-1.5"/><path d="M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0c1.5-1.8 3-2.2 5-1.5"/>',
  rotate: '<rect x="9" y="2" width="10" height="16" rx="2"/><path d="M13 15h2"/><path d="M3 14a8 8 0 0 0 7 7"/><path d="M3 18v-4h4"/>',
} as const

export type IconName = keyof typeof PATHS

export const iconSvg = (name: IconName): string =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`

/** Coin of the wallet: a filled disc with an anchor. */
export const coinSvg = (): string =>
  '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="var(--coin)" stroke="var(--coin-edge)" stroke-width="1.5"/><g fill="none" stroke="var(--coin-edge)" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="7.5" r="1.4"/><path d="M12 9v8.5"/><path d="M7.5 13.5a4.5 4.5 0 0 0 9 0"/></g></svg>'

/** Direction arrow of a car, pointing north; the view rotates it. Outlined so it reads on every colour. */
export const arrowSvg = (): string =>
  '<svg class="arrow-shape" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 21 13h-5.5v8.5h-7V13H3z" fill="var(--arrow-fill)" stroke="var(--arrow-edge)" stroke-width="2" stroke-linejoin="round"/></svg>'

/** Painted "P" of an empty waiting place. */
export const parkingSvg = (): string =>
  '<svg class="parking-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 20V4h5.5a4.5 4.5 0 0 1 0 9H8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/**
 * Two chevrons of white paint pointing north, as on the ferry ramps of the reference.
 */
export const chevronSvg = (): string =>
  '<svg class="chevron-paint" viewBox="0 0 24 24" preserveAspectRatio="none" aria-hidden="true"><path d="M1 10.5 12 1l11 9.5v5.5L12 6.5 1 16zM1 18 12 8.5 23 18v5.5L12 14 1 23.5z" fill="currentColor"/></svg>'

/**
 * A painted arrow with a stem pointing up, the white arrows (↑ ← →) on the asphalt of the reference: 68 px long, its
 * head 34 px wide and 25 px deep, its stem 13 px wide.
 */
export const paintedArrowSvg = (): string =>
  '<svg class="chevron-paint arrow-paint" viewBox="0 0 34 68" preserveAspectRatio="none" aria-hidden="true"><path d="M17 0 34 25H23.5V68h-13V25H0z" fill="currentColor"/></svg>'

/** The head of that arrow alone (34 px wide, 25 px deep), where its stem does not fit in front of a car. */
export const paintedArrowHeadSvg = (): string =>
  '<svg class="chevron-paint arrow-head" viewBox="0 0 34 25" preserveAspectRatio="none" aria-hidden="true"><path d="M17 0 34 25H0z" fill="currentColor"/></svg>'

/**
 * The arrow of a car on a switch: the same head, its stem bent back to the left, so the arrow reads as one that turns
 * (LOG, v1.4 "Mechaniky"); drawn in the box of `paintedArrowSvg`.
 */
export const switchArrowSvg = (): string =>
  '<svg class="chevron-paint switch-arrow" viewBox="0 0 34 68" preserveAspectRatio="none" aria-hidden="true"><path d="M17 0 34 25H23.5V44C23.5 58 15 66 2 66H0V53H2C7 53 10.5 50 10.5 44V25H0z" fill="currentColor"/></svg>'

/** Painted outline of a car seen from the front, in an empty place on a ferry deck (as in the reference). */
export const deckCarSvg = (): string =>
  '<svg class="deck-mark" viewBox="0 0 24 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 7.5 7 3h10l2 4.5"/><path d="M2.5 7.5h19v5h-19z"/><path d="M4.5 12.5v2M19.5 12.5v2M9.5 10.5h5"/></g><g fill="currentColor"><circle cx="5.8" cy="10" r="1.1"/><circle cx="18.2" cy="10" r="1.1"/></g></svg>'
