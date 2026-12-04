# Stav stavby – Dockside Jam v1

Integrační větev: `release/dockside-jam-v1`. Plán: `docs/plan/PLAN.md` (24 přístavů, 480 úrovní). PR do `main`: viz níže.

| WP | Stav | Poznámka |
|---|---|---|
| WP01 foundation | hotovo, mergnuto | |
| WP02 logic | hotovo, mergnuto | |
| WP03 meta | hotovo, mergnuto | |
| WP09 content-24 | hotovo, mergnuto | 24 přístavů, WebP kulisy, `mapPos` |
| WP05 game-screen | hotovo, mergnuto | vizuální majory opraveny |
| WP07 platform-audio | hotovo, mergnuto | |
| WP06 shell | kontrola hotová (1 major opraven, re-review bez blocker/major) | vývojář slučuje release (konflikt `src/main.ts`), pak merge; `.worktrees/wp06-shell`, 43406 |
| WP04 levels | 477/480 | 405 ručně navržená (arbitr d2), pak 406–407, `requireAllLevels`, verify 480; přinese CI krok `levels:verify` a `cooldown` dependabotu (semgrep); `.worktrees/wp04-levels`, 43404 |
| WP08 integration | čeká na WP06 | |
| Kontrola celku | čeká na WP08 | handoff, reviewer opus, QA, Codex |

## GitHub
- Repozitář `PetrStastny1/dockside-jam`, `main` pushnul Petr (výchozí větev, Pages z `main` i `release/**`).
- CI na releasu červené kvůli semgrep (dependabot bez `cooldown`), opraví merge WP04.

## Otevřené body (minor z kontrol)
- WP01: paleta úrovně v `loadLevel` jen s `tier` (hlídá `levels:verify`).
- WP02: prázdná mřížka + plná fronta = „Už žádný výjezd“ bez testu; dvě funkce `legalExits`.
- WP03: novější/nečitelný profil se přepíše bez zálohy; test výběru úkolů je kruhový; `giftsUsed` se nečte; `applyOffer` nekontroluje `visible`; xorshift32 dvakrát.
- WP04: validace vstupů CLI; Hamburk a Marseille s ústupkem 4.
- WP05: 320 × 568 se posouvá; pevné px v rozložení; pád workeru zamkne obrazovku; po tahu se nezvýrazní rampa.
- WP07: obaly SDK bez testů; načtení hudby bez opakování; překryv reklamy s inline styly.
- WP06: dvojí `close()`; `inert` bez `finally`; jazyk se nepřepne v rozehrané úrovni; `'unaffordable'`; `priorityReminded` po návštěvě; řetěz truhel na úvodu; `load-error` cesta bez e2e. Vizuálně: úvod na 568 × 320 a 320 přetéká a ořízne hlavní tlačítko; malý panel na desktopu; osy záhlaví (deník, mapa, Přístav); body mapy ~20 px; postup razítek; vysoký náhled Přístavu; řádek „+0“ mincí; vylepšení Přístavu kreslené u horizontu.
- API.md: odstavec WP05 o dočasné routě je zastaralý.
