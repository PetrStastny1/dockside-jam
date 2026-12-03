// Chests (BRIEF §7 "Truhly"): created once as unopened items in the transaction of a win or a completed
// challenge, opened later. Collecting applies the content with the chest's `sourceId`, doubled at most once.

import { applyGrant, doubled } from './grant.ts'
import type { Chest, Profile } from './types.ts'

/** Adds the chest unless one with its `sourceId` is waiting or was collected. Returns whether it was created. */
export function createChest(profile: Profile, chest: Chest): boolean {
  if (profile.claimed.includes(chest.sourceId) || profile.chests.some(({ sourceId }) => sourceId === chest.sourceId)) {
    return false
  }
  profile.chests.push(chest)
  return true
}

/**
 * Opens a waiting chest: "Collect" and the cross take the content once, a completed video doubles it. A chest
 * that is no longer waiting gives nothing, so a late or repeated video result cannot double twice.
 */
export function collectChest(profile: Profile, sourceId: string, double: boolean): Chest | null {
  const chest = profile.chests.find((candidate) => candidate.sourceId === sourceId)
  if (!chest) return null
  profile.chests = profile.chests.filter((candidate) => candidate !== chest)
  applyGrant(profile, double ? doubled(chest.grant) : chest.grant, chest.sourceId)
  return chest
}
