// Volumes (BRIEF §11) and who may silence them. Pure, so the mute rules are testable.

export const SFX_VOLUME = 0.5
export const MUSIC_VOLUME = 0.28
export const CROSSFADE_SECONDS = 1

export interface AudioSettings {
  sound: boolean
  music: boolean
  vibration: boolean
}

/** Any reason is enough to silence everything, whatever the player's toggles say. */
export interface MuteReasons {
  /** The portal asks for it; the game's own toggles cannot override it. */
  portal: boolean
  /** An interstitial or rewarded ad is playing. */
  ad: boolean
  /** The page is hidden. */
  hidden: boolean
}

export function isMuted(reasons: MuteReasons): boolean {
  return reasons.portal || reasons.ad || reasons.hidden
}

export function volumes(settings: AudioSettings, reasons: MuteReasons): { sfx: number; music: number } {
  const muted = isMuted(reasons)
  return { sfx: settings.sound && !muted ? SFX_VOLUME : 0, music: settings.music && !muted ? MUSIC_VOLUME : 0 }
}
