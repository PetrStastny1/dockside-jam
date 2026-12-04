// Text and marks of the ferry cards and the Schedule (BRIEF §3 "Levé a pravé molo", §10 "Rozpis"): colour patch with
// symbol, capacity, pair code and, with tide, both capacities with the valid one highlighted.

import type { ColorId } from '../../content/types.ts'
import { iconSvg } from '../../game/render/icons.ts'
import { patchHtml } from '../../game/render/symbols.ts'
import type { FerryRules } from '../../game/logic/types.ts'
import type { Translate } from '../../i18n/index.ts'

export const colorName = (t: Translate, color: ColorId): string => t(`content.colors.${color}`)

const hasTide = (ferry: FerryRules): boolean => ferry.lowCapacity !== ferry.capacity

const pairHtml = (t: Translate, ferry: FerryRules): string =>
  ferry.pair === null
    ? ''
    : `<span class="pair" data-mechanic="pairs" role="img" aria-label="${t('game.berth.pair', { code: ferry.pair })}">${ferry.pair}</span>`

/** Both tide capacities; `valid` is the capacity fixed at arrival, `null` for a ferry still at sea. */
function tideHtml(t: Translate, ferry: FerryRules, valid: number | null): string {
  if (!hasTide(ferry)) return ''
  const mark = (capacity: number) => `<b${capacity === valid ? ' data-valid' : ''}>${capacity}</b>`
  const label = t('game.berth.tideCapacity', { high: ferry.capacity, low: ferry.lowCapacity })
  return `<span class="tide-caps" data-mechanic="tide" role="img" aria-label="${label}">${iconSvg('tide')}${mark(ferry.capacity)}<i>/</i>${mark(ferry.lowCapacity)}</span>`
}

/** Card of the ferry at the berth: occupancy, colour, pair and tide. */
export function ferryInfoHtml(t: Translate, ferry: FerryRules | null, capacity: number, used: number): string {
  if (ferry === null) return `<span class="ferry-none">${t('game.berth.none')}</span>`
  const label = t('game.berth.ferry', { color: colorName(t, ferry.color), used, capacity })
  return `<span class="ferry-main" role="img" aria-label="${label}">${patchHtml(ferry.color)}<span class="occupancy" aria-hidden="true">${used}/${capacity}</span></span>${pairHtml(t, ferry)}${tideHtml(t, ferry, capacity)}`
}

/** Card of the next ferry of the berth. With tide the two capacities replace the single one. */
export function nextCardHtml(t: Translate, ferry: FerryRules | null): string {
  const title = `<span class="next-title">${t('game.berth.next')}</span>`
  if (ferry === null) return `${title}<span class="ferry-none">${t('game.berth.none')}</span>`
  const capacity = t('game.berth.places', { count: ferry.capacity })
  const label = t('game.berth.nextFerry', { color: colorName(t, ferry.color), capacity })
  const single = hasTide(ferry) ? '' : `<span class="occupancy" aria-hidden="true">${ferry.capacity}</span>`
  return `${title}<span class="ferry-main" role="img" aria-label="${label}">${patchHtml(ferry.color)}${single}</span>${pairHtml(t, ferry)}${tideHtml(t, ferry, null)}`
}

/** The rest of one schedule from the active ferry, for the Schedule window. */
export function scheduleListHtml(t: Translate, ferries: readonly FerryRules[], activeCapacity: number | null): string {
  if (ferries.length === 0) return `<p class="ferry-none">${t('game.berth.none')}</p>`
  const items = ferries.map((ferry, index) => {
    const active = index === 0 && activeCapacity !== null
    const capacity = active ? activeCapacity : ferry.capacity
    return `<li${active ? ' data-active' : ''}>${patchHtml(ferry.color)}<span class="schedule-color">${colorName(t, ferry.color)}</span><span class="schedule-capacity">${t('game.berth.places', { count: capacity })}</span>${pairHtml(t, ferry)}${tideHtml(t, ferry, active ? activeCapacity : null)}${active ? `<span class="schedule-now">${t('game.schedule.now')}</span>` : ''}</li>`
  })
  return `<ol>${items.join('')}</ol>`
}
