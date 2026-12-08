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
import { mapCover } from './mapCover.ts'
import { placeMapLabels } from './mapLabels.ts'
import { LANDSCAPE_PICTURE_QUERY, screenPictureUrl } from './pictures.ts'

const orientationNow = (): Orientation => (matchMedia(LANDSCAPE_PICTURE_QUERY).matches ? 'landscape' : 'portrait')

/**
 * The map picture with the route; `points` draws the ports on it. Shared with the voyage, which shows the map whole
 * in its page; with `cover` the map fills its stage as a cover (`fitMapCover`).
 */
export function routeMapHtml(shell: Shell, orientation: Orientation, points: (port: Port) => string, cover = false): string {
  const { content, session } = shell
  const { width, height } = BACKDROP_SIZE[orientation]
  const url = screenPictureUrl('map', orientation)
  const at = (port: Port) => port.mapPos[orientation]
  const segments = content.ports.slice(1).map(({ port }, index) => {
    const from = at(content.ports[index].port)
    const to = at(port)
    const sailed = isPortUnlocked(session.profile, content, port.id)
    return `<line data-from="${content.ports[index].port.id}" data-to="${port.id}" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" data-sailed="${sailed}" vector-effect="non-scaling-stroke"/>`
  })
  return `<div class="map-stage"${cover ? ' data-cover' : ''}>${cover && url ? `<img class="map-fill" src="${url}" alt="">` : ''}<div class="map-frame" style="aspect-ratio: ${width} / ${height}; --map-ratio: ${width / height}" data-orientation="${orientation}">
    ${url ? `<img class="map-picture" src="${url}" alt="">` : ''}
    <svg class="map-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${segments.join('')}</svg>
    ${content.ports.map(({ port }) => points(port)).join('')}
  </div></div>`
}

/**
 * Lays the map out as a cover of its stage (the whole window; the top bar lies over it) and puts the ports, the route
 * and the names on it. Everything is written in percent of the stage or of the picture, so it holds under the shell zoom.
 */
function fitMapCover(stage: HTMLElement, orientation: Orientation, spots: ReadonlyMap<string, { x: number; y: number }>): void {
  const frame = stage.querySelector<HTMLElement>('.map-frame')
  const bar = stage.closest('.window-frame')?.querySelector('.window-head')
  if (!frame || !bar) return
  const area = stage.getBoundingClientRect()
  if (area.width === 0) return
  const points = [...frame.querySelectorAll<HTMLElement>('.map-point')]
  const cover = mapCover({
    stage: { width: area.width, height: area.height },
    picture: BACKDROP_SIZE[orientation],
    barBottom: bar.getBoundingClientRect().bottom - area.top,
    margin: (points[0]?.getBoundingClientRect().width ?? 44) / 2,
    ports: points.map((point) => ({ id: point.dataset.port ?? '', ...spots.get(point.dataset.port ?? '')! })),
  })
  Object.assign(frame.style, {
    left: `${(cover.frame.left / area.width) * 100}%`,
    top: `${(cover.frame.top / area.height) * 100}%`,
    width: `${(cover.frame.width / area.width) * 100}%`,
    height: `${(cover.frame.height / area.height) * 100}%`,
  })
  const placed = new Map(cover.ports.map((port) => [port.id, port]))
  for (const point of points) {
    const port = placed.get(point.dataset.port ?? '')
    if (!port) continue
    point.style.left = `${port.x}%`
    point.style.top = `${port.y}%`
    point.toggleAttribute('data-moved', port.moved)
  }
  for (const line of frame.querySelectorAll<SVGLineElement>('.map-route line')) {
    const from = placed.get(line.dataset.from ?? '')
    const to = placed.get(line.dataset.to ?? '')
    if (!from || !to) continue
    line.setAttribute('x1', String(from.x))
    line.setAttribute('y1', String(from.y))
    line.setAttribute('x2', String(to.x))
    line.setAttribute('y2', String(to.y))
  }
  const { visible } = cover
  placeMapLabels(frame, {
    left: area.left + visible.left,
    top: area.top + visible.top,
    right: area.left + visible.left + visible.width,
    bottom: area.top + visible.top + visible.height,
  })
}

/** The map page. With `portId` that port's levels open on top of it. */
export function openMapPage(shell: Shell, portId?: string): void {
  const { t, content, session } = shell
  const landscape = matchMedia(LANDSCAPE_PICTURE_QUERY)
  const render = () => win.refresh()
  const stageObserver = new ResizeObserver(([entry]) =>
    fitMapCover(entry.target as HTMLElement, orientationNow(), new Map(content.ports.map(({ port }) => [port.id, port.mapPos[orientationNow()]]))),
  )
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
      }, true)
      stageObserver.disconnect()
      const stage = body.querySelector<HTMLElement>('.map-stage')
      if (stage) stageObserver.observe(stage)
    },
    onClose: () => shell.goHome(),
    onHome: () => shell.goHome(),
    dispose: () => {
      landscape.removeEventListener('change', render)
      stageObserver.disconnect()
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
