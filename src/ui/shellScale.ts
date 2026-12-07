// Fixed scale with precedence (BRIEF "Jeden sloupec a pevné měřítko s předností"): on large windows the title screen
// and the windows of the shell grow with the window instead of staying phone-sized. `--shell-scale` is read by the
// `zoom` of the shell styles (shell.css); on phones it stays 1.

/** The window size (CSS px) at which the shell is at its design size; below it nothing shrinks. */
const REFERENCE = { width: 900, height: 600 }
const MAX_SCALE = 2.5

export function shellScaleFor(width: number, height: number): number {
  const scale = Math.min(width / REFERENCE.width, height / REFERENCE.height)
  return Math.round(Math.min(MAX_SCALE, Math.max(1, scale)) * 100) / 100
}

let installed = false

/** Keeps `--shell-scale` on the root element in step with the window; calling it again does nothing. */
export function installShellScale(): void {
  if (installed) return
  installed = true
  const apply = () => document.documentElement.style.setProperty('--shell-scale', String(shellScaleFor(innerWidth, innerHeight)))
  apply()
  addEventListener('resize', apply)
}

/** The scale in force now, for code that positions shell elements in screen pixels. */
export function currentShellScale(): number {
  return shellScaleFor(innerWidth, innerHeight)
}
