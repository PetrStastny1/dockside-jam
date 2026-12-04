// Harbour and buying (BRIEF §7 "Šest vylepšení", §10 "Přístav a nákup"): the furthest unlocked port, a switch among
// the unlocked ports, the whole backdrop with the bought upgrades and the six upgrades in order with a preview, price
// and wins needed. A purchase happens after it is confirmed and saved.

import type { Shell } from '../app/shell.ts'
import type { Port, Upgrade } from '../content/types.ts'
import { backdropSvg, BACKDROP_SIZE, type Orientation } from '../game/render/backdrop.ts'
import { backdropImageUrl } from '../game/render/backdropImages.ts'
import { coinSvg } from '../game/render/icons.ts'
import { highestUnlockedPort, isPortUnlocked } from '../game/meta/progress.ts'
import { upgradeView } from '../game/meta/upgrades.ts'
import { localize } from '../i18n/index.ts'
import { openConfirm } from './confirm.ts'
import { shellIcon } from './icons.ts'
import { LANDSCAPE_PICTURE_QUERY } from './pictures.ts'

/** Margin around an upgrade in its preview, in % of the picture. */
const PREVIEW_MARGIN = 3

/** The backdrop cut to the place of one upgrade, drawn with that upgrade. */
function upgradePreview(port: Port, upgrade: Upgrade, orientation: Orientation): string {
  const { width, height } = BACKDROP_SIZE[orientation]
  const { x, y, w, h } = upgrade.placeholder
  const box = [x - PREVIEW_MARGIN, y - PREVIEW_MARGIN, w + 2 * PREVIEW_MARGIN, h + 2 * PREVIEW_MARGIN]
  const [left, top, boxWidth, boxHeight] = box.map((value, index) => (value * (index % 2 === 0 ? width : height)) / 100)
  return backdropSvg(port, { orientation, upgrades: [upgrade.id], imageUrl: backdropImageUrl(port.id, orientation) })
    .replace(/viewBox="[^"]*"/, `viewBox="${left} ${top} ${boxWidth} ${boxHeight}"`)
    .replace('preserveAspectRatio="none"', 'preserveAspectRatio="xMidYMid slice"')
}

