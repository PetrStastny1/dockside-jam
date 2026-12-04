// Sound, music and vibration of the game. Input: the game screen's `feedback(event)` and `cue(...)` for the meta
// moments. The audio context is created at the first player input (autoplay rules), the music is fetched only
// when `loadMusic()` is called after the intro is shown.

import type { PlatformAdapter } from '../../platform/types.ts'
import type { ScreenFeedback } from '../../ui/game/screen.ts'
import { createCuePlanner, type Cue, type MetaCue } from './cues.ts'
import { CROSSFADE_SECONDS, isMuted, volumes, type AudioSettings, type MuteReasons } from './levels.ts'
import { createSynth, type Synth } from './synth.ts'

export const MUSIC_TRACKS = ['menu', 'gameplay'] as const
export type MusicTrack = (typeof MUSIC_TRACKS)[number]

const TRACK_FILES: Record<MusicTrack, string> = { menu: 'menu-loop.mp3', gameplay: 'gameplay-loop.mp3' }
const CUE_LOG_LIMIT = 500
const VOLUME_SMOOTHING_SECONDS = 0.05

type TrackLoad = 'idle' | 'fetching' | 'fetched' | 'decoded' | 'failed'

/** Snapshot of the audio graph for tests and diagnostics (BRIEF §15 point 9). */
export interface AudioState {
  /** The context exists and the first player input happened. */
  unlocked: boolean
  contextState: AudioContextState | 'none'
  load: Record<MusicTrack, TrackLoad>
  /** Track that should play, and the one that is playing (they differ until the buffer is decoded). */
  wantedTrack: MusicTrack | null
  playingTrack: MusicTrack | null
  /** Target fade gain of each track: 1 for the playing one, 0 after its fade out. */
  trackGains: Record<MusicTrack, number>
  musicVolume: number
  sfxVolume: number
  muted: boolean
  muteReasons: MuteReasons
  settings: AudioSettings
  /** Sound cues that were actually played, newest last. */
  playedCues: string[]
}

export interface FeedbackOptions {
  platform: PlatformAdapter
  settings: AudioSettings
  /** Folder of the music files, with a trailing slash. */
  musicUrl?: string
  /** Tests inject these. */
  createContext?: () => AudioContext
  vibrate?: (milliseconds: number) => boolean
}

export interface Feedback {
  /** Pass to `mountGameScreen` as `events.feedback`. */
  game(event: ScreenFeedback): void
  cue(cue: MetaCue): void
  /** The player's toggles Zvuky, Hudba and Vibrace from the profile. */
  setSettings(settings: AudioSettings): void
  /** Starts fetching both loops. Call once the intro is on screen. */
  loadMusic(): Promise<void>
  /** `null` fades the music out. Plays after the first player input and once the loop is decoded. */
  playMusic(track: MusicTrack | null): void
  state(): AudioState
  destroy(): void
}

interface Playing {
  track: MusicTrack
  gain: GainNode
  source: AudioBufferSourceNode
}

