// Six harbour upgrades per port (BRIEF §7), bought in order. Price × F of the upgrade's port and a number of first
// wins in that port; upgrades of earlier ports stay on sale.

import type { Content } from '../../content/types.ts'
import { campaignPort, coinsAtPort, portWins } from './progress.ts'
import type { Profile, PurchaseOutcome } from './types.ts'

export interface UpgradeView {
  bought: number
  /** The next upgrade, or `null` when all are bought. */
  next: { step: number; price: number; minWins: number; wins: number; affordable: boolean; winsMet: boolean } | null
}

export function upgradeView(profile: Profile, content: Content, portId: string): UpgradeView {
  const { pricesF, minWins } = content.economy.upgrades
  const bought = profile.upgrades[portId] ?? 0
  if (bought >= pricesF.length) return { bought, next: null }
  const price = coinsAtPort(content.economy, pricesF[bought], campaignPort(content, portId).index)
  const wins = portWins(profile, content, portId)
  return {
    bought,
    next: {
      step: bought + 1,
      price,
      minWins: minWins[bought],
      wins,
      affordable: profile.coins >= price,
      winsMet: wins >= minWins[bought],
    },
  }
}

export function buyUpgrade(profile: Profile, content: Content, portId: string): PurchaseOutcome {
  const { bought, next } = upgradeView(profile, content, portId)
  if (!next || !next.winsMet) return 'unavailable'
  if (!next.affordable) return 'unaffordable'
  profile.coins -= next.price
  profile.upgrades[portId] = bought + 1
  return 'bought'
}
