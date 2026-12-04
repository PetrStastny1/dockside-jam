// The profile in memory and its storage. Every action changes a copy of the profile and saves it as one
// transaction; an action that throws leaves the profile untouched. A failed save keeps the change in memory and
// reports it, so the shell can warn that progress may be lost after a reload.

import type { BoosterId, Content, OfferId, VehicleTypeId } from '../../content/types.ts'
import type { KeyValueStore } from '../../platform/types.ts'
import { abandonAttempt, finishAttempt, markAttemptPlayed, startAttempt, useBooster } from './attempt.ts'
import { collectChest } from './chests.ts'
import { buyGoldSkin, buyPortSkin, equipSkin, setVehicleEnabled } from './collections.ts'
import { claimLogin } from './login.ts'
import { applyOffer, interstitialRequested } from './offers.ts'
import { readProfile, type LoadProblem } from './profile.ts'
import { PROFILE_KEY, type AttemptResult, type Clock, type IntroId, type Profile, type Settings } from './types.ts'
import { buyUpgrade } from './upgrades.ts'

/** Result of an action and whether the profile reached the store. */
export interface Committed<T> {
  result: T
  saved: boolean
}

export interface MetaSessionOptions {
  content: Content
  store: KeyValueStore
  clock: Clock
}

/** A clock the app sets from `?now=` in development and test builds, and tests move freely. */
export function settableClock(start: number): Clock & { set(ms: number): void; advance(ms: number): void } {
  let current = start
  return {
    now: () => current,
    set: (ms) => {
      current = ms
    },
    advance: (ms) => {
      current += ms
    },
  }
}

export type MetaSession = ReturnType<typeof openMetaSession>

/**
 * Loads the profile (a new one on first start or when the stored one is unreadable) and closes an attempt left
 * open by a closed page as if the player had left it.
 */
export function openMetaSession({ content, store, clock }: MetaSessionOptions) {
  let stored: string | null = null
  let storageUnavailable = false
  try {
    stored = store.read(PROFILE_KEY)
  } catch {
    storageUnavailable = true
  }
  const loaded = readProfile(stored, content)
  const loadProblem: LoadProblem | 'storageUnavailable' | null = storageUnavailable ? 'storageUnavailable' : loaded.problem
  let profile = loaded.profile
  let saveFailed = false

  function commit<T>(change: (draft: Profile) => T): Committed<T> {
    const draft = structuredClone(profile)
    const result = change(draft)
    profile = draft
    try {
      store.write(PROFILE_KEY, JSON.stringify(profile))
      saveFailed = false
    } catch {
      saveFailed = true
    }
    return { result, saved: !saveFailed }
  }

  if (profile.attempt) commit(abandonAttempt)

  return {
    get profile(): Readonly<Profile> {
      return profile
    },
    /** Why the stored profile could not be used, or `null`. The game then runs on a new profile. */
    get loadProblem() {
      return loadProblem
    },
    /** The last save failed: changes are in memory only. */
    get saveFailed(): boolean {
      return saveFailed
    },
    now: () => clock.now(),

    /**
     * Another tab saved the profile: continue from its version, so the next save here does not put older progress
     * back. This tab's running attempt stays, and its result lands on the newer profile. A stored profile that cannot
     * be read or used leaves the one in memory, which the next save writes back.
     */
    reload() {
      let stored: string | null
      try {
        stored = store.read(PROFILE_KEY)
      } catch {
        return
      }
      if (stored === null) return
      const loaded = readProfile(stored, content)
      if (loaded.problem === null) profile = { ...loaded.profile, attempt: profile.attempt }
    },

    startAttempt: (portId: string, levelNumber: number) =>
      commit((draft) => startAttempt(draft, content, portId, levelNumber)),
    /** Call on the first accepted exit of an attempt; later calls do not save again. */
    markAttemptPlayed: (): Committed<boolean> =>
      profile.attempt && !profile.attempt.played ? commit(markAttemptPlayed) : { result: false, saved: !saveFailed },
    useBooster: (id: BoosterId, payWithCoins: boolean) => commit((draft) => useBooster(draft, content, id, payWithCoins)),
    finishAttempt: (result: AttemptResult) => commit((draft) => finishAttempt(draft, content, result, clock.now())),
    /** Restart or leaving the level. */
    abandonAttempt: () => commit(abandonAttempt),

    collectChest: (sourceId: string, double: boolean) => commit((draft) => collectChest(draft, sourceId, double)),
    claimLogin: (double: boolean) => commit((draft) => claimLogin(draft, content, clock.now(), double)),

    buyUpgrade: (portId: string) => commit((draft) => buyUpgrade(draft, content, portId)),
    buyPortSkin: (portId: string) => commit((draft) => buyPortSkin(draft, content, portId)),
    buyGoldSkin: (portId: string) => commit((draft) => buyGoldSkin(draft, content, portId)),
    equipSkin: (skin: string, gold: boolean) => commit((draft) => equipSkin(draft, skin, gold)),
    setVehicleEnabled: (id: VehicleTypeId, enabled: boolean) =>
      commit((draft) => setVehicleEnabled(draft, content, id, enabled)),

    applyOffer: (id: OfferId, transactionId: string) =>
      commit((draft) => applyOffer(draft, content.economy, id, transactionId)),
    interstitialRequested: () => commit(interstitialRequested),

    updateSettings: (settings: Partial<Settings>) =>
      commit((draft) => {
        draft.settings = { ...draft.settings, ...settings }
      }),
    markIntroSeen: (id: IntroId) =>
      commit((draft) => {
        if (!draft.introsSeen.includes(id)) draft.introsSeen.push(id)
      }),
  }
}
