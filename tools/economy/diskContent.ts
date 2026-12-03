// The campaign content read from disk for Node tools and tests, in the same module shape `import.meta.glob` gives
// the browser (src/content/index.ts).

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { loadContent, type ContentModules } from '../../src/content/load.ts'
import type { Content } from '../../src/content/types.ts'

const contentDir = new URL('../../src/content/', import.meta.url)
const readJson = (path: string): unknown => JSON.parse(readFileSync(new URL(path, contentDir), 'utf8'))

export function diskContentModules(): ContentModules {
  const ports: Record<string, unknown> = {}
  const levels: Record<string, () => Promise<unknown>> = {}
  for (const folder of readdirSync(new URL('ports/', contentDir))) {
    ports[`./ports/${folder}/port.json`] = readJson(`ports/${folder}/port.json`)
    if (!existsSync(new URL(`ports/${folder}/levels/`, contentDir))) continue
    for (const file of readdirSync(new URL(`ports/${folder}/levels/`, contentDir))) {
      levels[`./ports/${folder}/levels/${file}`] = async () => readJson(`ports/${folder}/levels/${file}`)
    }
  }
  return {
    campaign: readJson('campaign.json'),
    ports,
    levels,
    economy: readJson('economy.json'),
    bands: readJson('bands.json'),
    fleet: readJson('fleet.json'),
  }
}

export const diskContent = (modules: ContentModules = diskContentModules()): Content =>
  loadContent(modules, { requireAllLevels: false })
