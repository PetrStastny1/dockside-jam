// The harbour backdrop of a port (BRIEF §9 "Kulisa"): a delivered picture when the port has one, otherwise a drawn
// stand-in from `placeholderBg`, with the bought upgrades on top. Used by the game screen and the Harbour screen.
//
// One alignment rule places it: the quay edge of the picture (portrait y 40 %, landscape y 52 % and x 50 %) lies on
// the ramp line of the layout, and the scale is the smallest that still covers the whole frame.

import type { Port, Skyline, Upgrade, UpgradeShape } from '../../content/types.ts'

export type Orientation = 'portrait' | 'landscape'

/** Size of the picture in its own pixels (docs/art/PROMPTY.md). */
export const BACKDROP_SIZE: Record<Orientation, { width: number; height: number }> = {
  portrait: { width: 1024, height: 1536 },
  landscape: { width: 1536, height: 1024 },
}

/** Quay edge in fractions of the picture. In portrait only the horizontal edge counts. */
const QUAY: Record<Orientation, { x: number; y: number }> = {
  portrait: { x: 0.5, y: 0.4 },
  landscape: { x: 0.5, y: 0.52 },
}

export interface BackdropFrame {
  width: number
  height: number
  /** Ramp line, from the top of the frame. */
  quayY: number
  /** Landscape: border between the left column and the grid, from the left of the frame. */
  quayX: number
}

export interface Placement {
  left: number
  top: number
  width: number
  height: number
}

/** Where the picture goes so its quay edge meets the ramp line and it covers the frame with the smallest scale. */
export function backdropPlacement(orientation: Orientation, frame: BackdropFrame): Placement {
  const size = BACKDROP_SIZE[orientation]
  const quay = QUAY[orientation]
  const aspect = size.width / size.height
  // Smallest picture height that reaches every edge of the frame from the anchored quay edge.
  const needs = [frame.quayY / quay.y, (frame.height - frame.quayY) / (1 - quay.y)]
  if (orientation === 'portrait') needs.push(frame.width / aspect)
  else needs.push(frame.quayX / quay.x / aspect, (frame.width - frame.quayX) / (1 - quay.x) / aspect)
  const height = Math.max(...needs)
  const width = height * aspect
  const left = orientation === 'portrait' ? (frame.width - width) / 2 : frame.quayX - width * quay.x
  return { left, top: frame.quayY - height * quay.y, width, height }
}

// ---------------------------------------------------------------------------------------------------------------
// Drawn stand-in

const DARK = 'var(--backdrop-shade)'
const LIGHT = 'var(--backdrop-light)'

/** Repeats a building unit along the far shore. `unit(x, index)` returns the shapes of one unit at `x`. */
function repeat(from: number, to: number, step: number, unit: (x: number, index: number) => string): string {
  let shapes = ''
  for (let x = from, index = 0; x < to; x += step, index++) shapes += unit(x, index)
  return shapes
}

