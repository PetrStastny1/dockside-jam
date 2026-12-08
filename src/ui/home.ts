// Title screen (BRIEF §10 "Úvod"): the harbour picture aligned to the quay edge, the logo, the scene, the main
// action, the way to the other screens, the saved progress and the badges of the unlocked daily features.

import type { Shell } from '../app/shell.ts'
import { levelKey } from '../content/load.ts'
import { loadIntroBackdrop } from '../content/index.ts'
import type { VehicleTypeId } from '../content/types.ts'
import type { Orientation } from '../game/render/backdrop.ts'
import { coinSvg } from '../game/render/icons.ts'
import { isLevelUnlocked, MAX_STARS, portWins, totalStars } from '../game/meta/progress.ts'
import { dailyTasksView, weeklyView } from '../game/meta/tasks.ts'
import { equippedLook } from './looks.ts'
import { shellIcon } from './icons.ts'
import { introCover, introSceneHtml, playIntroScene } from './introScene.ts'
import { LANDSCAPE_PICTURE_QUERY, screenPictureUrl } from './pictures.ts'
import { currentShellScale, installShellScale } from './shellScale.ts'
import { streakHtml } from './streak.ts'

/** The lowest level the player has not won yet, or `null` when the whole campaign is won. */
export function continueLevel(shell: Shell): { portId: string; levelNumber: number } | null {
  const { content, session } = shell
  for (const { port } of content.ports) {
    for (let n = 1; n <= content.levelsPerPort; n++) {
      if (!session.profile.levels[levelKey(port.id, n)] && isLevelUnlocked(session.profile, content, port.id, n)) {
        return { portId: port.id, levelNumber: n }
      }
    }
  }
  return null
}

/** What the scene below the quay edge shows, from the most to the least (shell.css `.scene[data-fit]`). */
const SCENE_FITS = ['full', 'small', 'queue', 'none', 'hidden']

/** How long the title screen waits for its picture before it shows without it. */
const BACKDROP_WAIT_MS = 3000

