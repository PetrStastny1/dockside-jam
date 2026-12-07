// "Rotate your phone" over the whole game (BRIEF, "Výzva k otočení a rozložení nábřeží s předností", 7 Dec 2026): a
// touch device held in landscape with a window lower than 500 px gets this prompt instead of the game. A desktop with a
// mouse never does, however low its window. The prompt is a modal dialog, so it covers open windows too and takes every
// tap; the caller pauses the level while it shows.

import { iconSvg } from '../../game/render/icons.ts'
import type { Translate } from '../../i18n/index.ts'

export const ROTATE_QUERY = '(pointer: coarse) and (orientation: landscape) and (max-height: 499.98px)'

export interface RotatePrompt {
  readonly shown: boolean
  destroy(): void
}

/** Shows the prompt while `ROTATE_QUERY` matches and calls `changed` each time it shows or hides. */
export function mountRotatePrompt(container: HTMLElement, t: Translate, changed: () => void): RotatePrompt {
  const query = matchMedia(ROTATE_QUERY)
  const dialog = document.createElement('dialog')
  dialog.className = 'rotate-prompt'
  dialog.setAttribute('aria-labelledby', 'rotate-prompt-text')
  dialog.innerHTML = `${iconSvg('rotate')}<p id="rotate-prompt-text">${t('game.rotate.prompt')}</p>`
  // Only turning the device closes it.
  dialog.addEventListener('cancel', (event) => event.preventDefault())
  container.append(dialog)

  function apply() {
    if (query.matches === dialog.open) return
    if (query.matches) dialog.showModal()
    else dialog.close()
    changed()
  }
  query.addEventListener('change', apply)
  if (query.matches) dialog.showModal()

  return {
    get shown() {
      return dialog.open
    },
    destroy() {
      query.removeEventListener('change', apply)
      dialog.remove()
    },
  }
}
