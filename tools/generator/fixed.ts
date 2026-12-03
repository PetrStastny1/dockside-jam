// `npm run levels:fixed`: writes the fixed levels of docs/game/PROTOTYPE.md (BRIEF §5: the first ten and the
// lessons 21, 41, 61, 81) as level files with their tier and metrics. They get no `seed`, so the generator never
// overwrites them.

import { readFileSync } from 'node:fs'
import { tierAt } from '../../src/content/load.ts'
import type { Level } from '../../src/content/types.ts'
import { diskContent } from '../economy/diskContent.ts'
import { exactP, exploreLevel, fractionValue } from '../solver/explore.ts'
import { writeLevel } from './levelFiles.ts'

/** Campaign numbers of the fixed levels; 60, 80, 99 and 100 in PROTOTYPE.md are only candidates and get generated. */
const FIXED_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 21, 41, 61, 81]

const prototype = readFileSync(new URL('../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>
const content = diskContent()

for (const campaignNumber of FIXED_LEVELS) {
  const { port } = content.ports[Math.ceil(campaignNumber / content.levelsPerPort) - 1]
  const levelNumber = campaignNumber - (Math.ceil(campaignNumber / content.levelsPerPort) - 1) * content.levelsPerPort
  const level = levels[String(campaignNumber)]
  const exploration = exploreLevel(level)
  if (!exploration) throw new Error(`level ${campaignNumber}: above the state limit`)
  const { root } = exploration
  writeLevel(port.id, levelNumber, {
    ...level,
    tier: tierAt(content.bands, port, levelNumber),
    metrics: { p: fractionValue(exactP(root)), k: root.k, solutions: root.solutions.toString(), targetOccupancy: root.peak },
  })
  process.stdout.write(`${port.id} ${levelNumber} (${campaignNumber}) written\n`)
}
