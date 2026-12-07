// Windows of the shell (BRIEF §10 "Navigace"). Every window and page is a modal dialog with a visible cross and a Home
// action. The cross and Esc do the same; focus goes back to the element that opened the window. A page fills the
// screen (map, harbour, ship log, voyage), a window is a panel over it.

import { shellIcon } from './icons.ts'
import { installShellScale } from './shellScale.ts'

export interface WindowLabels {
  close: string
  home: string
}

export interface WindowOptions {
  /** `data-window` of the dialog, for styles and tests. */
  name: string
  kind?: 'window' | 'page'
  title(): string
  /** Fills the body; called again by `refresh()` (language or wallet changed). */
  render(body: HTMLElement): void
  /** The cross and Esc. */
  onClose(): void
  /** "Home". Omitted only where the window's own buttons already lead home (the leave confirmation). */
  onHome?(): void
  /** Runs once when the window is removed, however that happens. */
  dispose?(): void
}

export interface ShellWindow {
  readonly name: string
  readonly dialog: HTMLDialogElement
  readonly body: HTMLElement
  refresh(): void
  /** Removes the window and gives focus back to the element that opened it. */
  close(): void
}

export function openWindow(host: HTMLElement, labels: () => WindowLabels, options: WindowOptions): ShellWindow {
  installShellScale()
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const dialog = document.createElement('dialog')
  dialog.className = 'window'
  dialog.dataset.window = options.name
  dialog.dataset.kind = options.kind ?? 'window'
  const titleId = `window-title-${options.name}-${host.childElementCount}`
  dialog.setAttribute('aria-labelledby', titleId)
  dialog.innerHTML = `
    <div class="window-frame">
      <header class="window-head">
        <h2 class="window-title" id="${titleId}"></h2>
        ${options.onHome ? `<button type="button" class="icon-action window-home">${shellIcon('home')}</button>` : ''}
        <button type="button" class="icon-action window-close">${shellIcon('close')}</button>
      </header>
      <div class="window-body"></div>
    </div>`
  const part = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector) as T
  const body = part('.window-body')
  const title = part('.window-title')
  const closeButton = part<HTMLButtonElement>('.window-close')
  const homeButton = dialog.querySelector<HTMLButtonElement>('.window-home')

  closeButton.addEventListener('click', () => options.onClose())
  homeButton?.addEventListener('click', () => options.onHome?.())
  // Esc is handled here, so it never reaches the game screen (which would open the pause menu) or a window below.
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    options.onClose()
  })
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    options.onClose()
  })

  function refresh() {
    const { close, home } = labels()
    title.textContent = options.title()
    closeButton.setAttribute('aria-label', close)
    homeButton?.setAttribute('aria-label', home)
    options.render(body)
  }

  host.append(dialog)
  refresh()
  dialog.showModal()
  // The first action of the body gets focus; the cross only when the body has none.
  const first = body.querySelector<HTMLElement>('[data-autofocus], button:not(:disabled), [href], input')
  const focusTarget = first ?? closeButton
  // preventScroll: a tall body (result window) must open at its top, not scrolled down to its first button.
  focusTarget.focus({ preventScroll: true })

  return {
    name: options.name,
    dialog,
    body,
    refresh,
    close() {
      options.dispose?.()
      dialog.close()
      dialog.remove()
      if (opener?.isConnected) opener.focus()
    },
  }
}
