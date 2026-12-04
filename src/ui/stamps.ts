// Port stamps of the ship log (BRIEF §7 "Lodní deník"): the port's shape, ink and motif from `port.json`. The gold
// stamp is the same stamp in gold; a stamp not earned yet is a faint outline.

import type { Ornament, Stamp } from '../content/types.ts'

const MOTIFS: Record<Ornament, string> = {
  waves: '<path d="M-14-4q3.5-6 7 0t7 0 7 0 7 0M-14 6q3.5-6 7 0t7 0 7 0 7 0" fill="none" stroke-width="3"/>',
  stars: '<path d="M0-14 3.7-4.2 14-4.2 5.8 2.3 8.9 12.8 0 6.5-8.9 12.8-5.8 2.3-14-4.2-3.7-4.2z" stroke="none"/>',
  stripes: '<path d="M-13-7h26M-13 0h26M-13 7h26" fill="none" stroke-width="3"/>',
  anchor: '<g fill="none" stroke-width="3"><circle cx="0" cy="-9" r="3"/><path d="M0-6V12M-9 3a9 9 0 0 0 18 0M-5-1h10"/></g>',
  leaf: '<path d="M-12 12C-12-7 2-14 14-14 14 0 5 12-12 12zM-12 12 5-5" stroke-width="2.5"/>',
  crown: '<path d="M-14 9V-9l7 7 7-11 7 11 7-7V9z" stroke="none"/>',
  sun: '<g stroke-width="3"><circle r="6" stroke="none"/><path d="M0-14v4M0 10v4M-14 0h4M10 0h4M-10-10l3 3M7 7l3 3M-10 10l3-3M7-7l3-3" fill="none"/></g>',
  snow: '<path d="M0-14V14M-12-7 12 7M-12 7 12-7" fill="none" stroke-width="3"/>',
}

const OUTLINES: Record<Stamp['shape'], string> = {
  circle: '<circle r="27"/>',
  hex: '<path d="M0-28 24-14V14L0 28-24 14V-14z"/>',
  shield: '<path d="M-24-24H24V2C24 16 12 24 0 28-12 24-24 16-24 2z"/>',
  star: '<path d="M0-29 7-10 28-10 11 3 17 24 0 12-17 24-11 3-28-10-7-10z"/>',
}

/** `port`: the earned stamp in its ink; `gold`: the gold stamp; `none`: not earned yet. */
export function stampSvg(stamp: Stamp, state: 'port' | 'gold' | 'none'): string {
  const ink = state === 'gold' ? 'var(--coin)' : state === 'port' ? stamp.ink : 'var(--slot-line)'
  return `<svg class="stamp-art" data-state="${state}" viewBox="-32 -32 64 64" aria-hidden="true">
    <g fill="none" stroke="${ink}" stroke-width="3" stroke-dasharray="${state === 'none' ? '4 4' : 'none'}">${OUTLINES[stamp.shape]}</g>
    ${state === 'none' ? '' : `<g fill="${ink}" stroke="${ink}">${MOTIFS[stamp.motif]}</g>`}
  </svg>`
}
