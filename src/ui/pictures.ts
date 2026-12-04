// Delivered pictures of the title screen and the route map (`src/content/ui/*.webp`), found at build time so they load
// lazily as files instead of travelling in the start payload.

import type { Orientation } from '../game/render/backdrop.ts'

const pictures = import.meta.glob<string>('../content/ui/*.webp', { eager: true, query: '?url', import: 'default' })

export function screenPictureUrl(screen: 'intro' | 'map', orientation: Orientation): string | null {
  return pictures[`../content/ui/${screen}-${orientation}.webp`] ?? null
}

/** Orientation of the title and map pictures: landscape when the window is wider than tall. */
export const LANDSCAPE_PICTURE_QUERY = '(orientation: landscape)'
