// Settings (BRIEF §10 "Nastavení"): Čeština / English, sound, music and vibration as separate switches. A change
// applies at once and is saved in the profile. Opened from the pause menu, the cross returns to the pause menu.

import type { Shell } from '../app/shell.ts'
import type { Language } from '../content/types.ts'
import type { Settings } from '../game/meta/types.ts'
import { shellIcon, type ShellIconName } from './icons.ts'

const LANGUAGES: { id: Language; name: string }[] = [
  // Each language is named in itself, so a player can find their own whatever the current language is.
  { id: 'cs', name: 'Čeština' },
  { id: 'en', name: 'English' },
]
const SWITCHES: { id: Exclude<keyof Settings, 'language'>; icon: ShellIconName }[] = [
  { id: 'sound', icon: 'sound' },
  { id: 'music', icon: 'music' },
  { id: 'vibration', icon: 'vibration' },
]

export function openSettingsWindow(shell: Shell): void {
  const win = shell.open({
    name: 'settings',
    title: () => shell.t('shell.settings.title'),
    render(body) {
      const { t, language, session } = shell
      const settings = session.profile.settings
      body.innerHTML = `<fieldset class="settings-group">
          <legend class="section-title">${shellIcon('language')}${t('shell.settings.language')}</legend>
          <div class="segmented">${LANGUAGES.map(
            ({ id, name }) => `<button type="button" class="segment" lang="${id}" aria-pressed="${id === language}" data-language="${id}">${name}</button>`,
          ).join('')}</div>
        </fieldset>
        <ul class="settings-list">${SWITCHES.map(
          ({ id, icon }) => `<li class="setting">${shellIcon(icon)}<span id="setting-${id}">${t(`shell.settings.${id}`)}</span>
            <button type="button" class="switch" role="switch" aria-checked="${settings[id]}" aria-labelledby="setting-${id}" data-setting="${id}"><span class="switch-knob"></span></button></li>`,
        ).join('')}</ul>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
  })
  win.body.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-language], [data-setting]') : null
    if (!target) return
    const { language, setting } = target.dataset
    if (language === 'cs' || language === 'en') {
      shell.setLanguage(language)
    } else if (setting === 'sound' || setting === 'music' || setting === 'vibration') {
      shell.commit(shell.session.updateSettings({ [setting]: !shell.session.profile.settings[setting] }))
      shell.settingsChanged()
      win.refresh()
    }
    win.body.querySelector<HTMLElement>(language ? `[data-language="${language}"]` : `[data-setting="${setting}"]`)?.focus()
  })
}