/** Silhouette of the town on the far shore, standing on `base` and at most `height` tall. */
function skylineShapes(skyline: Skyline, width: number, base: number, height: number, accent: string): string {
  const h = (fraction: number) => base - height * fraction
  const vary = (index: number) => [0.55, 0.8, 0.65, 0.95, 0.7, 0.6][index % 6]
  switch (skyline) {
    case 'village':
      return (
        repeat(0, width, 70, (x, i) => `<rect x="${x + 6}" y="${h(vary(i) * 0.7)}" width="56" height="${height * vary(i) * 0.7}" fill="${LIGHT}"/><path d="M${x + 2} ${h(vary(i) * 0.7)}l32-18 32 18z" fill="${accent}"/>`) +
        `<rect x="${width * 0.46}" y="${h(1)}" width="34" height="${height}" fill="${LIGHT}"/><path d="M${width * 0.46 - 4} ${h(1)}l21-26 21 26z" fill="${accent}"/>`
      )
    case 'lagoon':
      return repeat(0, width, 90, (x, i) =>
        i % 3 === 1
          ? `<rect x="${x + 10}" y="${h(0.55)}" width="70" height="${height * 0.55}" fill="${LIGHT}"/><circle cx="${x + 45}" cy="${h(0.55)}" r="26" fill="${accent}"/>`
          : `<rect x="${x + 4}" y="${h(vary(i) * 0.6)}" width="80" height="${height * vary(i) * 0.6}" fill="${LIGHT}"/><rect x="${x + 60}" y="${h(vary(i))}" width="16" height="${height * vary(i)}" fill="${accent}"/>`,
      )
    case 'cliff':
      return `<path d="M0 ${base}V${h(0.6)}Q${width / 2} ${h(0.75)} ${width} ${h(0.55)}V${base}z" fill="${DARK}"/>` +
        repeat(20, width, 60, (x, i) => `<rect x="${x}" y="${h(0.6 + vary(i) * 0.3)}" width="40" height="${height * vary(i) * 0.3}" fill="${LIGHT}"/>`)
    case 'fjord':
      return repeat(-60, width, 220, (x, i) => `<path d="M${x} ${base}L${x + 140} ${h(vary(i) + 0.05)}L${x + 300} ${base}z" fill="${i % 2 ? accent : DARK}"/>`)
    case 'cranes':
      return repeat(30, width, 160, (x, i) => `<path d="M${x} ${base}V${h(0.95)}M${x - 20} ${h(0.85)}H${x + 110}M${x + 90} ${h(0.85)}V${h(0.5)}" stroke="${accent}" stroke-width="10" fill="none"/><rect x="${x + 30}" y="${h(0.3)}" width="70" height="${height * 0.3}" fill="${i % 2 ? LIGHT : DARK}"/>`)
    case 'gables':
      return repeat(0, width, 54, (x, i) => `<path d="M${x + 4} ${base}V${h(vary(i) * 0.75)}l24-${height * 0.22} 24 ${height * 0.22}V${base}z" fill="${i % 2 ? accent : LIGHT}"/>`)
    case 'rocks':
      return repeat(-40, width, 130, (x, i) => `<ellipse cx="${x + 65}" cy="${base}" rx="80" ry="${height * vary(i) * 0.8}" fill="${i % 2 ? DARK : accent}"/>`)
    case 'walls':
      return `<rect x="0" y="${h(0.5)}" width="${width}" height="${height * 0.5}" fill="${accent}"/>` +
        repeat(0, width, 40, (x) => `<rect x="${x}" y="${h(0.6)}" width="22" height="${height * 0.1}" fill="${accent}"/>`) +
        repeat(60, width, 260, (x) => `<rect x="${x}" y="${h(0.95)}" width="50" height="${height * 0.95}" fill="${DARK}"/>`)
    case 'canal':
      return repeat(0, width, 44, (x, i) => `<rect x="${x + 2}" y="${h(vary(i))}" width="40" height="${height * vary(i)}" fill="${i % 3 === 0 ? accent : LIGHT}"/><rect x="${x + 14}" y="${h(vary(i) * 0.7)}" width="14" height="14" fill="${DARK}"/>`)
    case 'bridge':
      return `<rect x="0" y="${h(0.55)}" width="${width}" height="16" fill="${accent}"/>` +
        repeat(0, width, 120, (x) => `<path d="M${x} ${base}V${h(0.5)}H${x + 120}V${base}H${x + 100}A40 40 0 0 0 ${x + 20} ${base}z" fill="${accent}"/>`)
    case 'hills':
      return repeat(-80, width, 260, (x, i) => `<ellipse cx="${x + 130}" cy="${base}" rx="170" ry="${height * vary(i)}" fill="${i % 2 ? DARK : accent}"/><rect x="${x + 110}" y="${h(vary(i) * 0.9)}" width="30" height="22" fill="${LIGHT}"/>`)
    case 'bastion':
      return `<path d="M${width * 0.2} ${base}L${width * 0.28} ${h(0.7)}H${width * 0.72}L${width * 0.8} ${base}z" fill="${accent}"/>` +
        repeat(0, width, 90, (x, i) => `<rect x="${x + 8}" y="${h(vary(i) * 0.5)}" width="70" height="${height * vary(i) * 0.5}" fill="${LIGHT}"/>`)
  }
}

/** Waves as light strokes over a sea rectangle. */
function waves(x: number, y: number, width: number, height: number): string {
  let shapes = ''
  for (let row = 0; row < 6; row++) {
    const waveY = y + (height * (row + 0.6)) / 6
    const offset = (row % 2) * 70
    for (let waveX = x + 30 + offset; waveX < x + width - 60; waveX += 180) {
      shapes += `<path d="M${waveX} ${waveY}q15-10 30 0t30 0" fill="none" stroke="var(--backdrop-foam)" stroke-width="5" stroke-linecap="round"/>`
    }
  }
  return shapes
}

function placeholderShapes(port: Port, orientation: Orientation): string {
  const { width, height } = BACKDROP_SIZE[orientation]
  const { sea, stone, accent, skyline } = port.placeholderBg
  const quayY = height * QUAY[orientation].y
  const shoreY = orientation === 'portrait' ? height * 0.07 : height * 0.08
  const seaWidth = orientation === 'portrait' ? width : width * QUAY.landscape.x
  const edge = 'var(--backdrop-edge)'
  return [
    `<rect width="${width}" height="${height}" fill="${stone}"/>`,
    `<rect width="${width}" height="${shoreY + 2}" fill="${sea}"/>`,
    `<rect width="${width}" height="${shoreY + 2}" fill="${LIGHT}"/>`,
    skylineShapes(skyline, width, shoreY, shoreY * 0.9, accent),
    `<rect y="${shoreY}" width="${seaWidth}" height="${quayY - shoreY}" fill="${sea}"/>`,
    waves(0, shoreY, seaWidth, quayY - shoreY),
    `<rect y="${quayY - 6}" width="${seaWidth}" height="14" fill="${edge}"/>`,
    orientation === 'landscape' ? `<rect x="${seaWidth - 6}" y="${shoreY}" width="14" height="${quayY - shoreY + 8}" fill="${edge}"/>` : '',
  ].join('')
}

// ---------------------------------------------------------------------------------------------------------------
// Upgrades

