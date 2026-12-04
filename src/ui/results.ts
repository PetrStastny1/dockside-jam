// Level results and the booster window (BRIEF §3, §7, §10): the win with stars, coins, streak and its gift, chests,
// tasks and collection news; the loss with its reason, the waiting row, the streak at stake and the boosters that can
// still save the attempt; the booster window with price, wallet and, where the adapter has one, a video.

import type { Shell } from '../app/shell.ts'
import type { BoosterId, Port } from '../content/types.ts'
import { coinSvg, iconSvg } from '../game/render/icons.ts'
import { streakGifts } from '../game/meta/attempt.ts'
import { grantOf } from '../game/meta/grant.ts'
import { campaignPort, MAX_STARS } from '../game/meta/progress.ts'
import type { WinSummary } from '../game/meta/types.ts'
import { localize } from '../i18n/index.ts'
import { shellIcon } from './icons.ts'
import { grantItems } from './rewards.ts'
import { stampSvg } from './stamps.ts'
import { streakHtml } from './streak.ts'
import type { ShellWindow } from './windows.ts'

/** What the main button of a win does: the next level, the voyage to the port just unlocked, or the map. */
export type WinNext = 'next' | 'sail' | 'map'

export interface WinActions {
  next(): void
  replay(): void
  /** The cross: the level list of the port. */
  levels(): void
  home(): void
  openChest(sourceId: string): void
}

const actionOf = (event: Event) =>
  event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]') : null

export function openWinWindow(shell: Shell, port: Port, summary: WinSummary, next: WinNext, actions: WinActions): ShellWindow {
  const { content, session } = shell
  const win = shell.open({
    name: 'win',
    title: () => shell.t('shell.win.title'),
    render(body) {
      const stars = Array.from(
        { length: MAX_STARS },
        (_, index) => `<span class="result-star" data-full="${index < summary.stars}" style="--index: ${index}">${shellIcon('star')}</span>`,
      )
      const gift = grantItems(shell, grantOf({ boosters: streakGifts(content, summary.streak) }))
      const chests = summary.chests.map((chest) => {
        const waiting = session.profile.chests.some(({ sourceId }) => sourceId === chest.sourceId)
        return waiting
          ? `<li><button type="button" class="button-secondary chest-button" data-action="chest" data-chest="${chest.sourceId}">${shellIcon('chest')}<span>${shell.t('shell.win.openChest', { chest: shell.t(`shell.meta.chests.${chest.kind}`) })}</span></button></li>`
          : `<li class="reward">${shellIcon('check')}<span>${shell.t('shell.win.chestCollected', { chest: shell.t(`shell.meta.chests.${chest.kind}`) })}</span></li>`
      })
      const news: string[] = []
      for (const task of summary.tasksCompleted) {
        const target = content.economy.dailyTasks.slots.flatMap(({ tasks }) => tasks).find(({ id }) => id === task.task)?.target ?? 1
        news.push(`<li class="reward">${shellIcon('tasks')}<span>${shell.t('shell.win.task', { task: shell.t(`shell.meta.dailyTasks.${task.task}`, { count: target }), coins: task.coins })}</span></li>`)
      }
      if (summary.weeklyCompleted) news.push(`<li class="reward">${shellIcon('weekly')}<span>${shell.t('shell.win.weekly')}</span></li>`)
      if (summary.stamp) news.push(`<li class="reward result-stamp">${stampSvg(port.stamp, 'port')}<span>${shell.t('shell.win.stamp', { port: localize(port.name, shell.language) })}</span></li>`)
      if (summary.goldStampCoins !== null) news.push(`<li class="reward result-stamp">${stampSvg(port.stamp, 'gold')}<span>${shell.t('shell.win.goldStamp', { count: summary.goldStampCoins })}</span></li>`)
      for (const vehicle of summary.vehiclesUnlocked) news.push(`<li class="reward">${shellIcon('logbook')}<span>${shell.t('shell.unlock.vehicle', { name: shell.t(`content.vehicles.${vehicle}`) })}</span></li>`)
      if (summary.skinsUnlocked.length > 0) news.push(...grantItems(shell, grantOf({ skins: summary.skinsUnlocked })))
      if (summary.portUnlocked) {
        const opened = campaignPort(content, summary.portUnlocked).port
        news.push(`<li class="reward">${shellIcon('map')}<span>${shell.t('shell.win.portOpen', { port: localize(opened.name, shell.language) })}</span></li>`)
      }
      const nextLabel = next === 'sail' ? 'shell.win.sail' : next === 'map' ? 'shell.win.map' : 'shell.win.next'
      body.innerHTML = `<p class="result-stars" role="img" aria-label="${shell.t('shell.win.stars', { count: summary.stars })}">${stars.join('')}</p>
        <p class="result-coins">${coinSvg()}<span>${shell.t('shell.win.coins', { count: summary.coins })}</span></p>
        <div class="result-streak">${streakHtml(shell, summary.streak)}<span>${shell.t('shell.common.streak', { count: summary.streak })}</span></div>
        ${gift.length > 0 ? `<p class="section-title">${shellIcon('gift')}${shell.t('shell.win.gift')}</p><ul class="rewards">${gift.join('')}</ul>` : ''}
        ${chests.length + news.length > 0 ? `<ul class="rewards result-news">${chests.join('')}${news.join('')}</ul>` : ''}
        <div class="window-actions">
          <button type="button" class="button-primary" data-action="next" data-autofocus>${shellIcon(next === 'sail' ? 'ship' : next === 'map' ? 'map' : 'play')}<span>${shell.t(nextLabel)}</span></button>
          <button type="button" class="button-secondary" data-action="replay">${shellIcon('restart')}<span>${shell.t('shell.win.replay')}</span></button>
        </div>`
    },
    onClose: actions.levels,
    onHome: actions.home,
  })
  win.body.addEventListener('click', (event) => {
    const target = actionOf(event)
    if (target?.dataset.action === 'next') actions.next()
    else if (target?.dataset.action === 'replay') actions.replay()
    else if (target?.dataset.action === 'chest' && target.dataset.chest) actions.openChest(target.dataset.chest)
  })
  return win
}

