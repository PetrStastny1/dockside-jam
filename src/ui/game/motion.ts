// Animations of the game screen. Every animation runs through the Web Animations API and is tracked here, so pausing
// the game freezes a move mid-way and resuming continues it (BRIEF §4). Durations come from the motion tokens.

const MOTION_NAMES = ['exit', 'board', 'ferry', 'cascade-max', 'wrong-tap', 'full-queue', 'tide', 'tarp', 'ice', 'fade'] as const
export type MotionName = (typeof MOTION_NAMES)[number]

/** Movement disappears with reduced motion; highlights stay as a change of at most 100 ms (BRIEF §8). */
const MOVEMENT: readonly MotionName[] = ['exit', 'board', 'ferry', 'cascade-max']
const REDUCED_HIGHLIGHT_MAX = 100

export interface Motion {
  duration(name: MotionName): number
  animate(element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation
  /** Resolves after `ms` of running time; a pause stops the clock. */
  wait(ms: number): Promise<void>
  /** Resolves at once, or when the game is resumed. */
  running(): Promise<void>
  pause(): void
  resume(): void
  /** Ends every animation at its final frame (the screen is going away). */
  finishAll(): void
  /** The player's reduced-motion setting on top of the system one. */
  setReduced(reduced: boolean): void
}

/** A motion token value (`260ms` or `0.26s`) in ms. */
export const motionMs = (value: string): number => {
  const number = Number.parseFloat(value)
  return value.trim().endsWith('ms') ? number : number * 1000
}

export function createMotion(root: HTMLElement, timer: HTMLElement): Motion {
  const active = new Set<Animation>()
  let paused = false
  let waiting: (() => void)[] = []

  const motion: Motion = {
    duration: (name) => motionMs(getComputedStyle(root).getPropertyValue(`--motion-${name}`)),
    animate(element, keyframes, options) {
      const animation = element.animate(keyframes, options)
      active.add(animation)
      animation.addEventListener('finish', () => active.delete(animation))
      if (paused) animation.pause()
      return animation
    },
    async wait(ms) {
      if (ms <= 0) return
      await motion.animate(timer, [{ opacity: 0 }, { opacity: 0 }], { duration: ms }).finished
    },
    running: () => (paused ? new Promise((resolve) => waiting.push(resolve)) : Promise.resolve()),
    pause() {
      paused = true
      for (const animation of active) animation.pause()
    },
    resume() {
      paused = false
      for (const animation of active) animation.play()
      for (const resolve of waiting) resolve()
      waiting = []
    },
    finishAll() {
      for (const animation of active) animation.finish()
      motion.resume()
    },
    setReduced(reduced) {
      const page = getComputedStyle(document.documentElement)
      for (const name of MOTION_NAMES) {
        const property = `--motion-${name}`
        if (!reduced) root.style.removeProperty(property)
        else {
          const value = MOVEMENT.includes(name) ? 0 : Math.min(motionMs(page.getPropertyValue(property)), REDUCED_HIGHLIGHT_MAX)
          root.style.setProperty(property, `${value}ms`)
        }
      }
    },
  }
  return motion
}
