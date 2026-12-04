// Temporary test page `#/lab/platform` (dev server only): buttons for music, cues and ads over the real adapter
// and feedback, so e2e can check them before WP08 wires the real screens. WP08 removes it.

import type { Language } from '../../content/types.ts'
import { createPlatform } from '../../platform/index.ts'
import type { LocalAdapter } from '../../platform/local.ts'
import type { PlatformAdapter } from '../../platform/types.ts'
import type { ScreenFeedback } from '../../ui/game/screen.ts'
import { createFeedback, type Feedback } from './index.ts'

declare global {
  interface Window {
    docksideLab?: { platform: PlatformAdapter; feedback: Feedback; diagnostics: LocalAdapter['diagnostics'] | null }
  }
}

export async function mountPlatformLab(root: HTMLElement, language: Language): Promise<void> {
  const platform = await createPlatform({ language, search: location.search })
  const feedback = createFeedback({ platform, settings: { sound: true, music: true, vibration: true } })
  let settings = { sound: true, music: true, vibration: true }
  let adPlaying = false
  let counter = 0
  await platform.init()
  platform.loadingFinished()
  window.docksideLab = { platform, feedback, diagnostics: 'diagnostics' in platform ? (platform as LocalAdapter).diagnostics : null }

  const main = document.createElement('main')
  main.className = 'lab'
  const status = document.createElement('output')
  status.dataset.testid = 'lab-status'
  const rewardedResult = document.createElement('output')
  rewardedResult.dataset.testid = 'lab-rewarded'
  const showPlayback = () => {
    main.dataset.adPlaying = String(adPlaying)
    status.textContent = `ad ${adPlaying ? 'playing' : 'idle'}`
  }
  platform.onAdPlayback((playback) => {
    adPlaying = playback === 'started'
    showPlayback()
  })
  showPlayback()

  function button(label: string, onClick: () => void | Promise<void>): void {
    const element = document.createElement('button')
    element.type = 'button'
    element.textContent = label
    element.addEventListener('click', () => void onClick())
    main.append(element)
  }

  const movePlay = (events: ScreenFeedback[]) => events.forEach((event) => feedback.game(event))
  const depart: ScreenFeedback = { type: 'depart', departures: [{ berth: 0, ferry: 0 }], pair: null }
  const exit: ScreenFeedback = { type: 'exit', carId: 1, from: [0, 0], dir: 'N', path: [], edge: [0, -1], slot: 0 }

  button('Load music', () => feedback.loadMusic())
  button('Menu music', () => feedback.playMusic('menu'))
  button('Gameplay music', () => feedback.playMusic('gameplay'))
  button('Stop music', () => feedback.playMusic(null))
  button('Toggle sound', () => {
    settings = { ...settings, sound: !settings.sound }
    feedback.setSettings(settings)
  })
  button('Toggle music', () => {
    settings = { ...settings, music: !settings.music }
    feedback.setSettings(settings)
  })
  button('Four departures in one move', () => movePlay([exit, depart, depart, depart, depart]))
  button('Win', () => feedback.game({ type: 'win' }))
  button('Chest cue', () => feedback.cue('chestOpen'))
  button('Gameplay start', () => platform.gameplayStart())
  button('Gameplay stop', () => platform.gameplayStop())
  button('Interstitial', () => platform.commercialBreak())
  button('Rewarded video', async () => {
    counter += 1
    const result = await platform.rewardedBreak({ requestId: `lab-${counter}`, sourceId: 'lab', placement: 'booster' })
    rewardedResult.textContent = `${result.requestId}:${result.outcome}`
  })
  main.append(status, rewardedResult)
  root.replaceChildren(main)
}
