// Economy simulation of docs/game/PROTOTYPE.md#ekonomika over the real economy.json and campaign (BRIEF §7, §15.7).
// Run: node tools/economy/simulate.ts
//
// Model of the prototype: every level is won once in campaign order with a fixed star rating; a new day starts
// after `levelsPerDay` levels and pays the login reward; the three daily tasks finish at the 3rd, 6th and 9th level
// of a day; the weekly chest comes after `weeklyWins` wins once per 7 days. The player buys as soon as a condition is
// met and coins allow: upgrades in order, then the port skin (free at the star threshold for a 3-star player), then
// the gold skin after the port stamp. Unbought items of earlier ports stay on sale. Videos and gold stamps are left out.

import { pathToFileURL } from 'node:url'
import { tierAt } from '../../src/content/load.ts'
import type { Content } from '../../src/content/types.ts'
import { coinsAtPort } from '../../src/game/meta/progress.ts'
import { diskContent } from './diskContent.ts'

export interface PlayerProfile {
  label: string
  levelsPerDay: number
  stars: 1 | 2 | 3
  /** A booster bought every N levels, 0 for none. */
  boosterEvery: number
  boosterCost: number
}

/** The four players of BRIEF §7 "Bilance ekonomiky". */
export const PLAYERS: PlayerProfile[] = [
  { label: 'typical', levelsPerDay: 12, stars: 2, boosterEvery: 4, boosterCost: 40 },
  { label: '1 star, no boosters', levelsPerDay: 12, stars: 1, boosterEvery: 0, boosterCost: 0 },
  { label: '1 star, booster every 2nd level', levelsPerDay: 12, stars: 1, boosterEvery: 2, boosterCost: 40 },
  { label: '3 stars, 6 levels a day, no boosters', levelsPerDay: 6, stars: 3, boosterEvery: 0, boosterCost: 0 },
]

/** Levels of a day after which daily task slot A, B and C are done. */
const TASK_LEVELS = [3, 6, 9]
/** Wins in a week that finish the weekly challenge in the model. */
const WEEKLY_WINS = 30

export interface SimulationResult {
  player: PlayerProfile
  /** Campaign level numbers at which something was bought or given. */
  purchases: number[]
  meanGap: number
  maxGap: number
  /** Balance after the last level of each port, in campaign order. */
  portEndBalances: number[]
  maxBalance: number
}

interface PortShopping {
  index: number
  wins: number
  stars: number
  upgrades: number
  skin: boolean
  gold: boolean
}

export function simulate(content: Content, player: PlayerProfile): SimulationResult {
  const { economy } = content
  const at = (amountF: number, portIndex: number) => coinsAtPort(economy, amountF, portIndex)
  let coins = economy.newProfile.coins
  let level = 0
  let levelsToday = 0
  let day = 0
  let logins = 0
  let starsTotal = 0
  let weeklyWins = 0
  const weeksDone = new Set<number>()
  const purchases: number[] = []
  const balances: number[] = []
  const portEndBalances: number[] = []
  const shops: PortShopping[] = []

  const buyWhatIsDue = () => {
    let bought = true
    while (bought) {
      bought = false
      for (const shop of shops) {
        const { pricesF, minWins } = economy.upgrades
        if (shop.upgrades < pricesF.length) {
          const price = at(pricesF[shop.upgrades], shop.index)
          if (shop.wins >= minWins[shop.upgrades] && coins >= price) {
            coins -= price
            shop.upgrades++
            purchases.push(level)
            bought = true
          }
          continue
        }
        if (!shop.skin) {
          const price = at(economy.skins.portSkin.priceF, shop.index)
          if (coins >= price) {
            coins -= price
            shop.skin = true
            purchases.push(level)
            bought = true
          }
          continue
        }
        const goldPrice = at(economy.skins.goldSkin.priceF, shop.index)
        if (!shop.gold && shop.wins === content.levelsPerPort && coins >= goldPrice) {
          coins -= goldPrice
          shop.gold = true
          purchases.push(level)
          bought = true
        }
      }
    }
  }

  for (const { port, index } of content.ports) {
    const shop: PortShopping = { index, wins: 0, stars: 0, upgrades: 0, skin: false, gold: false }
    shops.push(shop)
    for (let n = 1; n <= content.levelsPerPort; n++) {
      if (levelsToday === 0) {
        coins += at(economy.login.days[logins % economy.login.days.length].coinsF ?? 0, index)
        logins++
      }
      level++
      levelsToday++
      shop.wins++
      shop.stars += player.stars
      coins += at(economy.level.firstWinCoinsF[tierAt(content.bands, port, n)], index)
      coins += at(economy.level.extraStarCoinsF * (player.stars - 1), index)

      const starChest = economy.chests.stars
      const chestsBefore = Math.floor(starsTotal / starChest.every)
      starsTotal += player.stars
      for (let chest = chestsBefore + 1; chest <= Math.floor(starsTotal / starChest.every); chest++) {
        coins += at(starChest.reward.coinsF ?? 0, index)
      }
      if (economy.chests.port.levels.includes(n)) coins += at(economy.chests.port.reward.coinsF ?? 0, index)
      economy.dailyTasks.slots.forEach((slot, slotIndex) => {
        if (levelsToday === TASK_LEVELS[slotIndex]) coins += at(slot.coinsF, index)
      })
      if (player.boosterEvery > 0 && level % player.boosterEvery === 0) coins -= player.boosterCost

      weeklyWins++
      const week = Math.floor(day / 7)
      if (weeklyWins >= WEEKLY_WINS && !weeksDone.has(week)) {
        weeksDone.add(week)
        weeklyWins = 0
        coins += at(economy.chests.weekly.reward.coinsF ?? 0, index)
      }

      if (!shop.skin && shop.stars >= economy.skins.portSkin.starsInPort) {
        shop.skin = true
        purchases.push(level)
      }
      buyWhatIsDue()
      balances.push(coins)
      if (levelsToday >= player.levelsPerDay) {
        levelsToday = 0
        day++
      }
    }
    portEndBalances.push(coins)
  }

  const gaps = purchases.map((at, i) => at - (i === 0 ? 0 : purchases[i - 1]))
  return {
    player,
    purchases,
    meanGap: gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length,
    maxGap: Math.max(...gaps),
    portEndBalances,
    maxBalance: Math.max(...balances),
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const content = diskContent()
  const rows = PLAYERS.map((player) => simulate(content, player))
  const checkpoints = [1, 5, 10, content.ports.length].filter((port, i, all) => port <= content.ports.length && all.indexOf(port) === i)
  process.stdout.write(`player | purchases | mean / max gap | balance at end of port ${checkpoints.join(' / ')} | max balance\n`)
  for (const row of rows) {
    const balances = checkpoints.map((port) => row.portEndBalances[port - 1]).join(' / ')
    process.stdout.write(
      `${row.player.label} | ${row.purchases.length} | ${row.meanGap.toFixed(2)} / ${row.maxGap} | ${balances} | ${row.maxBalance}\n`,
    )
  }
}
