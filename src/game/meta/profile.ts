// The saved profile: a new one from `economy.json`, and reading a stored one at the boundary. The stored text is
// checked here once; everything inside the meta layer trusts the profile afterwards.

import { BOOSTER_IDS, ENTITLEMENTS, type Content } from '../../content/types.ts'
import { INTRO_IDS, PROFILE_VERSION, type Profile } from './types.ts'

export function newProfile(content: Content): Profile {
  const { economy, fleet } = content
  const defaultSkin = fleet.skins.find((skin) => skin.source === 'default')
  if (!defaultSkin) throw new RangeError('fleet.json has no default skin')
  return {
    version: PROFILE_VERSION,
    levels: {},
    coins: economy.newProfile.coins,
    boosters: { ...economy.newProfile.boosters },
    streak: 0,
    attempt: null,
    chests: [],
    claimed: [],
    upgrades: {},
    stamps: [],
    goldStamps: [],
    skins: [defaultSkin.id],
    goldSkins: [],
    equippedSkin: { skin: defaultSkin.id, gold: false },
    vehicles: economy.vehicles.filter((vehicle) => vehicle.stamps === 0).map(({ id }) => ({ id, enabled: true })),
    login: { claims: 0, lastDay: null },
    dailyTasks: { day: null, progress: [], paid: [], wonLevels: [], run: 0 },
    weekly: { weekStart: null, progress: 0, done: false },
    entitlements: [],
    settings: { language: null, sound: true, music: true, vibration: true },
    introsSeen: [],
    resultsSinceInterstitial: null,
  }
}

type Json = Record<string, unknown>

const isRecord = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0
const isDay = (value: unknown) => value === null || Number.isInteger(value)
const isList = (value: unknown, item: (entry: unknown) => boolean) => Array.isArray(value) && value.every(item)
const isString = (value: unknown) => typeof value === 'string'
const isBoolean = (value: unknown) => typeof value === 'boolean'
const isOneOf = (values: readonly unknown[]) => (value: unknown) => values.includes(value)
const isBoosters = (value: unknown) => isRecord(value) && BOOSTER_IDS.every((id) => isCount(value[id]))

function isGrant(value: unknown): boolean {
  return (
    isRecord(value) &&
    isCount(value.coins) &&
    isBoosters(value.boosters) &&
    isList(value.skins, isString) &&
    isList(value.vehicles, isString) &&
    isList(value.entitlements, isOneOf(ENTITLEMENTS))
  )
}

/** Paths of the fields of a version 1 profile that are missing or of the wrong kind. */
export function profileProblems(value: unknown): string[] {
  if (!isRecord(value)) return ['profile: must be an object']
  const checks: Record<keyof Profile, (field: unknown) => boolean> = {
    version: (field) => field === PROFILE_VERSION,
    levels: (field) =>
      isRecord(field) && Object.values(field).every((record) => isRecord(record) && isOneOf([1, 2, 3])(record.stars)),
    coins: isCount,
    boosters: isBoosters,
    streak: isCount,
    attempt: (field) =>
      field === null ||
      (isRecord(field) && isString(field.level) && isBoolean(field.played) && isBoosters(field.gifts)),
    chests: (field) =>
      isList(
        field,
        (chest) =>
          isRecord(chest) && isString(chest.sourceId) && isOneOf(['stars', 'port', 'weekly'])(chest.kind) && isGrant(chest.grant),
      ),
    claimed: (field) => isList(field, isString),
    upgrades: (field) => isRecord(field) && Object.values(field).every(isCount),
    stamps: (field) => isList(field, isString),
    goldStamps: (field) => isList(field, isString),
    skins: (field) => isList(field, isString),
    goldSkins: (field) => isList(field, isString),
    equippedSkin: (field) => isRecord(field) && isString(field.skin) && isBoolean(field.gold),
    vehicles: (field) => isList(field, (vehicle) => isRecord(vehicle) && isString(vehicle.id) && isBoolean(vehicle.enabled)),
    login: (field) => isRecord(field) && isCount(field.claims) && isDay(field.lastDay),
    dailyTasks: (field) =>
      isRecord(field) &&
      isDay(field.day) &&
      isList(field.progress, isCount) &&
      isList(field.paid, isBoolean) &&
      isList(field.wonLevels, isString) &&
      isCount(field.run),
    weekly: (field) => isRecord(field) && isDay(field.weekStart) && isCount(field.progress) && isBoolean(field.done),
    entitlements: (field) => isList(field, isOneOf(ENTITLEMENTS)),
    settings: (field) =>
      isRecord(field) &&
      isOneOf([null, 'en', 'cs'])(field.language) &&
      isBoolean(field.sound) &&
      isBoolean(field.music) &&
      isBoolean(field.vibration),
    introsSeen: (field) => isList(field, isOneOf(INTRO_IDS)),
    resultsSinceInterstitial: (field) => field === null || isCount(field),
  }
  return Object.entries(checks).flatMap(([key, check]) => (check(value[key]) ? [] : [`profile.${key}: missing or invalid`]))
}

/**
 * Migrations from each older version to the next, keyed by the version they read. Version 1 is the first, so
 * there are none yet; a version 2 adds `1: (v1) => v2` here and raises `PROFILE_VERSION`.
 */
const migrations: Record<number, (stored: Json) => Json> = {}

export type LoadProblem = 'unreadable' | 'newer'

function parse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Reads a stored profile, migrating older versions. `null` text is a first start. */
export function readProfile(text: string | null, content: Content): { profile: Profile; problem: LoadProblem | null } {
  if (text === null) return { profile: newProfile(content), problem: null }
  let stored = parse(text)
  const unreadable = { profile: newProfile(content), problem: 'unreadable' as const }
  if (!isRecord(stored) || typeof stored.version !== 'number') return unreadable
  if (stored.version > PROFILE_VERSION) return { profile: newProfile(content), problem: 'newer' }
  while (isRecord(stored) && typeof stored.version === 'number' && stored.version < PROFILE_VERSION) {
    const migrate = migrations[stored.version]
    if (!migrate) return unreadable
    stored = migrate(stored)
  }
  if (profileProblems(stored).length > 0) return unreadable
  return { profile: stored as Profile, problem: null }
}
