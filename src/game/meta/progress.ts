// Campaign progress derived from the won levels of the profile, and the port factor F of coin amounts (BRIEF §7).
// Unlocking is never stored: a port opens when the previous one has every level won, so a port appended to the
// campaign is open at once for a player who finished everything before it.

import { levelKey } from '../../content/load.ts'
import type { CampaignPort, Content, Economy } from '../../content/types.ts'
import type { Profile } from './types.ts'

/** Stars of a level with every condition met (BRIEF §7: 1 win, 2 without booster, 3 at the target peak). */
export const MAX_STARS = 3

export type Campaign = Pick<Content, 'ports' | 'levelsPerPort'>

/** `amountF × F` rounded to `roundTo`, with F = 1 + perPort × (portIndex − 1). */
export function coinsAtPort(economy: Economy, amountF: number, portIndex: number): number {
  const { perPort, roundTo } = economy.portFactor
  const exact = (amountF * (1 + perPort * (portIndex - 1))) / roundTo
  // toFixed drops binary noise such as 27.500000000000004 so halves round up as written.
  return Math.round(Number(exact.toFixed(6))) * roundTo
}

export function campaignPort(campaign: Campaign, portId: string): CampaignPort {
  const entry = campaign.ports.find(({ port }) => port.id === portId)
  if (!entry) throw new RangeError(`Unknown port ${portId}`)
  return entry
}

export function portWins(profile: Profile, campaign: Campaign, portId: string): number {
  let wins = 0
  for (let n = 1; n <= campaign.levelsPerPort; n++) if (profile.levels[levelKey(portId, n)]) wins++
  return wins
}

export function portStars(profile: Profile, campaign: Campaign, portId: string): number {
  let stars = 0
  for (let n = 1; n <= campaign.levelsPerPort; n++) stars += profile.levels[levelKey(portId, n)]?.stars ?? 0
  return stars
}

export const totalStars = (profile: Profile): number =>
  Object.values(profile.levels).reduce((sum, record) => sum + record.stars, 0)

export function isPortUnlocked(profile: Profile, campaign: Campaign, portId: string): boolean {
  const { index } = campaignPort(campaign, portId)
  if (index === 1) return true
  const previous = campaign.ports[index - 2]
  return portWins(profile, campaign, previous.port.id) === campaign.levelsPerPort
}

/** Levels unlock one by one: level 1 with its port, every other after the previous one is won. */
export function isLevelUnlocked(profile: Profile, campaign: Campaign, portId: string, levelNumber: number): boolean {
  if (levelNumber < 1 || levelNumber > campaign.levelsPerPort || !isPortUnlocked(profile, campaign, portId)) return false
  return levelNumber === 1 || profile.levels[levelKey(portId, levelNumber - 1)] !== undefined
}

/** The furthest port the player can enter; chests, tasks and login rewards use its F. */
export function highestUnlockedPort(profile: Profile, campaign: Campaign): CampaignPort {
  let highest = campaign.ports[0]
  for (const entry of campaign.ports) {
    if (!isPortUnlocked(profile, campaign, entry.port.id)) break
    highest = entry
  }
  return highest
}

/** Port and level of a campaign level number `(portIndex − 1) × levelsPerPort + n`. */
export function levelOfCampaignNumber(campaign: Campaign, campaignNumber: number): { portId: string; levelNumber: number } {
  const entry = campaign.ports[Math.ceil(campaignNumber / campaign.levelsPerPort) - 1]
  if (!entry) throw new RangeError(`The campaign has no level ${campaignNumber}`)
  return { portId: entry.port.id, levelNumber: campaignNumber - (entry.index - 1) * campaign.levelsPerPort }
}

/** First win of a campaign level number has happened; it unlocks login, tasks, the weekly challenge and ads. */
export function hasWonCampaignLevel(profile: Profile, campaign: Campaign, campaignNumber: number): boolean {
  const { portId, levelNumber } = levelOfCampaignNumber(campaign, campaignNumber)
  return profile.levels[levelKey(portId, levelNumber)] !== undefined
}
