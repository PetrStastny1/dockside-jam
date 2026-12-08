// The sprite files cut by tools/art/sprites.ts. Vite finds them at build time by name, so a new sheet needs no code.
// `vehicleSprite(type, direction, color)` gives the picture and whether to mirror it, `hullSprite(n)` a ferry hull,
// `paintedHullSprite(n, color)` the hull painted in a cargo colour; a sprite that has not been delivered gives
// `undefined` and the caller draws a stand-in.

import { createSpriteLookup } from './spriteNames.ts'

const files = import.meta.glob<string>('./sprites/*.webp', { eager: true, query: '?url', import: 'default' })

const sprites = createSpriteLookup(files)

export const vehicleSprite = sprites.vehicle
export const hullSprite = sprites.hull
export const paintedHullSprite = sprites.paintedHull