export function renderHome(shell: Shell, root: HTMLElement): { destroy(): void } {
  installShellScale()
  const { content, session, t } = shell
  const profile = session.profile
  const intro = loadIntroBackdrop()
  const landscape = matchMedia(LANDSCAPE_PICTURE_QUERY)

  const levelsTotal = content.ports.length * content.levelsPerPort
  const levelsDone = content.ports.reduce((sum, { port }) => sum + portWins(profile, content, port.id), 0)
  const started = levelsDone > 0
  const vehicles = profile.vehicles
    .filter((vehicle) => vehicle.enabled && content.economy.vehicles.find(({ id }) => id === vehicle.id)?.size === 1)
    .map(({ id }) => id as VehicleTypeId)

  const daily = dailyTasksView(profile, content, session.now())
  const weekly = weeklyView(profile, content, session.now())
  const chests = profile.chests.length
  const badges = [
    daily
      ? `<button type="button" class="badge" data-action="daily">${shellIcon('tasks')}<span>${t('shell.home.daily', { done: daily.filter((task) => task.paid).length, total: daily.length })}</span></button>`
      : '',
    weekly
      ? `<button type="button" class="badge" data-action="weekly">${shellIcon('weekly')}<span>${t('shell.home.weekly', { progress: weekly.progress, target: weekly.target })}</span></button>`
      : '',
    chests > 0
      ? `<button type="button" class="badge" data-action="chests">${shellIcon('chest')}<span>${t('shell.home.chests', { count: chests })}</span></button>`
      : '',
  ].join('')

  root.innerHTML = `
    <main class="home" data-state="ready" data-backdrop="pending">
      <img class="home-fill" alt="" decoding="async">
      <img class="home-picture" alt="" decoding="async">
      <div class="home-layout">
        <h1 class="logo home-logo"><span>${t('common.gameTitle')}</span><svg class="logo-ramp" viewBox="0 0 24 12" aria-hidden="true"><path d="M6 7l6-4 6 4M6 11l6-4 6 4" fill="none" stroke="currentColor" stroke-width="2"/></svg></h1>
        <div class="home-scene">${introSceneHtml({ look: equippedLook(shell).look, vehicles, label: t('shell.home.scene') })}</div>
        <div class="home-actions">
          <button type="button" class="button-primary home-main" data-action="main">${shellIcon('play')}<span>${t(started ? 'shell.home.continue' : 'shell.home.play')}</span></button>
          <div class="home-more">
            <button type="button" class="button-secondary" data-action="map">${shellIcon('map')}<span>${t('shell.home.levels')}</span></button>
            <button type="button" class="button-secondary" data-action="harbour">${shellIcon('harbour')}<span>${t('shell.home.harbour')}</span></button>
            <button type="button" class="button-secondary" data-action="logbook">${shellIcon('logbook')}<span>${t('shell.home.logbook')}</span></button>
            <button type="button" class="button-secondary" data-action="settings">${shellIcon('settings')}<span>${t('shell.home.settings')}</span></button>
          </div>
          <div class="home-progress">
            <p class="progress-item">${t('shell.home.levelsDone', { done: levelsDone, total: levelsTotal })}</p>
            <p class="progress-item">${shellIcon('star')}<span>${t('shell.home.stars', { stars: totalStars(profile), total: levelsTotal * MAX_STARS })}</span></p>
            <p class="progress-item wallet">${coinSvg()}<span>${t('shell.common.coins', { count: profile.coins })}</span></p>
            ${streakHtml(shell, profile.streak)}
          </div>
          ${badges ? `<div class="home-badges">${badges}</div>` : ''}
        </div>
      </div>
    </main>`

  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector) as T
  const homeEl = find('.home')
  const picture = find<HTMLImageElement>('.home-picture')
  const fill = find<HTMLImageElement>('.home-fill')
  const sceneBox = find('.home-scene')
  const sceneEl = find('.scene')
  const quay = find('.scene-quay')
  const actionsEl = find('.home-actions')

  /**
   * The picture and the scene show only once the picture is decoded; until then a stand-in of the same composition is under the menu, which is usable at once (shell.css `data-backdrop`). On a
   * failed or very slow load the scene shows anyway after a moment, still over the stand-in, never over a flat colour. Only the decoding of the current `src` can end the wait for good: a turn of the
   * device during it changes the `src`, and the answer for the old one is ignored.
   */
  let destroyed = false
  const revealTimer = setTimeout(() => {
    if (homeEl.dataset.backdrop === 'pending') homeEl.dataset.backdrop = 'late'
  }, BACKDROP_WAIT_MS)
  async function revealWhenDecoded(url: string) {
    const results = await Promise.allSettled([picture.decode(), fill.decode()])
    if (destroyed || picture.getAttribute('src') !== url) return
    homeEl.dataset.backdrop = results.every(({ status }) => status === 'fulfilled') ? 'ready' : 'late'
    if (homeEl.dataset.backdrop === 'ready') clearTimeout(revealTimer)
  }

  /**
   * The picture covers the window and the scene is moved so its quay edge (where the ramps end) lies on the quay edge
   * of the picture.
   */
  function place() {
    const orientation: Orientation = landscape.matches ? 'landscape' : 'portrait'
    const url = screenPictureUrl('intro', orientation)
    if (url && picture.getAttribute('src') !== url) {
      picture.src = fill.src = url
      if (homeEl.dataset.backdrop !== 'ready') void revealWhenDecoded(url)
    }
    sceneBox.style.translate = ''
    const frame = homeEl.getBoundingClientRect()
    const cover = introCover(intro[orientation], frame)
    // The layout never grows wider than the picture, so the card does not hang over its edge on a wide window.
    homeEl.style.setProperty('--picture-width', `${Math.min(cover.width, frame.width) / currentShellScale()}px`)
    homeEl.style.setProperty('--quay-y', `${(cover.quayY / frame.height) * 100}%`)
    // The scene width in the units of the zoomed layout, for the ferry size (shell.css `.scene`): `cqw` under `zoom`
    // differs between WebKit and Chromium.
    sceneEl.style.setProperty('--scene-w', `${sceneEl.getBoundingClientRect().width / currentShellScale()}px`)
    // The scene is zoomed with the layout, so its translation is in zoomed pixels. Each fit changes the height of the
    // scene and so where its quay edge falls, which is why the move is made again for each.
    for (const fit of SCENE_FITS) {
      sceneEl.dataset.fit = fit
      sceneBox.style.translate = ''
      const shift = cover.quayY - (quay.getBoundingClientRect().bottom - frame.top)
      sceneBox.style.translate = `0 ${shift / currentShellScale()}px`
      // The card is measured for each fit too: a taller scene pushes it down.
      const actions = actionsEl.getBoundingClientRect()
      const scene = sceneEl.getBoundingClientRect()
      // The row and the parking keep a small gap above the card; the ferries only must not reach under it.
      const gap = fit === 'none' ? 0 : 4
      const clash = scene.left < actions.right && actions.left < scene.right && scene.bottom > actions.top - gap
      if (fit === 'hidden' || (!clash && scene.bottom <= frame.bottom)) break
    }
    Object.assign(picture.style, {
      left: `${cover.left}px`,
      top: `${cover.top}px`,
      width: `${cover.width}px`,
      height: `${cover.height}px`,
    })
  }
  // Placing changes the size of the scene, so it runs on the next frame, outside the observer's own delivery.
  let frameRequest = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frameRequest)
    frameRequest = requestAnimationFrame(place)
  })
  observer.observe(homeEl)
  observer.observe(sceneEl)
  landscape.addEventListener('change', place)
  const scene = playIntroScene(sceneEl, shell.reducedMotion())

  homeEl.addEventListener('click', (event) => {
    const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]')?.dataset.action : undefined
    if (action === 'main') {
      const next = continueLevel(shell)
      if (next) shell.play(next.portId, next.levelNumber)
      else shell.openMap()
    } else if (action === 'map') shell.openMap()
    else if (action === 'harbour') shell.openHarbour()
    else if (action === 'logbook') shell.openLogbook()
    else if (action === 'settings') shell.openSettings()
    else if (action === 'daily') shell.openDailyTasks()
    else if (action === 'weekly') shell.openWeekly()
    else if (action === 'chests') shell.openChests(session.profile.chests.map(({ sourceId }) => sourceId))
  })

  return {
    destroy() {
      destroyed = true
      scene.stop()
      clearTimeout(revealTimer)
      cancelAnimationFrame(frameRequest)
      observer.disconnect()
      landscape.removeEventListener('change', place)
    },
  }
}
