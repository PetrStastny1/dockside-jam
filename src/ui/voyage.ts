// Voyage (BRIEF §10 "Přeplavba", §8): after the last level of a port the ferry sails the new, already saved leg of
// the route on the map. "Next port" opens the map with the new port; the cross opens the map at once.

import type { Shell } from '../app/shell.ts'
import { campaignPort } from '../game/meta/progress.ts'
import { localize } from '../i18n/index.ts'
import { shellIcon } from './icons.ts'
import { routeMapHtml } from './map.ts'
import { LANDSCAPE_PICTURE_QUERY } from './pictures.ts'

export function openVoyagePage(shell: Shell, fromPortId: string, toPortId: string): void {
  const from = campaignPort(shell.content, fromPortId).port
  const to = campaignPort(shell.content, toPortId).port
  const orientation = matchMedia(LANDSCAPE_PICTURE_QUERY).matches ? 'landscape' : 'portrait'
  let arrived = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const win = shell.open({
    name: 'voyage',
    kind: 'page',
    title: () => shell.t('shell.voyage.title'),
    render(body) {
      const { t, language } = shell
      const start = from.mapPos[orientation]
      const end = to.mapPos[orientation]
      const at = arrived ? end : start
      body.innerHTML = `${routeMapHtml(shell, orientation, (port) =>
        port.id === from.id || port.id === to.id
          ? `<span class="map-point" data-port="${port.id}" data-static style="left: ${port.mapPos[orientation].x}%; top: ${port.mapPos[orientation].y}%"></span>`
          : '',
      )}
        <p class="window-text voyage-text">${t('shell.voyage.text', { from: localize(from.name, language), to: localize(to.name, language) })}</p>
        <div class="window-actions"><button type="button" class="button-primary" data-action="next"${arrived ? ' data-autofocus' : ' disabled'}>${shellIcon('map')}<span>${t('shell.voyage.next')}</span></button></div>`
      const ship = document.createElement('span')
      ship.className = 'voyage-ship'
      ship.dataset.arrived = String(arrived)
      ship.innerHTML = shellIcon('ship')
      Object.assign(ship.style, { left: `${at.x}%`, top: `${at.y}%` })
      body.querySelector('.map-frame')?.append(ship)
      body.querySelector('[data-action="next"]')?.addEventListener('click', () => shell.openMap(to.id))
    },
    onClose: () => shell.openMap(to.id),
    onHome: () => shell.goHome(),
    dispose: () => clearTimeout(timer),
  })

  shell.cue('portChange')
  const ship = win.body.querySelector<HTMLElement>('.voyage-ship')
  const trip = Number.parseFloat(getComputedStyle(win.dialog).getPropertyValue('--motion-map-trip')) || 0
  // The start position is laid out first, so the change to the end position runs as a transition.
  ship?.getBoundingClientRect()
  ship?.style.setProperty('left', `${to.mapPos[orientation].x}%`)
  ship?.style.setProperty('top', `${to.mapPos[orientation].y}%`)
  timer = setTimeout(() => {
    arrived = true
    win.refresh()
    win.body.querySelector<HTMLElement>('[data-action="next"]')?.focus()
  }, trip)
}
