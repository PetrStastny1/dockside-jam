// `npm run levels:fixed`: writes the fixed levels of docs/game/PROTOTYPE.md (BRIEF §5: the first ten and the
// lessons 21, 41, 61, 81) and the hand-designed one-way lesson 401 as level files with their tier and metrics. They
// get no `seed`, so the generator never overwrites them.

import { readFileSync } from 'node:fs'
import { tierAt } from '../../src/content/load.ts'
import type { Level } from '../../src/content/types.ts'
import { diskContent } from '../economy/diskContent.ts'
import { exactP, exploreLevel, fractionValue } from '../solver/explore.ts'
import { writeLevel } from './levelFiles.ts'

/** Campaign numbers of the fixed levels; 60, 80, 99 and 100 in PROTOTYPE.md are only candidates and get generated. */
const FIXED_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 21, 41, 61, 81, 401]

const prototype = readFileSync(new URL('../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>

/**
 * One-way lesson of Barcelona (decision of 4 Dec 2026, BRIEF "Rozšíření na 24 přístavů"): one one-way lane and one
 * helper switch car. The switch car faces west against the lane, so it waits until the first departure from the
 * right berth turns it north onto the free cell above; without the lane it would leave at once into the queue.
 */
levels['401'] = {
  grid: [6, 3],
  cars: [
    [0, 0, 'W', 'R', 1], [1, 0, 'W', 'B', 1], [2, 0, 'W', 'Y', 1], [3, 0, 'W', 'G', 1], [4, 0, 'W', 'O', 1],
    [5, 2, 'E', 'V', 1], [4, 2, 'E', 'P', 1], [3, 2, 'E', 'T', 1], [2, 2, 'E', 'W', 1], [1, 2, 'E', 'K', 1],
    [5, 1, 'W', 'P', 1],
  ],
  berths: [
    [['R', 1], ['B', 1], ['Y', 1], ['G', 1], ['O', 1]],
    [['V', 1], ['P', 2], ['T', 1], ['W', 1], ['K', 1]],
  ],
  switches: { '10': 1 },
  oneway: [[1, 1, 'E']],
}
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
