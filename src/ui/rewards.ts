// Reward windows (BRIEF §7, §10): chests, the seven-day login reward and the "New" window for a vehicle, a ferry, a
// stamp or the first look at a meta feature. Their cross takes the reward like "Collect" does.

import type { Shell, Unlock } from '../app/shell.ts'
import { BOOSTER_IDS, type Grant, type VehicleTypeId } from '../content/types.ts'
import { ferrySvg } from '../game/render/ferry.ts'
import { coinSvg, iconSvg } from '../game/render/icons.ts'
import { vehicleSvg } from '../game/render/vehicles.ts'
import { rewardGrant } from '../game/meta/grant.ts'
import { loginOffer } from '../game/meta/login.ts'
import type { IntroId } from '../game/meta/types.ts'
import { campaignPort, highestUnlockedPort } from '../game/meta/progress.ts'
import { localize } from '../i18n/index.ts'
import { shellIcon, type ShellIconName } from './icons.ts'
import { lookOf, skinById } from './looks.ts'
import { stampSvg } from './stamps.ts'

/** The parts of a grant as list items: coins, boosters and ferry skins. */
export function grantItems(shell: Shell, grant: Grant): string[] {
  const { t, language } = shell
  const items: string[] = []
  if (grant.coins > 0) items.push(`<li class="reward">${coinSvg()}<span>${t('shell.common.coins', { count: grant.coins })}</span></li>`)
  for (const id of BOOSTER_IDS) {
    if (grant.boosters[id] > 0) {
      items.push(`<li class="reward">${iconSvg(id)}<span>${t('shell.common.boosterCount', { count: grant.boosters[id], booster: t(`shell.meta.boosters.${id}`) })}</span></li>`)
    }
  }
  for (const skin of grant.skins) {
    items.push(`<li class="reward">${shellIcon('ship')}<span>${localize(skinById(shell, skin).name, language)}</span></li>`)
  }
  return items
}

const videoButton = (shell: Shell, label: string) =>
  shell.videoAvailable() ? `<button type="button" class="button-video" data-action="double">${shellIcon('video')}<span>${label}</span></button>` : ''

/** Opens the chests one after another; `done` runs after the last one. */
export function openChestWindows(shell: Shell, sourceIds: readonly string[], done: () => void): void {
  const [sourceId, ...rest] = sourceIds
  const chest = shell.session.profile.chests.find((candidate) => candidate.sourceId === sourceId)
  if (!chest) {
    if (rest.length > 0) openChestWindows(shell, rest, done)
    else done()
    return
  }
  const { t } = shell
  let opened = false
  let waiting = false

  const collect = (double: boolean) => {
    if (shell.commit(shell.session.collectChest(chest.sourceId, double))) shell.track('chest_opened', { chest: chest.sourceId, kind: chest.kind, doubled: double })
  }
  const take = (double: boolean) => {
    collect(double)
    win.close()
    openChestWindows(shell, rest, done)
  }
  const win = shell.open({
    name: 'chest',
    title: () => t(`shell.meta.chests.${chest.kind}`),
    render(body) {
      body.innerHTML = opened
        ? `<div class="chest" data-state="open">${chestSvg()}</div>
           <ul class="rewards">${grantItems(shell, chest.grant).join('')}</ul>
           <div class="window-actions">
             <button type="button" class="button-primary" data-action="collect" data-autofocus>${t('shell.chest.collect')}</button>
             ${videoButton(shell, t('shell.chest.double'))}
           </div>
           <p class="video-wait" role="status">${waiting ? t('shell.common.videoWaiting') : ''}</p>`
        : `<button type="button" class="chest" data-state="closed" data-action="open" data-autofocus aria-label="${t('shell.chest.open')}">${chestSvg()}</button>
           <p class="window-text">${t('shell.chest.tap')}</p>`
    },
    onClose: () => take(false),
    // Home takes the chest but does not go on with the windows after it: the rest wait for the home screen.
    onHome: () => {
      collect(false)
      shell.goHome()
    },
  })
  win.body.addEventListener('click', async (event) => {
    const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]')?.dataset.action : undefined
    if (action === 'open') {
      opened = true
      shell.cue('chestOpen')
      win.refresh()
      win.body.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    } else if (action === 'collect') take(false)
    else if (action === 'double' && !waiting) {
      waiting = true
      win.refresh()
      const watched = await shell.requestVideo('chest', chest.sourceId)
      waiting = false
      if (watched) take(true)
      else win.refresh()
    }
  })
}

function chestSvg(): string {
  return `<svg class="chest-art" viewBox="0 0 120 100" aria-hidden="true">
    <g class="chest-coins">${[30, 52, 74, 92].map((x, index) => `<circle cx="${x}" cy="${30 - (index % 2) * 8}" r="8" fill="var(--coin)" stroke="var(--coin-edge)" stroke-width="2"/>`).join('')}</g>
    <rect x="14" y="46" width="92" height="48" rx="6" fill="var(--color-terracotta)" stroke="var(--color-panel-text)" stroke-width="3"/>
    <path d="M14 62h92" stroke="var(--color-panel-text)" stroke-width="3"/>
    <g class="chest-lid"><path d="M14 48V36a14 14 0 0 1 14-14h64a14 14 0 0 1 14 14v12z" fill="var(--color-terracotta)" stroke="var(--color-panel-text)" stroke-width="3"/></g>
    <rect x="52" y="54" width="16" height="16" rx="3" fill="var(--coin)" stroke="var(--color-panel-text)" stroke-width="3"/>
  </svg>`
}

