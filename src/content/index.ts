// Entry point of the campaign content in the browser. Vite finds port folders and level files at build time, so a
// new port needs only its folder and an entry at the end of campaign.json.

import bands from './bands.json' with { type: 'json' }
import campaign from './campaign.json' with { type: 'json' }
import economy from './economy.json' with { type: 'json' }
import fleet from './fleet.json' with { type: 'json' }
import { ContentError, loadContent } from './load.ts'
import type { Content, IntroBackdrop } from './types.ts'
import intro from './ui/intro.json' with { type: 'json' }
import { validateIntroBackdrop } from './validate.ts'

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

/** Quay edge of the title-screen pictures `ui/intro-*.webp`. Throws `ContentError` when `ui/intro.json` is invalid. */
export function loadIntroBackdrop(): IntroBackdrop {
  const problems = validateIntroBackdrop(intro)
  if (problems.length > 0) throw new ContentError(problems)
  return intro as IntroBackdrop
}
