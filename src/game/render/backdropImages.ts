// Delivered backdrop pictures `ports/<portId>/bg-portrait.webp` and `bg-landscape.webp`. Vite finds them at build
// time, so a picture only needs to be dropped into the port folder; until then the drawn stand-in is used.

import type { Orientation } from './backdrop.ts'

const pictures = import.meta.glob<string>('../../content/ports/*/bg-*.webp', { eager: true, query: '?url', import: 'default' })

export function backdropImageUrl(portId: string, orientation: Orientation): string | null {
  return pictures[`../../content/ports/${portId}/bg-${orientation}.webp`] ?? null
}
