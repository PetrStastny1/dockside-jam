// Names and lookup of the drawn sprites (BRIEF, revision of 7 Dec 2026). tools/art/sprites.ts cuts Petr's sheets into
// `sprites/<type>-<up|down|left>-<colour>.webp` (vehicles) and `sprites/ferry-<1..5>.webp` (ferry hulls). Pure, so the
// cutting tool and the tests can use it without Vite; `sprites.ts` feeds it the files found at build time.

import { COLOR_IDS, FERRY_HULL_COUNT, VEHICLE_TYPE_IDS, type ColorId, type Direction, type VehicleTypeId } from '../../content/types.ts'

/** Directions drawn in the sheets (front up, down, left); east is the left sprite mirrored. */
export const SPRITE_DIRECTIONS = ['up', 'down', 'left'] as const
export type SpriteDirection = (typeof SPRITE_DIRECTIONS)[number]

export const HULL_COUNT = FERRY_HULL_COUNT
export const DEFAULT_HULL = 1

const SHEET_OF_DIRECTION: Record<Direction, { sprite: SpriteDirection; mirrored: boolean }> = {
  N: { sprite: 'up', mirrored: false },
  S: { sprite: 'down', mirrored: false },
  W: { sprite: 'left', mirrored: false },
  E: { sprite: 'left', mirrored: true },
}

/**
 * Width per height of the vehicle sprites of each type and sheet, the same in every colour within 2 % (measured on the
 * cut sprites, sprites.test.ts): the bay of a vehicle on the parking is painted around its picture (layout.ts `standing`).
 */
export const SPRITE_ASPECTS: Record<VehicleTypeId, Record<SpriteDirection, number>> = {
  car: { up: 0.684, down: 0.652, left: 1.316 },
  van: { up: 0.447, down: 0.527, left: 1.855 },
  caravan: { up: 0.543, down: 0.57, left: 1.355 },
  bus: { up: 0.334, down: 0.342, left: 2.46 },
  truck: { up: 0.318, down: 0.303, left: 2.227 },
}

/** Width per height of the picture of `type` facing `direction` (east mirrors the left one). */
export const spriteAspect = (type: VehicleTypeId, direction: Direction): number => SPRITE_ASPECTS[type][SHEET_OF_DIRECTION[direction].sprite]

export const vehicleSpriteFile = (type: VehicleTypeId, direction: SpriteDirection, color: ColorId): string => `${type}-${direction}-${color.toLowerCase()}.webp`
export const hullSpriteFile = (hull: number): string => `ferry-${hull}.webp`
/** The hull painted in the colour of the cargo (docs/art/PROMPTY.md, "Herní plocha v1.4", FERRY-<n>-PAINT). */
export const paintedHullFile = (hull: number, color: ColorId): string => `ferry-${hull}-${color.toLowerCase()}.webp`
/** Sheet in the art folder, e.g. `CAR-UP.png`; the ferry sheet is `FERRY.png`. */
export const vehicleSheetFile = (type: VehicleTypeId, direction: SpriteDirection): string => `${type.toUpperCase()}-${direction.toUpperCase()}.png`
export const HULL_SHEET_FILE = 'FERRY.png'
/** Sheet of hull `hull` painted in the 10 colours, e.g. `FERRY-1-PAINT.png`. */
export const paintedHullSheetFile = (hull: number): string => `FERRY-${hull}-PAINT.png`

/** Every file the game expects once all sheets are delivered. */
export function allSpriteFiles(): string[] {
  return [
    ...VEHICLE_TYPE_IDS.flatMap((type) => SPRITE_DIRECTIONS.flatMap((direction) => COLOR_IDS.map((color) => vehicleSpriteFile(type, direction, color)))),
    ...Array.from({ length: HULL_COUNT }, (_, index) => hullSpriteFile(index + 1)),
    ...Array.from({ length: HULL_COUNT }, (_, index) => COLOR_IDS.map((color) => paintedHullFile(index + 1, color))).flat(),
  ]
}

export interface VehicleSprite {
  url: string
  /** True when the picture is drawn flipped left to right (east). */
  mirrored: boolean
}

export interface SpriteLookup {
  vehicle(type: VehicleTypeId, direction: Direction, color: ColorId): VehicleSprite | undefined
  hull(hull: number): string | undefined
  paintedHull(hull: number, color: ColorId): string | undefined
}

/** Lookup over the sprite files by path (as `import.meta.glob` returns them); a missing sprite gives `undefined`. */
export function createSpriteLookup(urlsByPath: Record<string, string>): SpriteLookup {
  const urls = new Map<string, string>()
  for (const [path, url] of Object.entries(urlsByPath)) urls.set(path.slice(path.lastIndexOf('/') + 1), url)
  return {
    vehicle(type, direction, color) {
      const { sprite, mirrored } = SHEET_OF_DIRECTION[direction]
      const url = urls.get(vehicleSpriteFile(type, sprite, color))
      return url === undefined ? undefined : { url, mirrored }
    },
    hull: (hull) => urls.get(hullSpriteFile(hull)),
    paintedHull: (hull, color) => urls.get(paintedHullFile(hull, color)),
  }
}
