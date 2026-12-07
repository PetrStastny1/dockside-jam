// Line icons of the game screen in one stroke width (BRIEF §9), drawn here so the game needs no icon library.

const PATHS = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
  space: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  schedule: '<path d="M9 6h12"/><path d="M9 12h12"/><path d="M9 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
  pause: '<path d="M9 5v14"/><path d="M15 5v14"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8.5 11h7"/>',
  tide: '<path d="M2 10c2.5-3 5-3 7.5 0s5 3 7.5 0c1.5-1.8 3-2.2 5-1.5"/><path d="M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0c1.5-1.8 3-2.2 5-1.5"/>',
  turn: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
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

/** Chevrons painted on the ramp of a ferry, pointing on board. */
export const rampSvg = (): string =>
  '<svg class="ramp-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l7-6 7 6M5 19l7-6 7 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** Thin arrow painted on a parking lane, pointing north; the screen turns it towards the quay. */
export const laneArrowSvg = (): string =>
  '<svg class="lane-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M6.5 10.5 12 5l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
