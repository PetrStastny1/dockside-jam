// `npm run levels:solution -- <campaign number>` or `-- <portId> <n>`: prints the winning order of car IDs of a
// stored level as JSON (the lexicographically first one), for example for the e2e run that plays the last level.

import { loadContent } from '../../src/content/load.ts'
import { diskContentModules } from '../economy/diskContent.ts'
import { exploreLevel, sampleOrder } from '../solver/explore.ts'

const content = loadContent(diskContentModules(), { requireAllLevels: false })
const args = process.argv.slice(2)
let portId: string
let levelNumber: number
if (args.length === 1) {
  const campaignNumber = Number(args[0])
  const entry = content.ports[Math.ceil(campaignNumber / content.levelsPerPort) - 1]
  if (!entry) throw new RangeError(`level ${args[0]} is not in the campaign`)
  portId = entry.port.id
  levelNumber = campaignNumber - (entry.index - 1) * content.levelsPerPort
} else {
  ;[portId, levelNumber] = [args[0], Number(args[1])]
}
const exploration = exploreLevel(await content.loadLevel(portId, levelNumber))
const order = exploration && sampleOrder(exploration.root)
if (!order) throw new Error(`${portId}:${levelNumber} has no winning order within the solver limit`)
process.stdout.write(`${JSON.stringify(order)}\n`)
