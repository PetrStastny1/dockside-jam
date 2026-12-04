// The sprite files cut by tools/art/sprites.ts. Vite finds them at build time by name, so a new sheet needs no code.

import type { ColorId } from '../../content/types.ts'
import { parseSpriteFileName, type SpriteKind } from './sprites.ts'

const files = import.meta.glob<string>('./sprites/*.webp', { eager: true, query: '?url', import: 'default' })

const urls = new Map<string, string>()
for (const [path, url] of Object.entries(files)) {
  const sprite = parseSpriteFileName(path.slice(path.lastIndexOf('/') + 1))
  if (sprite) urls.set(`${sprite.kind}:${sprite.color}`, url)
}

/** URL of the sprite, or `null` when that kind or colour has not been delivered yet. */
export const spriteUrl = (kind: SpriteKind, color: ColorId): string | null => urls.get(`${kind}:${color}`) ?? null
