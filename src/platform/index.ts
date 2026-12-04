// Picks the adapter of this build. `VITE_PLATFORM` is replaced at build time, so a portal build keeps only its own
// adapter code (the other branches and their dynamic imports are removed).

import type { Language } from '../content/types.ts'
import { createLocalStore } from './localStore.ts'
import type { PlatformAdapter } from './types.ts'

export interface CreatePlatformOptions {
  language: Language
  /** `location.search`, read for the local adapter's `?ads=test`. */
  search: string
}

export async function createPlatform(options: CreatePlatformOptions): Promise<PlatformAdapter> {
  const store = createLocalStore()
  if (import.meta.env.VITE_PLATFORM === 'poki') return (await import('./poki.ts')).createPokiAdapter(store)
  if (import.meta.env.VITE_PLATFORM === 'crazygames') return (await import('./crazygames.ts')).createCrazyGamesAdapter(store)
  const { createLocalAdapter, parseLocalMode } = await import('./local.ts')
  return createLocalAdapter({ store, mode: parseLocalMode(options.search), language: options.language })
}
