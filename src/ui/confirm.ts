// Confirmation windows (BRIEF §10 "Navigace", "Přístav a nákup"): leaving or restarting a level in play, and buying
// with coins. The cross does what "Stay" does; nothing changes until the confirming button is pressed.

import type { Shell } from '../app/shell.ts'
import { coinSvg } from '../game/render/icons.ts'
import type { ShellWindow } from './windows.ts'

export interface ConfirmOptions {
  name: string
  title: string
  text: string
  /** Preview above the text, as markup. */
  preview?: string
  /** A price shows the wallet under the text and disables the button when the coins do not reach. */
  price?: number
  confirmLabel: string
  onConfirm(window: ShellWindow): void
  /** "Stay" and the cross. Closes the window when omitted. */
  onStay?(window: ShellWindow): void
  /** Show a "Stay" button besides the cross. */
  stayLabel?: string
  /** Home action; the leave confirmation has none because its own button leads home. */
  onHome?(): void
}

export function openConfirm(shell: Shell, options: ConfirmOptions): ShellWindow {
  const { t, session } = shell
  const stay = () => (options.onStay ? options.onStay(win) : win.close())
  const win = shell.open({
    name: options.name,
    title: () => options.title,
    render(body) {
      const coins = session.profile.coins
      const short = options.price !== undefined && coins < options.price
      body.innerHTML = `${options.preview ?? ''}
        <p class="window-text">${options.text}</p>
        ${options.price === undefined ? '' : `<p class="wallet">${coinSvg()}<span>${t('shell.common.wallet', { count: coins })}</span></p>`}
        <div class="window-actions">
          <button type="button" class="button-primary" data-action="confirm"${short ? ' disabled' : ''}>${short ? t('shell.common.notEnough') : options.confirmLabel}</button>
          ${options.stayLabel ? `<button type="button" class="button-secondary" data-action="stay" data-autofocus>${options.stayLabel}</button>` : ''}
        </div>`
      body.querySelector('[data-action="confirm"]')?.addEventListener('click', () => options.onConfirm(win))
      body.querySelector('[data-action="stay"]')?.addEventListener('click', stay)
    },
    onClose: stay,
    onHome: options.onHome,
  })
  return win
}
