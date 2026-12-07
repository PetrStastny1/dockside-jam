// Contract of the campaign content (BRIEF §5, §7, §9, §12). Owned by WP01; other packages only read it.
// Every number of the economy, every port name and the number of levels live in the JSON files, never in code.

/** Language of player-facing text. English is the default. */
export type Language = 'en' | 'cs'

/** Text in both game languages, used for port, upgrade and skin names. */
export type LocalizedText = Record<Language, string>

/** Hex colour `#RRGGBB`. */
export type HexColor = string

/** Colour IDs in the order new colours enter the campaign (BRIEF §9). */
export const COLOR_IDS = ['R', 'B', 'Y', 'G', 'O', 'V', 'P', 'T', 'W', 'K'] as const
export type ColorId = (typeof COLOR_IDS)[number]

export const DIRECTIONS = ['N', 'E', 'S', 'W'] as const
export type Direction = (typeof DIRECTIONS)[number]

/** The only mechanics the code knows (BRIEF §5). A port picks a subset in `port.json`. */
export const MECHANICS = ['vans', 'gates', 'switches', 'pairs', 'tarp', 'ice', 'tide', 'oneway'] as const
export type Mechanic = (typeof MECHANICS)[number]

/** Difficulty tier of a level position. `teach` is a lesson, `relax` the breather after a hard level. */
export const TIERS = ['teach', 'relax', 'normal', 'hard', 'final'] as const
export type Tier = (typeof TIERS)[number]

export const BAND_IDS = ['p1', 'early', 'mid', 'late'] as const
export type BandId = (typeof BAND_IDS)[number]

// ---------------------------------------------------------------------------------------------------------------
// campaign.json and ports/<portId>/port.json

/** `campaign.json`: port IDs in route order. It only ever grows at the end, so campaign level numbers stay stable. */
export type Campaign = readonly string[]

export const UPGRADE_SHAPES = [
  'planter',
  'awning',
  'railing',
  'crane',
  'boat',
  'lighthouse',
  'lamps',
  'bench',
  'kiosk',
  'flag',
  'bollard',
  'tree',
] as const
export type UpgradeShape = (typeof UPGRADE_SHAPES)[number]

export const ORNAMENTS = ['waves', 'stars', 'stripes', 'anchor', 'leaf', 'crown', 'sun', 'snow'] as const
export type Ornament = (typeof ORNAMENTS)[number]

export const STAMP_SHAPES = ['circle', 'hex', 'shield', 'star'] as const
export type StampShape = (typeof STAMP_SHAPES)[number]

export const SKYLINES = [
  'village',
  'lagoon',
  'cliff',
  'fjord',
  'cranes',
  'gables',
  'rocks',
  'walls',
  'canal',
  'bridge',
  'hills',
  'bastion',
] as const
export type Skyline = (typeof SKYLINES)[number]

/** Number of car colours per tier group. Tiers teach and normal use `normal`, relax `relax`, hard and final `hard`. */
export interface PortColors {
  relax: number
  normal: number
  hard: number
}

/** A drawn stand-in for an upgrade. Coordinates and size are in % of the harbour backdrop. */
export interface UpgradePlaceholder {
  shape: UpgradeShape
  x: number
  y: number
  w: number
  h: number
  /** One to three fill colours of the drawing. */
  colors: HexColor[]
}

export interface Upgrade {
  /** Unique within the port. */
  id: string
  name: LocalizedText
  placeholder: UpgradePlaceholder
  /** Path of a delivered picture that replaces the placeholder later. */
  image?: string
}

/** Ferry hulls in the FERRY sprite sheet: 1 white with a blue stripe, 2 white with red, 3 blue, 4 yellow, 5 green. */
export const FERRY_HULL_COUNT = 5

/** Look of a ferry. Ramp colour, symbol, capacity, berth mark and pair code never depend on the skin. */
export interface SkinLook {
  /** Hull sprite 1–`FERRY_HULL_COUNT`, the nearest to `hull` and `stripe`; 1 when missing. The gold variant has the same hull. */
  hullSprite?: number
  hull: HexColor
  stripe: HexColor
  cabin: HexColor
  ornament: Ornament
}

