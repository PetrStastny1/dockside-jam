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
| WP06 shell | hotovo, mergnuto | 1 major opraven, re-review bez blocker/major |
| WP08 integration | hotovo, mergnuto | blocker (Esc během reklamy) a major (Rozpis) opraveny |
| WP04 levels | hotovo, mergnuto | 480/480 certifikováno, 405 ruční |
| WP10 game-look | hotovo, mergnuto | 2 kola oprav, re-review bez blocker/major |
| WP11 shell-flow | hotovo, mergnuto | major Domů z truhly opraven, re-review bez blocker/major |
| Kontrola celku | opravy | release-robust (video Zamíchat, úložiště, okna při reklamě, limit reklamy, dvě karty) mergnut po review bez blocker/major; release-visual (ztlumení, tip pod oknem, víčko truhly, okraje kulisy, titulek) + oprava CI (popisky pomůcek na Linuxu 320 × 568, 640 × 360) běží v `.worktrees/release-visual`; Pages z 71324ea doběhly |

## GitHub
- Repozitář `PetrStastny1/dockside-jam`, `main` pushnul Petr (výchozí větev, Pages z `main` i `release/**`).
- PR #2 (draft) `release/dockside-jam-v1` → `main`.

## Otevřené body (minor z kontrol)
- WP01: paleta úrovně v `loadLevel` jen s `tier` (hlídá `levels:verify`).
- WP02: prázdná mřížka + plná fronta = „Už žádný výjezd“ bez testu; dvě funkce `legalExits`.
- WP03: novější/nečitelný profil se přepíše bez zálohy; test výběru úkolů je kruhový; `giftsUsed` se nečte; `applyOffer` nekontroluje `visible`; xorshift32 dvakrát.
- WP04: validace vstupů CLI; Hamburk a Marseille s ústupkem 4.
- WP05: 320 × 568 se posouvá; pevné px v rozložení; pád workeru zamkne obrazovku; po tahu se nezvýrazní rampa.
- WP07: obaly SDK bez testů; načtení hudby bez opakování; překryv reklamy s inline styly.
- WP06: dvojí `close()`; `inert` bez `finally`; jazyk se nepřepne v rozehrané úrovni; `'unaffordable'`; `priorityReminded` po návštěvě; řetěz truhel na úvodu; `load-error` cesta bez e2e. Vizuálně: úvod na 568 × 320 a 320 přetéká a ořízne hlavní tlačítko; malý panel na desktopu; osy záhlaví (deník, mapa, Přístav); body mapy ~20 px; postup razítek; vysoký náhled Přístavu; řádek „+0“ mincí; vylepšení Přístavu kreslené u horizontu.
- API.md: odstavec WP05 o dočasné routě je zastaralý.
- WP04: křížové kontroly verify (otisky, vlna) bez testu; zastaralé odrážky v první sekci WP04 v LOG; `levels:solution` bez validace vstupu.
- WP11: varování o neuloženém postupu se při navigaci z fronty oken (Domů z truhly) zahodí, ukáže se při dalším selhání uložení; `screen.pause()` pod oknem výsledku může zastavit animaci mincí (ověřit po WP10).
- WP10: větev sprite FERRY + překryv vzhledu bez testu v prohlížeči (arch FERRY chybí); odsazení tipu pod značky přednosti magickými čísly v `game.css`; na 568 × 320 malé moře, štítky přednosti a tip skoro zakryjí lodě; dvojitý prázdný řádek v `game.css`.
- Release: po `session.reload()` (jiná karta) se překreslí jen úvod; `reload()` bez unit testu; dvě karty: druhá karta opustí rozehraný pokus první a ta přijde o sérii (předchozí stav).
- WP08: e2e Esc jen u průběžné reklamy a videa pokračování; `gameplayStart` před `init` SDK se nedošle (adaptér); chybí e2e obnovy audio contextu po návratu na stránku; počet vylepšení natvrdo v `added-port.spec.ts`.