export function openHarbourPage(shell: Shell): void {
  const { t, content, session } = shell
  const landscape = matchMedia(LANDSCAPE_PICTURE_QUERY)
  const unlockedPorts = () => content.ports.filter(({ port }) => isPortUnlocked(session.profile, content, port.id)).map(({ port }) => port)
  let portId = highestUnlockedPort(session.profile, content).port.id
  let justBought: string | null = null
  const render = () => win.refresh()

  const win = shell.open({
    name: 'harbour',
    kind: 'page',
    title: () => t('shell.harbour.title'),
    render(body) {
      const ports = unlockedPorts()
      const index = ports.findIndex((port) => port.id === portId)
      const port = ports[index]
      const orientation: Orientation = landscape.matches ? 'landscape' : 'portrait'
      const view = upgradeView(session.profile, content, port.id)
      const bought = port.upgrades.slice(0, view.bought).map((upgrade) => upgrade.id)
      const items = port.upgrades.map((upgrade, step) => {
        const name = localize(upgrade.name, shell.language)
        let state: string
        let detail: string
        if (step < view.bought) {
          state = 'bought'
          detail = `<span class="upgrade-state">${shellIcon('check')}${t('shell.harbour.bought')}</span>`
        } else if (step === view.bought && view.next) {
          const { price, wins, minWins, winsMet, affordable } = view.next
          state = winsMet ? 'available' : 'waiting'
          detail = `<span class="upgrade-terms"><span class="upgrade-price">${coinSvg()}${price}</span>
            <span class="upgrade-wins">${t('shell.harbour.wins', { wins: Math.min(wins, minWins), needed: minWins })}</span></span>
            ${winsMet ? `<button type="button" class="button-primary" data-action="buy"${affordable ? '' : ' disabled'}>${t(affordable ? 'shell.harbour.build' : 'shell.common.notEnough')}</button>` : ''}`
        } else {
          state = 'later'
          detail = `<span class="upgrade-state">${shellIcon('lock')}${t('shell.harbour.later')}</span>`
        }
        return `<li class="upgrade" data-state="${state}"${upgrade.id === justBought ? ' data-new' : ''}>
          <span class="upgrade-preview">${upgradePreview(port, upgrade, orientation)}</span>
          <span class="upgrade-name">${step + 1}. ${name}</span>${detail}</li>`
      })
      const switcher = ports.length > 1
        ? `<button type="button" class="icon-action" data-action="previous" aria-label="${t('shell.harbour.previous')}"${index > 0 ? '' : ' disabled'}>${shellIcon('prev')}</button>
           <h3 class="harbour-port">${localize(port.name, shell.language)}</h3>
           <button type="button" class="icon-action" data-action="next" aria-label="${t('shell.harbour.next')}"${index < ports.length - 1 ? '' : ' disabled'}>${shellIcon('next')}</button>`
        : `<h3 class="harbour-port">${localize(port.name, shell.language)}</h3>`
      body.innerHTML = `<div class="harbour">
        <div class="harbour-bar">
          <p class="harbour-count">${t('shell.harbour.count', { count: view.bought, total: port.upgrades.length })}</p>
          <p class="wallet">${coinSvg()}<span>${t('shell.common.coins', { count: session.profile.coins })}</span></p>
          <button type="button" class="button-secondary" data-action="logbook">${shellIcon('logbook')}<span>${t('shell.home.logbook')}</span></button>
        </div>
        <div class="harbour-switch">${switcher}</div>
        <div class="harbour-view" style="aspect-ratio: ${BACKDROP_SIZE[orientation].width} / ${BACKDROP_SIZE[orientation].height}; --view-ratio: ${BACKDROP_SIZE[orientation].width / BACKDROP_SIZE[orientation].height}">${backdropSvg(port, { orientation, upgrades: bought, imageUrl: backdropImageUrl(port.id, orientation) })}</div>
        <ol class="upgrade-list">${items.join('')}</ol>
      </div>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
    dispose: () => landscape.removeEventListener('change', render),
  })
  landscape.addEventListener('change', render)

  win.body.addEventListener('click', (event) => {
    const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]')?.dataset.action : undefined
    const ports = unlockedPorts()
    const index = ports.findIndex((port) => port.id === portId)
    if (action === 'previous' || action === 'next') {
      portId = ports[index + (action === 'next' ? 1 : -1)].id
      justBought = null
      win.refresh()
      win.body.querySelector<HTMLElement>(`[data-action="${action}"]:not(:disabled)`)?.focus()
    } else if (action === 'logbook') shell.openLogbook()
    else if (action === 'buy') confirmUpgrade(ports[index])
  })

  function confirmUpgrade(port: Port) {
    const view = upgradeView(session.profile, content, port.id)
    if (!view.next) return
    const upgrade = port.upgrades[view.bought]
    openConfirm(shell, {
      name: 'confirm-upgrade',
      title: t('shell.harbour.confirmTitle'),
      preview: `<span class="upgrade-preview" data-size="large">${upgradePreview(port, upgrade, landscape.matches ? 'landscape' : 'portrait')}</span>`,
      text: t('shell.harbour.confirmText', { name: localize(upgrade.name, shell.language), price: view.next.price }),
      price: view.next.price,
      confirmLabel: t('shell.harbour.build'),
      onConfirm(confirm) {
        const outcome = shell.commit(session.buyUpgrade(port.id))
        justBought = outcome === 'bought' ? upgrade.id : null
        if (justBought) {
          shell.track('upgrade_bought', { port: port.id, upgrade: justBought })
          shell.cue('upgrade')
        }
        confirm.close()
        win.refresh()
        const focusTarget = win.body.querySelector<HTMLElement>('[data-action="buy"]:not(:disabled)') ?? win.dialog.querySelector<HTMLElement>('.window-close')
        focusTarget?.focus()
      },
      onHome: () => shell.goHome(),
    })
  }
}