export interface FerrySkin extends SkinLook {
  /** Unique across all ports and `fleet.json`. */
  id: string
  name: LocalizedText
  /** The gold variant: gold trim, flags and ornament. */
  gold: { trim: HexColor; flag: HexColor }
}

export interface Stamp {
  shape: StampShape
  ink: HexColor
  motif: Ornament
}

/** Parameters of the drawn backdrop used while the port has no delivered picture. */
export interface PlaceholderBackdrop {
  sea: HexColor
  stone: HexColor
  accent: HexColor
  skyline: Skyline
}

/** Point in % of the map picture. */
export interface MapPoint {
  x: number
  y: number
}

/** `ports/<portId>/port.json` (BRIEF §5 table). */
export interface Port {
  /** `[a-z-]+`, equal to the folder name. Key of the port in the profile. */
  id: string
  name: LocalizedText
  country: LocalizedText
  colors: PortColors
  /** Mechanics allowed in this port, in the order the level generator shuffles them. */
  mechanics: Mechanic[]
  /** The mechanic this port teaches, or `null` for a combined port (its position 1 is a breather). */
  newMechanic: Mechanic | null
  bands: BandId
  /** Exactly six, in buying order. */
  upgrades: Upgrade[]
  ferrySkin: FerrySkin
  stamp: Stamp
  placeholderBg: PlaceholderBackdrop
  mapPos: { portrait: MapPoint; landscape: MapPoint }
}

// ---------------------------------------------------------------------------------------------------------------
// ports/<portId>/levels/NN.json

/**
 * `[x, y, dir, color, size]`. The car ID is its index in `cars`. Size 2 is a van: two grid cells, two queue places
 * and two deck units. `[x, y]` is its head; the second cell lies right behind it against `dir` (for `N` at
 * `[x, y + 1]`). A van never has a switch.
 */
export type CarData = [x: number, y: number, dir: Direction, color: ColorId, size: 1 | 2]

/**
 * One ferry of a berth schedule: `[color, capacity]`, `[color, capacity, pair]` or, only in a level with `tide`,
 * `[color, capacity, pair | null, lowCapacity]`. Capacity 1–4; the pair code (1–4 letters A–Z) appears exactly
 * once on each berth and makes the two ferries leave together.
 */
export type FerryData =
  | [color: ColorId, capacity: number]
  | [color: ColorId, capacity: number, pair: string]
  | [color: ColorId, capacity: number, pair: string | null, lowCapacity: number]

/** `[x, y, berth, openParity]`: open exactly when the number of departures from `berth` modulo 2 equals `openParity`. */
export type GateData = [x: number, y: number, berth: 0 | 1, openParity: 0 | 1]

/** `[x, y, dir]`: an empty cell a vehicle may only cross while driving in `dir`. */
export type OneWayData = [x: number, y: number, dir: Direction]

export interface LevelMetrics {
  /** Exact probability of winning by picking uniformly among the legal exits, 0–1. */
  p: number
  /** Minimal number of risky states visited on a winning path. */
  k: number
  /** Number of winning orders as a decimal string; it can exceed `Number.MAX_SAFE_INTEGER`. */
  solutions: string
  /** Lowest reachable peak of the waiting queue after each move settles, 0–4. The 3-star goal. */
  targetOccupancy: number
}

/**
 * Generator fallbacks used for the level (BRIEF §5), in the order they were applied:
 * 1 more candidates, 2 one colour fewer (relax and normal only), 3 P bounds widened by 0.05 (at most twice),
 * 4 one mechanic kind fewer (never in a lesson). Steps 2 and 3 change what `levels:verify` checks.
 */
export type Concession = 1 | 2 | 3 | 4

/** A level document (BRIEF §5 level table). The level key is `<portId>:<n>`, n from the file name `NN.json`. */
export interface Level {
  /** `[width, height]`, 2–6 each. */
  grid: [width: number, height: number]
  cars: CarData[]
  /** Exactly two schedules: left berth 0 and right berth 1. */
  berths: [FerryData[], FerryData[]]
  gates?: GateData[]
  /** Car ID written in decimal → berth whose departures turn the car 90° clockwise. */
  switches?: Record<string, 0 | 1>
  /** IDs of cars under a tarp. */
  tarps?: number[]
  /** Car ID written in decimal → departures (1–3) until the ice melts. */
  ice?: Record<string, number>
  tide?: { period: 2 | 3 }
  oneway?: OneWayData[]
  tier?: Tier
  /** Generator seed of the accepted candidate (uint32). */
  seed?: number
  metrics?: LevelMetrics
  concessions?: Concession[]
}

