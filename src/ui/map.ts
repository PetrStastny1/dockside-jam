// Route map and level choice (BRIEF §10 "Úrovně a mapa"): the whole map picture at once with the ports of
// campaign.json on their `mapPos`, the route sailed solid and the rest dotted, the current port pulsing. A port opens
// its levels with stars, locks and the next level marked; a level starts the game.

import type { Shell } from '../app/shell.ts'
import { levelKey } from '../content/load.ts'
import type { Port } from '../content/types.ts'
// The map pictures have the size of the port backdrops (docs/art/PROMPTY.md).
import { BACKDROP_SIZE, type Orientation } from '../game/render/backdrop.ts'
import { highestUnlockedPort, isLevelUnlocked, isPortUnlocked, portStars, portWins, MAX_STARS } from '../game/meta/progress.ts'
import { localize } from '../i18n/index.ts'
import { shellIcon } from './icons.ts'
import { placeMapLabels } from './mapLabels.ts'
import { LANDSCAPE_PICTURE_QUERY, screenPictureUrl } from './pictures.ts'

const orientationNow = (): Orientation => (matchMedia(LANDSCAPE_PICTURE_QUERY).matches ? 'landscape' : 'portrait')

/** The map picture with the route; `points` draws the ports on it. Shared with the voyage. */
export function routeMapHtml(shell: Shell, orientation: Orientation, points: (port: Port) => string): string {
  const { content, session } = shell
  const { width, height } = BACKDROP_SIZE[orientation]
  const url = screenPictureUrl('map', orientation)
  const at = (port: Port) => port.mapPos[orientation]
  const segments = content.ports.slice(1).map(({ port }, index) => {
    const from = at(content.ports[index].port)
    const to = at(port)
    const sailed = isPortUnlocked(session.profile, content, port.id)
    return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" data-sailed="${sailed}" vector-effect="non-scaling-stroke"/>`
  })
  return `<div class="map-stage"><div class="map-frame" style="aspect-ratio: ${width} / ${height}; --map-ratio: ${width / height}" data-orientation="${orientation}">
    ${url ? `<img class="map-picture" src="${url}" alt="">` : ''}
    <svg class="map-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${segments.join('')}</svg>
    ${content.ports.map(({ port }) => points(port)).join('')}
  </div></div>`
}

/** The map page. With `portId` that port's levels open on top of it. */
export function openMapPage(shell: Shell, portId?: string): void {
  const { t, content, session } = shell
  const landscape = matchMedia(LANDSCAPE_PICTURE_QUERY)
  const render = () => win.refresh()
  const labelObserver = new ResizeObserver(([entry]) => placeMapLabels(entry.target as HTMLElement))
  const win = shell.open({
    name: 'map',
    kind: 'page',
    title: () => t('shell.map.title'),
    render(body) {
      const current = highestUnlockedPort(session.profile, content).port.id
      body.innerHTML = routeMapHtml(shell, orientationNow(), (port) => {
        const unlocked = isPortUnlocked(session.profile, content, port.id)
        const { x, y } = port.mapPos[orientationNow()]
        const name = localize(port.name, shell.language)
        const label = unlocked
          ? t('shell.map.port', { name, wins: portWins(session.profile, content, port.id), total: content.levelsPerPort })
          : t('shell.map.portLocked', { name })
        return `<button type="button" class="map-point" data-port="${port.id}" style="left: ${x}%; top: ${y}%" aria-label="${label}"${unlocked ? '' : ' disabled'}${port.id === current ? ' data-current' : ''}>${unlocked ? '' : shellIcon('lock')}</button><span class="map-label" data-port-label="${port.id}" aria-hidden="true">${name}</span>`
      })
      labelObserver.disconnect()
      const frame = body.querySelector<HTMLElement>('.map-frame')
      if (frame) labelObserver.observe(frame)
    },
    onClose: () => shell.goHome(),
    onHome: () => shell.goHome(),
    dispose: () => {
      landscape.removeEventListener('change', render)
      labelObserver.disconnect()
    },
  })
  landscape.addEventListener('change', render)
  win.body.addEventListener('click', (event) => {
    const point = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.map-point') : null
    if (point?.dataset.port) openLevelList(shell, point.dataset.port)
  })
  if (portId) openLevelList(shell, portId)
}

/** The levels of one port: stars of won levels, a lock on locked ones, the next one to play marked. */
export function openLevelList(shell: Shell, portId: string): void {
  const { t, content, session } = shell
  const port = content.ports.find((entry) => entry.port.id === portId)?.port
  if (!port) throw new RangeError(`Unknown port ${portId}`)
  const win = shell.open({
    name: 'levels',
    title: () => localize(port.name, shell.language),
    render(body) {
      const profile = session.profile
      let nextMarked = false
      const buttons = []
      for (let n = 1; n <= content.levelsPerPort; n++) {
        const stars: number = profile.levels[levelKey(port.id, n)]?.stars ?? 0
        const unlocked = isLevelUnlocked(profile, content, port.id, n)
        const next = unlocked && stars === 0 && !nextMarked
        if (next) nextMarked = true
        const label = !unlocked
          ? t('shell.map.levelLocked', { number: n })
          : next
            ? t('shell.map.levelNext', { number: n })
            : t('shell.map.level', { number: n, count: stars })
        const starIcons = Array.from({ length: MAX_STARS }, (_, index) => `<span class="level-star" data-full="${index < stars}">${shellIcon('star')}</span>`)
        buttons.push(`<li><button type="button" class="level-button" data-level="${n}" aria-label="${label}"${unlocked ? '' : ' disabled'}${next ? ' data-next data-autofocus' : ''}>
          <b>${n}</b>${unlocked ? `<span class="level-stars">${starIcons.join('')}</span>` : shellIcon('lock')}
        </button></li>`)
      }
      body.innerHTML = `<p class="window-text">${t('shell.map.portSummary', {
        country: localize(port.country, shell.language),
        wins: portWins(profile, content, port.id),
        total: content.levelsPerPort,
        stars: portStars(profile, content, port.id),
        starsTotal: content.levelsPerPort * MAX_STARS,
      })}</p><ol class="level-grid">${buttons.join('')}</ol>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
  })
  win.body.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.level-button') : null
    if (button?.dataset.level) shell.play(port.id, Number(button.dataset.level))
  })
}
