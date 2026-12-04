// Sound effects made with Web Audio, no sample files (BRIEF §11). Peak gains follow the brief; the effect bus
// (`out`) scales everything by the overall effect volume.

import type { SoundCue } from './cues.ts'

interface Tone {
  freq: number
  freqEnd?: number
  type?: OscillatorType
  at?: number
  length: number
  peak: number
}

export interface Synth {
  play(cue: SoundCue): void
}

export function createSynth(ctx: AudioContext, out: AudioNode): Synth {
  let noiseBuffer: AudioBuffer | null = null

  function noise(): AudioBuffer {
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const samples = noiseBuffer.getChannelData(0)
      // Fixed pattern, not Math.random: the sound is the same every time.
      let seed = 0x2545f491
      for (let index = 0; index < samples.length; index += 1) {
        seed ^= seed << 13
        seed ^= seed >>> 17
        seed ^= seed << 5
        samples[index] = ((seed >>> 0) / 0xffffffff) * 2 - 1
      }
    }
    return noiseBuffer
  }

  function envelope(start: number, length: number, peak: number): GainNode {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.02, length / 4))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    gain.connect(out)
    return gain
  }

  function tone({ freq, freqEnd, type = 'sine', at = 0, length, peak }: Tone): void {
    const start = ctx.currentTime + at
    const oscillator = ctx.createOscillator()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(freq, start)
    if (freqEnd) oscillator.frequency.exponentialRampToValueAtTime(freqEnd, start + length)
    oscillator.connect(envelope(start, length, peak))
    oscillator.start(start)
    oscillator.stop(start + length + 0.05)
  }

  function burst(filter: BiquadFilterType, freq: number, length: number, peak: number, at = 0): void {
    const start = ctx.currentTime + at
    const source = ctx.createBufferSource()
    source.buffer = noise()
    const biquad = ctx.createBiquadFilter()
    biquad.type = filter
    biquad.frequency.value = freq
    source.connect(biquad)
    biquad.connect(envelope(start, length, peak))
    source.start(start)
    source.stop(start + length + 0.05)
  }

  const cues: Record<SoundCue, () => void> = {
    launch: () => burst('bandpass', 500, 0.26, 0.12),
    board: () => {
      tone({ freq: 240, freqEnd: 140, type: 'triangle', length: 0.09, peak: 0.18 })
      burst('bandpass', 1200, 0.04, 0.08)
    },
    boatTone: () => {
      tone({ freq: 98, length: 0.9, peak: 0.16 })
      tone({ freq: 147, length: 0.9, peak: 0.1 })
    },
    knock: () => tone({ freq: 150, freqEnd: 90, length: 0.09, peak: 0.1 }),
    defeat: () => {
      tone({ freq: 196, length: 0.22, peak: 0.1 })
      tone({ freq: 131, at: 0.2, length: 0.4, peak: 0.1 })
    },
    victory: () => {
      for (const [index, freq] of [523, 659, 784].entries()) tone({ freq, at: index * 0.18, length: 0.5, peak: 0.2 })
    },
    splash: () => burst('lowpass', 700, 0.4, 0.05),
    rustle: () => burst('highpass', 3000, 0.18, 0.06),
    crack: () => burst('bandpass', 1800, 0.07, 0.1),
    coins: () => {
      for (const [index, freq] of [1319, 1760, 1568, 2093].entries()) tone({ freq, at: index * 0.07, length: 0.16, peak: 0.12 })
    },
    stamp: () => tone({ freq: 110, freqEnd: 60, type: 'triangle', length: 0.14, peak: 0.18 }),
    unlock: () => {
      for (const [index, freq] of [440, 554, 659].entries()) tone({ freq, at: index * 0.12, length: 0.35, peak: 0.14 })
    },
    upgrade: () => tone({ freq: 587, length: 0.5, peak: 0.12 }),
    streakUp: () => {
      tone({ freq: 440, length: 0.18, peak: 0.12 })
      tone({ freq: 659, at: 0.12, length: 0.3, peak: 0.12 })
    },
    streakLost: () => tone({ freq: 165, freqEnd: 110, length: 0.4, peak: 0.1 }),
  }

  return { play: (cue) => cues[cue]() }
}