// ---------------------------------------------------------------------------------------------------------------
// bands.json (BRIEF §5 wave difficulty)

/** Inclusive range. A missing bound is open. */
export interface Range {
  min?: number
  max?: number
}

export interface TierBand {
  /** Minimal risky states K. */
  k: Range
  /** Win probability P under random play. */
  p: Range
  cars: Required<Range>
  /** Minimal number of winning orders. */
  minSolutions: number
}

export interface Band {
  tiers: Record<Tier, TierBand>
  /** Replaces the default rhythm for ports of this band (Rovinj teaches at positions 1 and 2). */
  rhythm?: Tier[]
}

export interface Bands {
  /**
   * Tier of each level position of a port; its length is the number of levels per port. A `teach` position in a
   * port without `newMechanic` is a `relax` level.
   */
  rhythm: Tier[]
  bands: Record<BandId, Band>
  /** Number of different mechanics (vans excluded) per tier, capped by what the port has. */
  mechanicKinds: Record<Tier, number>
  /** How many elements of each mechanic a level of the tier gets, chosen uniformly by seed. */
  mechanicCounts: Record<Mechanic, Record<Tier, Required<Range>>>
}

// ---------------------------------------------------------------------------------------------------------------
// economy.json (BRIEF §7 and §12)

export const BOOSTER_IDS = ['undo', 'shuffle', 'space'] as const
export type BoosterId = (typeof BOOSTER_IDS)[number]
export type Boosters = Record<BoosterId, number>

export const ENTITLEMENTS = ['noAds'] as const
export type Entitlement = (typeof ENTITLEMENTS)[number]

/** Everything a reward can give. Applied once per `sourceId` by `applyGrant` (WP03). */
export interface Grant {
  coins: number
  boosters: Boosters
  skins: string[]
  vehicles: string[]
  entitlements: Entitlement[]
}

/** A reward defined in the economy. `coinsF` is multiplied by the port factor F and rounded to 5 coins. */
export interface Reward {
  coinsF?: number
  boosters?: Partial<Boosters>
}

export const DAILY_TASK_IDS = [
  'winDistinctLevels',
  'boardCars',
  'sendFerries',
  'winWithoutBooster',
  'earnStars',
  'winInARow',
  'threeStarLevel',
  'winHardOrFinal',
  'winLevels',
] as const
export type DailyTaskId = (typeof DAILY_TASK_IDS)[number]

export const WEEKLY_CHALLENGE_IDS = ['winLevels', 'earnStars', 'sendFerries', 'winHardOrFinal', 'completeDailyTasks'] as const
export type WeeklyChallengeId = (typeof WEEKLY_CHALLENGE_IDS)[number]

export interface DailyTaskSlot {
  id: 'A' | 'B' | 'C'
  coinsF: number
  /** One of these is picked each UTC day by `xorshift32(seed + dayNumber * dayMultiplier + slotIndex) mod length`. */
  tasks: { id: DailyTaskId; target: number }[]
}

export const OFFER_IDS = ['starter', 'no-ads', 'coins-s', 'coins-m', 'coins-l'] as const
export type OfferId = (typeof OFFER_IDS)[number]

/** A paid item, prepared but hidden in v1 (BRIEF §12). */
export interface Offer {
  id: OfferId
  grant: Grant
  oneTime: boolean
  visible: boolean
  /** Filled in when the offer is switched on. */
  price: null
}

export const VEHICLE_TYPE_IDS = ['car', 'van', 'caravan', 'bus', 'truck'] as const
export type VehicleTypeId = (typeof VEHICLE_TYPE_IDS)[number]

export interface VehicleType {
  id: VehicleTypeId
  size: 1 | 2
  /** Port stamps needed to unlock; 0 for the default types. Purely cosmetic. */
  stamps: number
}

