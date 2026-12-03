// Entry point of the campaign content in the browser. Vite finds port folders and level files at build time, so a
// new port needs only its folder and an entry at the end of campaign.json.

import bands from './bands.json' with { type: 'json' }
import campaign from './campaign.json' with { type: 'json' }
import economy from './economy.json' with { type: 'json' }
import fleet from './fleet.json' with { type: 'json' }
import { loadContent } from './load.ts'
import type { Content } from './types.ts'

/** Throws `ContentError` when a content file breaks its schema. */
export function loadGameContent(): Content {
  return loadContent(
    {
      campaign,
      ports: import.meta.glob('./ports/*/port.json', { eager: true, import: 'default' }),
      levels: import.meta.glob('./ports/*/levels/*.json', { import: 'default' }),
      economy,
      bands,
      fleet,
    },
    { requireAllLevels: false },
  )
}
