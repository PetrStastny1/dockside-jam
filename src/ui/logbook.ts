// Ship log (BRIEF §7 "Sbírky", §10 "Lodní deník"): stamps of every port in route order, the fleet of ferry skins with
// their gold variants, and the vehicle types. Its cross returns to the screen it was opened from.

import type { Shell } from '../app/shell.ts'
import type { ColorId, FerrySkin, VehicleTypeId } from '../content/types.ts'
import { coinSvg } from '../game/render/icons.ts'
import { fleetView, type PortSkinView } from '../game/meta/collections.ts'
import { isPortUnlocked, MAX_STARS, portStars, portWins } from '../game/meta/progress.ts'
import { localize } from '../i18n/index.ts'
import { openConfirm } from './confirm.ts'
import { shellIcon } from './icons.ts'
import { ferryPreviewHtml, lookOf, vehiclePreviewHtml } from './looks.ts'
import { stampSvg } from './stamps.ts'

type Tab = 'stamps' | 'fleet' | 'vehicles'
const TABS: readonly Tab[] = ['stamps', 'fleet', 'vehicles']
/** Colours the vehicle previews are painted in, one per type. */
const PREVIEW_COLORS: readonly ColorId[] = ['B', 'R', 'G', 'O', 'V']

export function openLogbookPage(shell: Shell): void {
  const { t, content, session } = shell
  let tab: Tab = 'stamps'

  function stampsHtml(): string {
    const profile = session.profile
    const stamps = profile.stamps.length
    const next = content.economy.vehicles.filter((vehicle) => vehicle.stamps > stamps).sort((a, b) => a.stamps - b.stamps)[0]
    const pages = content.ports.map(({ port }) => {
      const open = isPortUnlocked(profile, content, port.id)
      const earned = profile.stamps.includes(port.id)
      const gold = profile.goldStamps.includes(port.id)
      return `<li class="log-page" data-open="${open}">
        <span class="log-stamps">${stampSvg(port.stamp, earned ? 'port' : 'none')}${stampSvg(port.stamp, gold ? 'gold' : 'none')}</span>
        <span class="log-port">${localize(port.name, shell.language)}</span>
        <span class="log-detail">${t('shell.logbook.wins', { wins: portWins(profile, content, port.id), total: content.levelsPerPort })}</span>
        <span class="log-detail">${shellIcon('star')}${t('shell.logbook.stars', { stars: portStars(profile, content, port.id), total: content.levelsPerPort * MAX_STARS })}</span>
        <span class="visually-hidden">${t(earned ? 'shell.logbook.stampEarned' : 'shell.logbook.stampMissing')}${gold ? `, ${t('shell.logbook.goldStamp')}` : ''}</span>
      </li>`
    })
    return `<p class="log-summary">${t('shell.logbook.stampCount', { count: stamps, total: content.ports.length })} · ${
      next
        ? t('shell.logbook.nextVehicle', { count: next.stamps - stamps, vehicle: t(`content.vehicles.${next.id}`) })
        : t('shell.logbook.allVehicles')
    }</p><ol class="log-pages">${pages.join('')}</ol>`
  }

  function skinCard(id: string, name: string, preview: string, state: string, gold: boolean): string {
    const equipped = session.profile.equippedSkin
    const isEquipped = equipped.skin === id && equipped.gold === gold
    return `<li class="skin" data-skin="${id}" data-gold="${gold}">
      <span class="skin-preview">${preview}</span>
      <span class="skin-name">${name}</span>
      ${state || (isEquipped
        ? `<span class="skin-state">${shellIcon('check')}${t('shell.logbook.equipped')}</span>`
        : `<button type="button" class="button-secondary" data-action="equip">${t('shell.logbook.equip')}</button>`)}
    </li>`
  }

  function portSkinCards(view: PortSkinView): string {
    const skin: FerrySkin = view.port.ferrySkin
    const name = localize(skin.name, shell.language)
    const base = view.owned
      ? ''
      : `<span class="skin-state">${shellIcon('star')}${t('shell.logbook.starsNeeded', { stars: Math.min(view.stars, view.starsNeeded), needed: view.starsNeeded })}</span>
         ${view.buyable ? `<button type="button" class="button-primary" data-action="buy">${coinSvg()}${view.price}</button>` : `<span class="skin-state">${t('shell.logbook.winFirst', { port: localize(view.port.name, shell.language) })}</span>`}`
    const gold = view.gold.owned
      ? ''
      : view.gold.buyable
        ? `<button type="button" class="button-primary" data-action="buy">${coinSvg()}${view.gold.price}</button>`
        : `<span class="skin-state">${shellIcon('lock')}${t('shell.logbook.goldNeeds')}</span>`
    return (
      skinCard(skin.id, name, ferryPreviewHtml(lookOf(skin, false)), base, false) +
      skinCard(skin.id, t('shell.logbook.goldName', { name }), ferryPreviewHtml(lookOf(skin, true)), gold, true)
    )
  }

  function fleetHtml(): string {
    const view = fleetView(session.profile, content)
    const fleet = view.fleet.map(({ skin, owned }) =>
      skinCard(skin.id, localize(skin.name, shell.language), ferryPreviewHtml(lookOf(skin, false)), owned ? '' : `<span class="skin-state">${shellIcon('gift')}${t('shell.logbook.fromLogin')}</span>`, false),
    )
    return `<ul class="skin-list">${fleet.join('')}${view.ports.map(portSkinCards).join('')}</ul>`
  }

  function vehiclesHtml(): string {
    const items = content.economy.vehicles.map((vehicle, index) => {
      const state = session.profile.vehicles.find(({ id }) => id === vehicle.id)
      const name = t(`content.vehicles.${vehicle.id}`)
      const control = !state
        ? `<span class="skin-state">${shellIcon('lock')}${t('shell.logbook.vehicleAfter', { count: vehicle.stamps })}</span>`
        : vehicle.stamps === 0
          ? `<span class="skin-state">${t('shell.logbook.vehicleDefault')}</span>`
          : `<button type="button" class="switch" role="switch" aria-checked="${state.enabled}" data-action="toggle" data-vehicle="${vehicle.id}" aria-label="${name}"><span class="switch-knob"></span></button>`
      return `<li class="vehicle" data-unlocked="${!!state}">
        <span class="vehicle-preview" style="--body: var(--car-${PREVIEW_COLORS[index % PREVIEW_COLORS.length].toLowerCase()})">${vehiclePreviewHtml(vehicle.id, PREVIEW_COLORS[index % PREVIEW_COLORS.length])}</span>
        <span class="skin-name">${name}</span>${control}
      </li>`
    })
    return `<ul class="vehicle-list">${items.join('')}</ul>`
  }

  const win = shell.open({
    name: 'logbook',
    kind: 'page',
    title: () => t('shell.logbook.title'),
    render(body) {
      const tabs = TABS.map(
        (id) => `<button type="button" role="tab" class="tab" id="log-tab-${id}" aria-controls="log-panel" aria-selected="${id === tab}" tabindex="${id === tab ? 0 : -1}" data-tab="${id}">${t(`shell.logbook.tabs.${id}`)}</button>`,
      )
      const panel = tab === 'stamps' ? stampsHtml() : tab === 'fleet' ? fleetHtml() : vehiclesHtml()
      body.innerHTML = `<div class="tabs" role="tablist">${tabs.join('')}</div>
        <div class="tab-panel" id="log-panel" role="tabpanel" tabindex="0" aria-labelledby="log-tab-${tab}" data-tab="${tab}">${panel}</div>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
  })

  function showTab(next: Tab) {
    tab = next
    win.refresh()
    win.body.querySelector<HTMLElement>(`[data-tab="${next}"][role="tab"]`)?.focus()
  }

  win.body.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLElement) || event.target.getAttribute('role') !== 'tab') return
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    showTab(TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length])
  })

  win.body.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tab], [data-action]') : null
    if (!target) return
    if (target.dataset.tab && target.getAttribute('role') === 'tab') return showTab(target.dataset.tab as Tab)
    const card = target.closest<HTMLElement>('.skin')
    if (target.dataset.action === 'toggle') {
      const id = target.dataset.vehicle as VehicleTypeId
      const enabled = target.getAttribute('aria-checked') !== 'true'
      shell.commit(session.setVehicleEnabled(id, enabled))
      win.refresh()
      win.body.querySelector<HTMLElement>(`[data-vehicle="${id}"]`)?.focus()
    } else if (target.dataset.action === 'equip' && card?.dataset.skin) {
      shell.commit(session.equipSkin(card.dataset.skin, card.dataset.gold === 'true'))
      shell.track('skin_equipped', { skin: card.dataset.skin, gold: card.dataset.gold === 'true' })
      win.refresh()
      win.body.querySelector<HTMLElement>('.tab-panel')?.focus()
    } else if (target.dataset.action === 'buy' && card?.dataset.skin) {
      confirmSkin(card.dataset.skin, card.dataset.gold === 'true')
    }
  })

  function confirmSkin(skinId: string, gold: boolean) {
    const view = fleetView(session.profile, content).ports.find(({ port }) => port.ferrySkin.id === skinId)
    if (!view) return
    const name = localize(view.port.ferrySkin.name, shell.language)
    const price = gold ? view.gold.price : view.price
    openConfirm(shell, {
      name: 'confirm-skin',
      title: t('shell.logbook.confirmTitle'),
      preview: `<span class="skin-preview" data-size="large">${ferryPreviewHtml(lookOf(view.port.ferrySkin, gold))}</span>`,
      text: t('shell.logbook.confirmText', { name: gold ? t('shell.logbook.goldName', { name }) : name, price }),
      price,
      confirmLabel: t('shell.logbook.buy'),
      onConfirm(confirm) {
        if (shell.commit(gold ? session.buyGoldSkin(view.port.id) : session.buyPortSkin(view.port.id)) === 'bought') {
          shell.track('skin_unlocked', { skin: skinId, gold })
          shell.cue('unlock')
        }
        confirm.close()
        win.refresh()
        win.body.querySelector<HTMLElement>('.tab-panel')?.focus()
      },
      onHome: () => shell.goHome(),
    })
  }
}
