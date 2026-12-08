import assert from 'node:assert/strict'
import { test } from 'node:test'
import { repaintCrimson } from './recolour.ts'
import recolour from './recolour.json' with { type: 'json' }
import { deltaE2000, parseHex, rgbToLab, type Rgb } from './spriteColours.ts'

const { body, highlight: light } = recolour.crimson

/** RGBA pixels of the given opaque colours, each `count` times. */
function pixelsOf(colours: [string, number][]): Uint8ClampedArray {
  const list = colours.flatMap(([colour, count]) => Array<string>(count).fill(colour))
  const pixels = new Uint8ClampedArray(list.length * 4)
  list.forEach((colour, index) => pixels.set([...parseHex(colour), 255], index * 4))
  return pixels
}
const colourAt = (pixels: Uint8ClampedArray, index: number): Rgb => [pixels[index * 4], pixels[index * 4 + 1], pixels[index * 4 + 2]]
const delta = (a: Rgb, b: string) => deltaE2000(rgbToLab(a), rgbToLab(parseHex(b)))

test('red paint with its shade and highlight turns the crimson of recolour.json, the highlight no lighter than its limit', () => {
  // The red of the sheets (#e01410) with a darker shade and a lighter, slightly orange highlight.
  const pixels = pixelsOf([['#e01410', 80], ['#a80c0a', 10], ['#ff5a30', 10]])
  repaintCrimson(pixels)
  assert.ok(delta(colourAt(pixels, 0), body.hex) < 3, `body ${colourAt(pixels, 0)}`)
  const highlight = colourAt(pixels, 95)
  assert.ok(rgbToLab(highlight)[0] <= rgbToLab(parseHex(light.hex))[0] + 0.5, `highlight ${highlight}`)
})

test('glass, chrome, tyres, white and yellow lights and an orange body are left as they are', () => {
  const others: [string, number][] = [['#3b6ea8', 1], ['#c8c8c8', 1], ['#2a2a2a', 1], ['#fff3c0', 1], ['#f6c020', 1], ['#F26B09', 1]]
  const pixels = pixelsOf([['#e01410', 50], ...others])
  repaintCrimson(pixels)
  others.forEach(([colour], index) => assert.deepEqual(colourAt(pixels, 50 + index), parseHex(colour), colour))
})

test('a sprite without red paint is untouched and a second run gives the same pixels as the first', () => {
  const orange = pixelsOf([['#F26B09', 20], ['#c8c8c8', 5]])
  const before = orange.slice()
  repaintCrimson(orange)
  assert.deepEqual(orange, before)
  const [first, second] = [pixelsOf([['#e01410', 30], ['#ff5a30', 5]]), pixelsOf([['#e01410', 30], ['#ff5a30', 5]])]
  repaintCrimson(first)
  repaintCrimson(second)
  assert.deepEqual(first, second)
})
