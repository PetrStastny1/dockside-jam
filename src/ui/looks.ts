// Ferry skins as the screens draw them: the equipped one for the game and the title scene, any one for the fleet.

import type { Shell } from '../app/shell.ts'
import type { FerrySkin, FleetSkin } from '../content/types.ts'
import type { FerryLook } from '../game/render/ferry.ts'

/** A skin of `fleet.json` or the `ferrySkin` of a port, by ID (unique across both). */
export function skinById(shell: Shell, id: string): FleetSkin | FerrySkin {
  const skin = shell.content.fleet.skins.find((candidate) => candidate.id === id)
    ?? shell.content.ports.find(({ port }) => port.ferrySkin.id === id)?.port.ferrySkin
  if (!skin) throw new RangeError(`Unknown ferry skin ${id}`)
  return skin
}

export function lookOf(skin: FleetSkin | FerrySkin, gold: boolean): FerryLook {
  return { look: skin, gold: gold && 'gold' in skin ? skin.gold : null }
}

export function equippedLook(shell: Shell): FerryLook {
  const { skin, gold } = shell.session.profile.equippedSkin
  return lookOf(skinById(shell, skin), gold)
}