export function createFeedback(options: FeedbackOptions): Feedback {
  const { platform } = options
  const musicUrl = options.musicUrl ?? `${import.meta.env.BASE_URL}music/`
  const planner = createCuePlanner()
  const vibrate = options.vibrate ?? (typeof navigator.vibrate === 'function' ? (ms: number) => navigator.vibrate(ms) : null)

  let settings = options.settings
  const reasons: MuteReasons = { portal: platform.portalMuted(), ad: false, hidden: document.hidden }
  const load: Record<MusicTrack, TrackLoad> = { menu: 'idle', gameplay: 'idle' }
  const bytes: Partial<Record<MusicTrack, ArrayBuffer>> = {}
  const buffers: Partial<Record<MusicTrack, AudioBuffer>> = {}
  const trackGains: Record<MusicTrack, number> = { menu: 0, gameplay: 0 }
  const playedCues: string[] = []
  let wantedTrack: MusicTrack | null = null
  let playing: Playing | null = null
  let ctx: AudioContext | null = null
  let sfxBus: GainNode | null = null
  let musicBus: GainNode | null = null
  let synth: Synth | null = null

  function applyVolumes(): void {
    if (!ctx || !sfxBus || !musicBus) return
    const target = volumes(settings, reasons)
    sfxBus.gain.setTargetAtTime(target.sfx, ctx.currentTime, VOLUME_SMOOTHING_SECONDS)
    musicBus.gain.setTargetAtTime(target.music, ctx.currentTime, VOLUME_SMOOTHING_SECONDS)
  }

  function fade(gain: GainNode, to: number): void {
    const now = ctx?.currentTime ?? 0
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(to, now + CROSSFADE_SECONDS)
  }

  /** Brings the playing loop in line with the wanted one: fade the old one out and the new one in. */
  function reconcileMusic(): void {
    if (!ctx || !musicBus) return
    if ((playing?.track ?? null) === wantedTrack) return
    const previous = playing
    if (previous) {
      fade(previous.gain, 0)
      trackGains[previous.track] = 0
      previous.source.stop(ctx.currentTime + CROSSFADE_SECONDS + 0.05)
    }
    playing = null
    const buffer = wantedTrack ? buffers[wantedTrack] : undefined
    if (!wantedTrack || !buffer) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const gain = ctx.createGain()
    gain.gain.value = 0
    source.connect(gain)
    gain.connect(musicBus)
    source.start()
    fade(gain, 1)
    trackGains[wantedTrack] = 1
    playing = { track: wantedTrack, gain, source }
  }

  async function decodeFetched(): Promise<void> {
    const context = ctx
    if (!context) return
    for (const track of MUSIC_TRACKS) {
      const data = bytes[track]
      if (!data) continue
      delete bytes[track]
      try {
        buffers[track] = await context.decodeAudioData(data)
        load[track] = 'decoded'
      } catch {
        // A broken loop must not stop the game: the failed state is visible in `state()`.
        load[track] = 'failed'
      }
    }
    reconcileMusic()
  }

  /** Touch browsers grant user activation only on pointerup/touchend/click, so resuming is retried on every such input. */
  function resumeContext(): void {
    if (ctx && ctx.state !== 'running') void ctx.resume()
  }

  function unlock(): void {
    if (ctx) {
      resumeContext()
      return
    }
    ctx = options.createContext ? options.createContext() : new AudioContext()
    sfxBus = ctx.createGain()
    musicBus = ctx.createGain()
    sfxBus.connect(ctx.destination)
    musicBus.connect(ctx.destination)
    synth = createSynth(ctx, sfxBus)
    const volume = volumes(settings, reasons)
    sfxBus.gain.value = volume.sfx
    musicBus.gain.value = volume.music
    void ctx.resume()
    void decodeFetched()
  }

  function play(cue: Cue): void {
    if (cue.sound && ctx && synth && volumes(settings, reasons).sfx > 0) {
      synth.play(cue.sound)
      playedCues.push(cue.sound)
      if (playedCues.length > CUE_LOG_LIMIT) playedCues.shift()
    }
    if (cue.vibrate && settings.vibration && vibrate) vibrate(cue.vibrate)
  }

  const unlockEvents = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const
  for (const type of unlockEvents) addEventListener(type, unlock, { capture: true })
  const onVisibility = () => {
    reasons.hidden = document.hidden
    applyVolumes()
    if (!document.hidden) resumeContext()
  }
  document.addEventListener('visibilitychange', onVisibility)
  const stopPlayback = platform.onAdPlayback((playback) => {
    reasons.ad = playback === 'started'
    applyVolumes()
    if (playback !== 'started') resumeContext()
  })
  const stopPortalMute = platform.onPortalMutedChange((muted) => {
    reasons.portal = muted
    applyVolumes()
  })

  return {
    game: (event) => play(planner.game(event)),
    cue: (cue) => play(planner.meta(cue)),
    setSettings(next) {
      settings = next
      applyVolumes()
    },
    async loadMusic() {
      await Promise.all(
        MUSIC_TRACKS.map(async (track) => {
          if (load[track] !== 'idle') return
          load[track] = 'fetching'
          try {
            const response = await fetch(`${musicUrl}${TRACK_FILES[track]}`)
            if (!response.ok) throw new Error(`Music ${TRACK_FILES[track]}: HTTP ${response.status}`)
            bytes[track] = await response.arrayBuffer()
            load[track] = 'fetched'
          } catch {
            // Music is optional: the game runs without it and `state().load` shows what failed.
            load[track] = 'failed'
          }
        }),
      )
      await decodeFetched()
    },
    playMusic(track) {
      wantedTrack = track
      reconcileMusic()
    },
    state: () => ({
      unlocked: ctx !== null,
      contextState: ctx?.state ?? 'none',
      load: { ...load },
      wantedTrack,
      playingTrack: playing?.track ?? null,
      trackGains: { ...trackGains },
      musicVolume: volumes(settings, reasons).music,
      sfxVolume: volumes(settings, reasons).sfx,
      muted: isMuted(reasons),
      muteReasons: { ...reasons },
      settings,
      playedCues: [...playedCues],
    }),
    destroy() {
      for (const type of unlockEvents) removeEventListener(type, unlock, { capture: true })
      document.removeEventListener('visibilitychange', onVisibility)
      stopPlayback()
      stopPortalMute()
      playing?.source.stop()
      void ctx?.close()
    },
  }
}