/** A booster the loss window offers, with where it would come from. */
export interface LossBooster {
  id: BoosterId
  /** Gifts and stock left, or the price when it would be bought. */
  owned: number
  price: number
}

export interface LossView {
  reason: 'queueFull' | 'noExit'
  used: number
  capacity: number
  streak: number
  boosters: LossBooster[]
  /** Continue with +1 space for a video (BRIEF §12). */
  video: boolean
}

export interface LossActions {
  retry(): void
  levels(): void
  home(): void
  booster(id: BoosterId): void
  continueWithVideo(): void
}

export function openLossWindow(shell: Shell, view: LossView, actions: LossActions): ShellWindow {
  const win = shell.open({
    name: 'loss',
    title: () => shell.t('shell.loss.title'),
    render(body) {
      const { t } = shell
      const boosters = view.boosters.map(
        ({ id, owned, price }) => `<button type="button" class="button-secondary" data-action="booster" data-booster="${id}">${iconSvg(id)}<span>${t(`shell.meta.boosters.${id}`)}</span>
          <small>${owned > 0 ? t('shell.loss.owned', { count: owned }) : `${coinSvg()}${price}`}</small></button>`,
      )
      body.innerHTML = `<p class="window-text loss-reason">${t(`shell.loss.reasons.${view.reason}`)}</p>
        <p class="loss-queue">${t('shell.loss.queue', { used: view.used, capacity: view.capacity })}</p>
        ${view.streak > 0 ? `<div class="loss-streak">${streakHtml(shell, view.streak)}<span>${t('shell.loss.streakLost', { count: view.streak })}</span></div>` : ''}
        <div class="window-actions">
          <button type="button" class="button-primary" data-action="retry" data-autofocus>${shellIcon('restart')}<span>${t('shell.loss.retry')}</span></button>
          ${view.video ? `<button type="button" class="button-video" data-action="video">${shellIcon('video')}<span>${t('shell.loss.video')}</span></button>` : ''}
        </div>
        ${boosters.length > 0 ? `<p class="section-title">${t('shell.loss.boosters')}</p><div class="loss-boosters">${boosters.join('')}</div>` : ''}`
    },
    onClose: actions.levels,
    onHome: actions.home,
  })
  win.body.addEventListener('click', (event) => {
    const target = actionOf(event)
    const action = target?.dataset.action
    if (action === 'retry') actions.retry()
    else if (action === 'video') actions.continueWithVideo()
    else if (action === 'booster' && target?.dataset.booster) actions.booster(target.dataset.booster as BoosterId)
  })
  return win
}

export interface BoosterWindowOptions {
  id: BoosterId
  price: number
  video: boolean
  buy(window: ShellWindow): void
  /** Resolves once the video request settled; the window then takes taps again unless it was closed. */
  watch(window: ShellWindow): Promise<void>
  close(window: ShellWindow): void
  home(): void
}

/** Shown when a booster has no gift or stock left (BRIEF §3 "Nákup pomůcky"). */
export function openBoosterWindow(shell: Shell, options: BoosterWindowOptions): ShellWindow {
  let waiting = false
  const win = shell.open({
    name: 'booster',
    title: () => shell.t(`shell.meta.boosters.${options.id}`),
    render(body) {
      const { t } = shell
      const coins = shell.session.profile.coins
      const affordable = coins >= options.price
      body.innerHTML = `<p class="booster-art">${iconSvg(options.id)}</p>
        <p class="window-text">${t(`shell.booster.about.${options.id}`)}</p>
        <p class="wallet">${coinSvg()}<span>${t('shell.common.wallet', { count: coins })}</span></p>
        <div class="window-actions">
          <button type="button" class="button-primary" data-action="buy"${affordable && !waiting ? '' : ' disabled'}>${affordable ? `${coinSvg()}<span>${t('shell.booster.buy', { price: options.price })}</span>` : t('shell.common.notEnough')}</button>
          ${options.video ? `<button type="button" class="button-video" data-action="video"${waiting ? ' disabled' : ''}>${shellIcon('video')}<span>${t('shell.common.watchVideo')}</span></button>` : ''}
        </div>
        <p class="video-wait" role="status">${waiting ? t('shell.common.videoWaiting') : ''}</p>`
    },
    onClose: () => options.close(win),
    onHome: options.home,
  })
  win.body.addEventListener('click', (event) => {
    const action = actionOf(event)?.dataset.action
    if (action === 'buy') options.buy(win)
    else if (action === 'video' && !waiting) {
      waiting = true
      win.refresh()
      void options.watch(win).then(() => {
        waiting = false
        if (win.dialog.isConnected) win.refresh()
      })
    }
  })
  return win
}