export interface Economy {
  /** F = 1 + perPort × (portIndex − 1), coin amounts marked F are multiplied and rounded to `roundTo`. */
  portFactor: { perPort: number; roundTo: number }
  newProfile: { coins: number; boosters: Boosters }
  /** Booster prices in coins, never multiplied by F. */
  boosterPrices: Boosters
  attempt: {
    /** +1 space additions per attempt. */
    spacePerAttempt: number
    rewardedVideosPerBooster: number
    rewardedVideosPerAttempt: number
  }
  level: {
    /** Coins for the first win, × F. */
    firstWinCoinsF: Record<Tier, number>
    /** Coins for each newly earned star above the first, × F. */
    extraStarCoinsF: number
  }
  /** Gift boosters for the next attempt; the entry with the highest `minStreak` not above the streak applies. */
  streakGifts: { minStreak: number; boosters: Partial<Boosters> }[]
  chests: {
    /** A chest each `every` stars in total; every `bonusEvery`-th one adds `bonus`. */
    stars: { every: number; reward: Reward; bonusEvery: number; bonus: Reward }
    /** On the first win of these level numbers within a port; the last one adds `lastBonus`. */
    port: { levels: number[]; reward: Reward; lastBonus: Reward }
    weekly: { reward: Reward }
  }
  /** Day 1–7 of the login cycle. `firstCycleSkin` is given only in the first cycle and never doubled. */
  login: { days: (Reward & { firstCycleSkin?: string })[] }
  dailyTasks: { seed: number; dayMultiplier: number; slots: DailyTaskSlot[] }
  weekly: {
    seed: number
    weekMultiplier: number
    challenges: { id: WeeklyChallengeId; target: number }[]
  }
  /** First win of this campaign level number unlocks the feature. */
  unlockAtLevel: { login: number; dailyTasks: number; weekly: number }
  upgrades: {
    /** Price of upgrade 1–6, × F. */
    pricesF: number[]
    /** First wins in the port needed for upgrade 1–6. */
    minWins: number[]
  }
  skins: {
    portSkin: { priceF: number; starsInPort: number }
    goldSkin: { priceF: number }
  }
  goldStamp: { coinsF: number }
  vehicles: VehicleType[]
  ads: {
    /** No interstitial before the first win of this campaign level number. */
    interstitialFromLevel: number
    /** Own minimum of levels between interstitials; 0 leaves the frequency to the portal. */
    interstitialMinLevelsBetween: number
  }
  offers: Offer[]
}

// ---------------------------------------------------------------------------------------------------------------
// fleet.json: ferry skins that belong to no port

export const FLEET_SKIN_SOURCES = ['default', 'login', 'offer'] as const
export type FleetSkinSource = (typeof FLEET_SKIN_SOURCES)[number]

export interface FleetSkin extends SkinLook {
  id: string
  name: LocalizedText
  source: FleetSkinSource
  /** Hidden skins are not shown anywhere in v1 (Gold Line of the starter offer). */
  hidden: boolean
}

export interface Fleet {
  skins: FleetSkin[]
}

// ---------------------------------------------------------------------------------------------------------------
// ui/intro.json: the delivered title-screen pictures ui/intro-portrait.webp and ui/intro-landscape.webp

/** Where the quay edge of a screen picture lies, in pixels of that picture. The scene is aligned to it. */
export interface QuayEdgePicture {
  width: number
  height: number
  /** Distance of the straight quay edge from the top of the picture. */
  quayEdgeY: number
}

export interface IntroBackdrop {
  portrait: QuayEdgePicture
  landscape: QuayEdgePicture
}

// ---------------------------------------------------------------------------------------------------------------
// Loaded content

export interface CampaignPort {
  port: Port
  /** 1-based position in `campaign.json`. */
  index: number
  /** Level numbers (1-based within the port) that have a level file. */
  levelNumbers: number[]
}

/** Content as the game sees it, validated by `loadContent` (`src/content/load.ts`). */
export interface Content {
  /** Ports in route order. */
  ports: CampaignPort[]
  /** Length of the tier rhythm in `bands.json`. */
  levelsPerPort: number
  economy: Economy
  bands: Bands
  fleet: Fleet
  /** Loads and validates one level. Rejects when the file is missing or invalid. */
  loadLevel(portId: string, levelNumber: number): Promise<Level>
}
