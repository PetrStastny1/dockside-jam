// Drawn sprites (BRIEF, revision of 4 Dec 2026): one picture per kind and colour, cut from Petr's sheets by
// tools/art/sprites.ts into `sprites/<kind>-<colour>.webp`. Vehicles point their front up. A kind or colour without a
// file is drawn with the old shapes, so a new sheet only needs the script to run.

import { COLOR_IDS, type ColorId, type VehicleTypeId } from '../../content/types.ts'

/** Sheet names in the art folder; the sprite files use them in lower case. */
export const SPRITE_KINDS = ['CAR', 'VAN', 'CARAVAN', 'BUS', 'TRUCK', 'FERRY', 'RAMP', 'SLOT'] as const
export type SpriteKind = (typeof SPRITE_KINDS)[number]

/** The waiting places have no colour of their own; they take the white sprite of the sheet. */
export const SLOT_COLOR: ColorId = 'W'

export const VEHICLE_SPRITES: Record<VehicleTypeId, SpriteKind> = { car: 'CAR', van: 'VAN', caravan: 'CARAVAN', bus: 'BUS', truck: 'TRUCK' }

export const spriteFileName = (kind: SpriteKind, color: ColorId): string => `${kind.toLowerCase()}-${color.toLowerCase()}.webp`

/** Kind and colour of a sprite file name, or `null` for any other file. */
export function parseSpriteFileName(name: string): { kind: SpriteKind; color: ColorId } | null {
  const match = /^([a-z]+)-([a-z])\.webp$/.exec(name)
  if (!match) return null
  const kind = SPRITE_KINDS.find((candidate) => candidate.toLowerCase() === match[1])
  const color = COLOR_IDS.find((candidate) => candidate.toLowerCase() === match[2])
  return kind && color ? { kind, color } : null
}
