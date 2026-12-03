// BRIEF §15 point 7: the economy simulation over the real economy.json and campaign.

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { diskContent } from './diskContent.ts'
import { PLAYERS, simulate } from './simulate.ts'

const content = diskContent()
const run = (label: string) => simulate(content, PLAYERS.find((player) => player.label === label)!)

test('a typical player buys something every 2–4 levels on average and never waits more than 7', () => {
  const typical = run('typical')
  assert.ok(typical.meanGap >= 2 && typical.meanGap <= 4, `mean gap ${typical.meanGap}`)
  assert.ok(typical.maxGap <= 7, `longest gap ${typical.maxGap}`)
})

test('a 3-star player never holds more than 3 000 coins', () => {
  const careful = run('3 stars, 6 levels a day, no boosters')
  assert.ok(careful.maxBalance <= 3000, `highest balance ${careful.maxBalance}`)
})

test('every player keeps buying through the whole campaign', () => {
  const levels = content.ports.length * content.levelsPerPort
  for (const player of PLAYERS) {
    const { purchases, portEndBalances } = simulate(content, player)
    assert.equal(portEndBalances.length, content.ports.length)
    assert.ok(purchases.at(-1)! > levels - 10, `${player.label}: last purchase at level ${purchases.at(-1)}`)
    assert.ok(Math.min(...portEndBalances) >= 0, `${player.label}: negative balance`)
  }
})