/** The seven-day login reward (BRIEF §7): past days ticked, today highlighted, later days as a preview. */
export function openLoginWindow(shell: Shell, done: () => void): void {
  const { t, content, session } = shell
  const offer = loginOffer(session.profile, content, session.now())
  if (!offer) return done()
  const days = content.economy.login.days
  const portIndex = highestUnlockedPort(session.profile, content).index
  const firstCycle = session.profile.login.claims < days.length
  let waiting = false

  const claim = (double: boolean) => {
    if (shell.commit(session.claimLogin(double))) {
      shell.track('login_reward', { day: offer.day, doubled: double })
      shell.cue('chestOpen')
    }
    win.close()
    done()
  }
  const win = shell.open({
    name: 'login',
    title: () => t('shell.login.title'),
    render(body) {
      const cards = days.map((reward, index) => {
        const day = index + 1
        const state = day < offer.day ? 'past' : day === offer.day ? 'today' : 'future'
        const grant = { ...rewardGrant(content.economy, [reward], portIndex), skins: reward.firstCycleSkin && firstCycle ? [reward.firstCycleSkin] : [] }
        return `<li class="login-day" data-state="${state}"${state === 'today' ? ' aria-current="date"' : ''}>
          <span class="login-day-name">${t('shell.login.day', { day })}</span>
          ${state === 'past' ? `<span class="login-done">${shellIcon('check')}<span class="visually-hidden">${t('shell.login.claimed')}</span></span>` : ''}
          <ul class="rewards">${grantItems(shell, grant).join('')}</ul>
        </li>`
      })
      body.innerHTML = `<ol class="login-days">${cards.join('')}</ol>
        <div class="window-actions">
          <button type="button" class="button-primary" data-action="collect" data-autofocus>${t('shell.login.collect')}</button>
          ${videoButton(shell, t('shell.login.double'))}
        </div>
        <p class="video-wait" role="status">${waiting ? t('shell.common.videoWaiting') : ''}</p>`
    },
    onClose: () => claim(false),
    onHome: () => claim(false),
  })
  win.body.addEventListener('click', async (event) => {
    const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]')?.dataset.action : undefined
    if (action === 'collect') claim(false)
    else if (action === 'double' && !waiting) {
      waiting = true
      win.refresh()
      const watched = await shell.requestVideo('login', offer.sourceId)
      waiting = false
      if (watched) claim(true)
      else win.refresh()
    }
  })
}

const INTRO_ICONS: Record<IntroId, ShellIconName> = { streak: 'anchor', chest: 'chest', upgrade: 'harbour', dailyTasks: 'tasks', login: 'gift' }

function unlockPreview(shell: Shell, unlock: Unlock): string {
  if (unlock.kind === 'vehicle') return `<span class="unlock-vehicle">${vehicleSvg(unlock.id as VehicleTypeId)}</span>`
  if (unlock.kind === 'skin') return `<span class="unlock-ship">${ferrySvg(lookOf(skinById(shell, unlock.id), false))}</span>`
  if (unlock.kind === 'stamp') return `<span class="unlock-stamp">${stampSvg(campaignPort(shell.content, unlock.portId).port.stamp, 'port')}</span>`
  return `<span class="unlock-icon">${shellIcon(INTRO_ICONS[unlock.id])}</span>`
}

function unlockText(shell: Shell, unlock: Unlock): string {
  const { t, language, content } = shell
  switch (unlock.kind) {
    case 'vehicle':
      return t('shell.unlock.vehicle', { name: t(`content.vehicles.${unlock.id as VehicleTypeId}`) })
    case 'skin':
      return t('shell.unlock.skin', { name: localize(skinById(shell, unlock.id).name, language) })
    case 'stamp':
      return t('shell.unlock.stamp', { port: localize(campaignPort(content, unlock.portId).port.name, language) })
    case 'intro':
      return t(`shell.meta.intros.${unlock.id}`)
  }
}

/** One "New" window: preview, one sentence, Continue and the cross. An intro is marked as seen when it is shown. */
export function openUnlockWindow(shell: Shell, unlock: Unlock, done: () => void): void {
  const { t } = shell
  if (unlock.kind === 'intro') shell.commit(shell.session.markIntroSeen(unlock.id))
  else shell.cue('unlock')
  const finish = () => {
    win.close()
    done()
  }
  const win = shell.open({
    name: 'unlock',
    title: () => t(unlock.kind === 'intro' ? 'shell.unlock.introTitle' : 'shell.unlock.title'),
    render(body) {
      body.innerHTML = `<div class="unlock" data-kind="${unlock.kind}">${unlockPreview(shell, unlock)}</div>
        <p class="window-text">${unlockText(shell, unlock)}</p>
        <div class="window-actions"><button type="button" class="button-primary" data-action="continue">${t('shell.common.continue')}</button></div>`
      body.querySelector('[data-action="continue"]')?.addEventListener('click', finish)
    },
    onClose: finish,
    onHome: () => {
      win.close()
      shell.goHome()
    },
  })
}
