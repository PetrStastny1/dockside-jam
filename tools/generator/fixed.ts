// `npm run levels:fixed`: writes the fixed levels of docs/game/PROTOTYPE.md (BRIEF §5: the first ten and the
// lessons 21, 41, 61, 81; 21 adjusted for the two-cell van), the hand-designed one-way lesson 401 and hard level 405 as level files with their tier and metrics. They
// get no `seed`, so the generator never overwrites them.

import { readFileSync } from 'node:fs'
import { tierAt } from '../../src/content/load.ts'
import type { Level } from '../../src/content/types.ts'
import { diskContent } from '../economy/diskContent.ts'
import { exactP, exploreLevel, fractionValue } from '../solver/explore.ts'
import { writeLevel } from './levelFiles.ts'

/** Campaign numbers of the fixed levels; 60, 80, 99 and 100 in PROTOTYPE.md are only candidates and get generated. */
const FIXED_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 21, 41, 61, 81, 401, 405]

const prototype = readFileSync(new URL('../../docs/game/PROTOTYPE.md', import.meta.url), 'utf8')
const levels = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(prototype)?.[1] ?? '') as Record<string, Level>

/**
 * Van lesson of Split (decision Q1 (A) of 7 Dec 2026): in PROTOTYPE.md the van stood on one cell, so the yellow car
 * behind it now moves one cell east and the van covers the freed cell with its tail. The yellow and orange cars still
 * wait until the van has left, and the van still fills the red ferry of capacity 2 on its own.
 */
levels['21'] = {
  grid: [4, 2],
  cars: [[0, 0, 'W', 'R', 2], [2, 0, 'W', 'Y', 1], [3, 0, 'W', 'O', 1], [3, 1, 'E', 'B', 1], [2, 1, 'E', 'G', 1], [1, 1, 'E', 'V', 1]],
  berths: [
    [['R', 2], ['Y', 1], ['O', 1]],
    [['B', 1], ['G', 1], ['V', 1]],
  ],
}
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
/**
 * Hard level 5 of Barcelona (decision of 4 Dec 2026): no generated candidate fits the hard band with every one-way lane
 * acting. Built from generator candidate 46 of level 405 with lanes, switch berths and car arrows moved by hand
 * until the solver confirmed the band and the effect of every element; 4 lanes and 3 switches.
 */
levels['405'] = {
  grid: [4, 5],
  cars: [
    [3, 4, 'S', 'G', 1], [0, 1, 'N', 'K', 1], [2, 4, 'S', 'R', 1], [0, 2, 'N', 'W', 1], [2, 1, 'W', 'Y', 1],
    [0, 0, 'W', 'W', 1], [3, 0, 'S', 'V', 1], [1, 3, 'W', 'B', 1], [2, 2, 'S', 'O', 1], [3, 3, 'S', 'W', 1],
    [2, 3, 'E', 'P', 1], [0, 3, 'S', 'V', 1], [2, 0, 'S', 'W', 1], [1, 0, 'N', 'B', 1], [0, 4, 'W', 'B', 1],
    [3, 1, 'S', 'T', 1],
  ],
  berths: [
    [['K', 1], ['O', 1], ['T', 1], ['W', 3], ['P', 1], ['Y', 1], ['V', 1]],
    [['B', 1], ['V', 1], ['R', 1], ['G', 1], ['B', 1], ['W', 1], ['B', 1]],
  ],
  switches: { '0': 1, '8': 1, '13': 0 },
  tarps: [4, 6, 8, 9, 11],
  oneway: [[1, 4, 'S'], [1, 1, 'W'], [1, 2, 'S'], [3, 2, 'S']],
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
