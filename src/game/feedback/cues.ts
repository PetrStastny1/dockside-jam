// Which sound and vibration answers which event (BRIEF §8). Pure, so the per-move limits are testable.

import type { ScreenFeedback } from '../../ui/game/screen.ts'

export type SoundCue =
  | 'launch'
  | 'board'
  | 'boatTone'
  | 'knock'
  | 'defeat'
  | 'victory'
  | 'splash'
  | 'rustle'
  | 'crack'
  | 'coins'
  | 'stamp'
  | 'unlock'
  | 'upgrade'
  | 'streakUp'
  | 'streakLost'

/** Meta moments the game screen does not report (WP06 and WP08 call `feedback.cue`). A level win comes from the game event. */
export type MetaCue = 'portChange' | 'chestOpen' | 'stamp' | 'unlock' | 'upgrade' | 'streakUp' | 'streakLost'

export interface Cue {
  sound: SoundCue | null
  /** Vibration in ms. */
  vibrate: number | null
}

export const MAX_BOAT_TONES_PER_MOVE = 2

const SILENT: Cue = { sound: null, vibrate: null }

const META_CUES: Record<MetaCue, Cue> = {
  portChange: { sound: 'victory', vibrate: 30 },
  chestOpen: { sound: 'coins', vibrate: 20 },
  stamp: { sound: 'stamp', vibrate: 25 },
  unlock: { sound: 'unlock', vibrate: 25 },
  upgrade: { sound: 'upgrade', vibrate: null },
  streakUp: { sound: 'streakUp', vibrate: null },
  streakLost: { sound: 'streakLost', vibrate: null },
}

export interface CuePlanner {
  game(event: ScreenFeedback): Cue
  meta(cue: MetaCue): Cue
}

/** A move starts with the car's exit (or a rejected tap); the boat tones and the departure buzz are limited per move. */
export function createCuePlanner(): CuePlanner {
  let boatTones = 0
  let buzzed = false

  return {
    game(event) {
      switch (event.type) {
        case 'exit':
          boatTones = 0
          buzzed = false
          return { sound: 'launch', vibrate: null }
        case 'rejected':
          return { sound: 'knock', vibrate: null }
        case 'board':
          return { sound: 'board', vibrate: null }
        case 'depart': {
          const vibrate = buzzed ? null : 18
          buzzed = true
          if (boatTones >= MAX_BOAT_TONES_PER_MOVE) return { sound: null, vibrate }
          boatTones += 1
          return { sound: 'boatTone', vibrate }
        }
        case 'tide':
          return { sound: 'splash', vibrate: null }
        case 'reveal':
          return { sound: 'rustle', vibrate: null }
        case 'iceCrack':
          return { sound: 'crack', vibrate: null }
        case 'win':
          return { sound: 'victory', vibrate: 30 }
        case 'lose':
          return { sound: 'defeat', vibrate: 22 }
        default:
          return SILENT
      }
    },
    meta: (cue) => META_CUES[cue],
  }
}