/** Each shape in a 100 × 60 box standing on its bottom edge; `a`, `b`, `c` are its fill colours. */
function upgradeShape(shape: UpgradeShape, [a, b = a, c = b]: string[]): string {
  const line = 'stroke="var(--backdrop-ink)" stroke-width="2"'
  switch (shape) {
    case 'planter':
      return `<g ${line}><rect x="8" y="40" width="22" height="18" fill="${a}"/><rect x="39" y="40" width="22" height="18" fill="${a}"/><rect x="70" y="40" width="22" height="18" fill="${a}"/></g><g fill="var(--backdrop-green)"><circle cx="19" cy="34" r="10"/><circle cx="50" cy="34" r="10"/><circle cx="81" cy="34" r="10"/></g>`
    case 'awning':
      return `<g ${line}><path d="M10 58V22M90 58V22" fill="none"/><path d="M4 22 14 6h72l10 16z" fill="${a}"/><path d="M30 6l-4 16M50 6v16M70 6l4 16" stroke="${b}" stroke-width="6"/></g>`
    case 'railing':
      return `<g ${line} fill="${a}"><rect x="4" y="24" width="92" height="5"/><rect x="4" y="40" width="92" height="5"/>${[6, 28, 50, 72, 92].map((x) => `<rect x="${x - 2}" y="20" width="5" height="38"/>`).join('')}</g>`
    case 'crane':
      return `<g ${line} fill="none"><path d="M30 58V6M20 10h70M84 10v26" stroke="${a}" stroke-width="6"/><rect x="76" y="36" width="16" height="10" fill="${b}"/></g>`
    case 'boat':
      return `<g ${line}><path d="M8 44h84l-12 14H20z" fill="${a}"/><path d="M50 44V4" fill="none"/><path d="M52 8 80 40H52z" fill="${b}"/></g>`
    case 'lighthouse':
      return `<g ${line}><path d="M40 58 44 14h12l4 44z" fill="${b}"/><path d="M42 30h16M41 44h18" stroke="${a}" stroke-width="6"/><rect x="42" y="4" width="16" height="10" fill="${a}"/><circle cx="50" cy="9" r="3" fill="var(--color-focus)"/></g>`
    case 'lamps':
      return `<g ${line}>${[20, 50, 80].map((x) => `<path d="M${x} 58V14" fill="none" stroke-width="3"/><circle cx="${x}" cy="12" r="6" fill="${b}"/><rect x="${x - 6}" y="54" width="12" height="4" fill="${a}"/>`).join('')}</g>`
    case 'bench':
      return `<g ${line}><rect x="10" y="30" width="80" height="8" fill="${a}"/><rect x="10" y="40" width="80" height="6" fill="${a}"/><path d="M18 46v12M82 46v12" stroke-width="4"/></g>`
    case 'kiosk':
      return `<g ${line}><rect x="24" y="24" width="52" height="34" fill="${b}"/><path d="M18 26 50 6l32 20z" fill="${a}"/><rect x="34" y="34" width="32" height="12" fill="${c}"/></g>`
    case 'flag':
      return `<g ${line}><path d="M30 58V4" fill="none" stroke-width="3"/><path d="M31 6h44l-8 10 8 10H31z" fill="${a}"/></g>`
    case 'bollard':
      return `<g ${line} fill="${a}">${[20, 50, 80].map((x) => `<rect x="${x - 7}" y="32" width="14" height="26" rx="6"/>`).join('')}</g>`
    case 'tree':
      return `<g ${line}><rect x="46" y="34" width="8" height="24" fill="${b}"/><circle cx="50" cy="24" r="20" fill="${a === b ? 'var(--backdrop-green)' : a}"/></g>`
  }
}

function upgradeShapes(upgrades: Upgrade[], orientation: Orientation): string {
  const { width, height } = BACKDROP_SIZE[orientation]
  return upgrades
    .map(({ id, placeholder: { shape, x, y, w, h, colors } }) => {
      const box = `x="${(x * width) / 100}" y="${(y * height) / 100}" width="${(w * width) / 100}" height="${(h * height) / 100}"`
      return `<svg ${box} viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" data-upgrade="${id}">${upgradeShape(shape, colors)}</svg>`
    })
    .join('')
}

export interface BackdropOptions {
  orientation: Orientation
  /** IDs of the bought upgrades; only these are drawn. */
  upgrades: readonly string[]
  /** URL of the delivered picture for this orientation; without it the stand-in is drawn. */
  imageUrl: string | null
}

/** The backdrop as one SVG in the picture's own coordinates; size and place it with `backdropPlacement`. */
export function backdropSvg(port: Port, { orientation, upgrades, imageUrl }: BackdropOptions): string {
  const { width, height } = BACKDROP_SIZE[orientation]
  const picture = imageUrl
    ? `<image href="${imageUrl}" width="${width}" height="${height}" preserveAspectRatio="none"/>`
    : placeholderShapes(port, orientation)
  const bought = port.upgrades.filter((upgrade) => upgrades.includes(upgrade.id))
  return `<svg class="backdrop-picture" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true" data-orientation="${orientation}">${picture}${upgradeShapes(bought, orientation)}</svg>`
}
