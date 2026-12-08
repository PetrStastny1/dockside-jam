// Repaints the red vehicle sprites crimson (BRIEF v1.4, "Červená auta přebarvená skriptem"): the red of the delivered
// sheets is too close to the orange. A step of `npm run art:sprites` on the pixels cut from the source sheet, so running
// it again gives the same sprites; the delivered sheets stay as they are.
//
// The target (recolour.json) is OKLCH: body #A50A0A, highlights no lighter than #D03838, a step darker than Petr's
// #B80C0C and #E04040 so the red stays at least 20 ΔE2000 from the orange in every sprite (BRIEF v1.4, "Po náčrtu 4",
// 7). Only the paint moves: pixels of a red hue (OKLCH 5–38°, fading out by 44°; the paint of the sheets lies at 20–30°,
// the orange at 40° and more) and a paint chroma, with a soft edge in hue and chroma so the shading does not tear. Glass
// (blue), chrome, tyres and white or yellow lights are left out by hue or chroma. The paint of a sprite is moved as a
// whole in OKLCH: its mean lightness and chroma to those of the target, every hue to the target hue (no orange tint in
// the highlights), the brightest no lighter than the highlight limit.

import recolour from './recolour.json' with { type: 'json' }

const CRIMSON = recolour.crimson

type Oklab = [number, number, number]

const toLinear = (value: number) => {
  const channel = value / 255
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}
const toByte = (value: number) => Math.round(255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055))

function toOklab(r: number, g: number, b: number): Oklab {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

/** Linear sRGB of an OKLab colour, possibly outside 0–1. */
function toLinearRgb([lightness, a, b]: Oklab): [number, number, number] {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}

/** The colour at `lightness` and `hue` (degrees) with the given chroma, or the most chroma that stays in sRGB. */
function inGamut(lightness: number, chroma: number, hue: number): [number, number, number] {
  const angle = (hue * Math.PI) / 180
  const at = (c: number) => toLinearRgb([lightness, c * Math.cos(angle), c * Math.sin(angle)])
  const fits = (c: number) => at(c).every((channel) => channel >= -1e-6 && channel <= 1 + 1e-6)
  let [low, high] = [0, chroma]
  if (!fits(high)) {
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2
      if (fits(middle)) low = middle
      else high = middle
    }
    high = low
  }
  return at(high).map((channel) => toByte(Math.min(1, Math.max(0, channel)))) as [number, number, number]
}

const hueOf = ([, a, b]: Oklab) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
const chromaOf = ([, a, b]: Oklab) => Math.hypot(a, b)
const ramp = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)))

/** How much a pixel is red paint, 0–1: its hue in the window (soft over its last degrees), its chroma above chrome. */
function paintShare(colour: Oklab): number {
  const hue = hueOf(colour)
  // Hues just below 0° (a red going pink) count as negative, so the window runs across 0°.
  const signed = hue > 180 ? hue - 360 : hue
  const { hue: window, chroma } = CRIMSON.paint
  return ramp(signed, window[0] - window[2], window[0]) * ramp(-signed, -window[1] - window[2], -window[1]) * ramp(chromaOf(colour), chroma[0], chroma[1])
}

/**
 * Repaints the red paint of RGBA `pixels` (one sprite, straight alpha) crimson in place. The opaque pixels set the mean
 * of the paint (the soft edge would pull it towards the background); every pixel with paint in it moves by its share.
 */
export function repaintCrimson(pixels: Uint8ClampedArray): void {
  const colours: Oklab[] = []
  const shares: number[] = []
  let [weight, lightness, chroma] = [0, 0, 0]
  for (let at = 0; at < pixels.length; at += 4) {
    const colour = toOklab(pixels[at], pixels[at + 1], pixels[at + 2])
    const share = pixels[at + 3] === 0 ? 0 : paintShare(colour)
    colours.push(colour)
    shares.push(share)
    if (pixels[at + 3] < CRIMSON.opaque || share === 0) continue
    weight += share
    lightness += share * colour[0]
    chroma += share * chromaOf(colour)
  }
  if (weight === 0) return
  const [lightnessScale, chromaScale] = [CRIMSON.body.l / (lightness / weight), CRIMSON.body.c / (chroma / weight)]
  colours.forEach((colour, index) => {
    const share = shares[index]
    if (share === 0) return
    const target = inGamut(Math.min(CRIMSON.highlight.l, colour[0] * lightnessScale), chromaOf(colour) * chromaScale, CRIMSON.body.h)
    for (let channel = 0; channel < 3; channel++) {
      const at = index * 4 + channel
      pixels[at] = Math.round(pixels[at] + (target[channel] - pixels[at]) * share)
    }
  })
}
