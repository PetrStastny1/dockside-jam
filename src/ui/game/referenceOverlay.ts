// Development only (BRIEF v1.4, "Po náčrtu 5", doplnění k náčrtu 6): the reference picture laid half transparent over
// the game screen, as wide as the window and from its top, to lay the screen out against it. Shown with `?reference`
// in the address on the development server; screen.ts imports this module only under `import.meta.env.DEV`, so neither
// it nor the picture reaches a build.
import reference from '../../../docs/game/reference/pristav-uroven.png'

export function showReference(root: HTMLElement): void {
  const picture = document.createElement('img')
  picture.className = 'reference-overlay'
  picture.src = reference
  picture.alt = ''
  Object.assign(picture.style, { position: 'fixed', top: '0', left: '0', zIndex: '1000', width: '100vw', height: 'auto', opacity: '0.5', pointerEvents: 'none' })
  root.append(picture)
}
