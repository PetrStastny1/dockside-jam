// Ferry skins as the screens draw them: the equipped one for the game and the title scene, any one for the fleet.

import type { Shell } from '../app/shell.ts'
import type { ColorId, FerrySkin, FleetSkin, VehicleTypeId } from '../content/types.ts'
import { ferrySkinOverlaySvg, ferrySvg, type FerryLook } from '../game/render/ferry.ts'
import { DEFAULT_HULL } from '../game/render/spriteNames.ts'
import { hullSprite, vehicleSprite } from '../game/render/sprites.ts'
import { vehicleSvg } from '../game/render/vehicles.ts'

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

const spriteImg = (url: string, className: string) => `<img class="${className}" src="${url}" alt="" draggable="false">`

/** A ferry as the game draws it: hull sprite with the pennant of the skin, gold-rimmed for the gold variant. */
export function ferryPreviewHtml(ferry: FerryLook): string {
  const url = hullSprite(ferry.look.hullSprite ?? DEFAULT_HULL)
  if (!url) return ferrySvg(ferry)
  const rim = ferry.gold ? ` data-gold style="--ship-rim: ${ferry.gold.trim}"` : ''
  return `<span class="ship-preview"${rim}>${spriteImg(url, 'hull-sprite')}${ferrySkinOverlaySvg(ferry)}</span>`
}

/** A vehicle seen from behind, front up, in `color`. */
export function vehiclePreviewHtml(type: VehicleTypeId, color: ColorId): string {
  const sprite = vehicleSprite(type, 'N', color)
  return sprite ? spriteImg(sprite.url, 'vehicle-sprite') : vehicleSvg(type)
}
