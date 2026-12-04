// The streak gauge (BRIEF §7 "Série výher"): one anchor per streak step that adds a gift, full up to the streak.

import type { Shell } from '../app/shell.ts'
import { shellIcon } from './icons.ts'

export function streakHtml(shell: Shell, streak: number): string {
  const steps = Math.max(...shell.content.economy.streakGifts.map(({ minStreak }) => minStreak))
  const anchors = Array.from({ length: steps }, (_, index) => `<span class="anchor" data-full="${index < streak}">${shellIcon('anchor')}</span>`)
  return `<p class="streak" role="img" aria-label="${shell.t('shell.common.streak', { count: streak })}">${anchors.join('')}</p>`
}
