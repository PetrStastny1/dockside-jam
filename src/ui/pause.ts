// Pause menu (BRIEF §10 "Pauza"): Continue, Restart, Settings and Home. The cross continues the attempt.

import type { Shell } from '../app/shell.ts'
import { shellIcon } from './icons.ts'

export interface PauseActions {
  resume(): void
  restart(): void
  home(): void
}

export function openPauseWindow(shell: Shell, actions: PauseActions): void {
  const win = shell.open({
    name: 'pause',
    title: () => shell.t('shell.pause.title'),
    render(body) {
      body.innerHTML = `<div class="window-actions" data-layout="column">
        <button type="button" class="button-primary" data-action="resume">${shellIcon('play')}<span>${shell.t('shell.pause.resume')}</span></button>
        <button type="button" class="button-secondary" data-action="restart">${shellIcon('restart')}<span>${shell.t('shell.pause.restart')}</span></button>
        <button type="button" class="button-secondary" data-action="settings">${shellIcon('settings')}<span>${shell.t('shell.home.settings')}</span></button>
      </div>`
    },
    onClose: () => {
      win.close()
      actions.resume()
    },
    onHome: actions.home,
  })
  win.body.addEventListener('click', (event) => {
    const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]')?.dataset.action : undefined
    if (action === 'resume') {
      win.close()
      actions.resume()
    } else if (action === 'restart') actions.restart()
    else if (action === 'settings') shell.openSettings()
  })
}
