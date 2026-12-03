# Stav stavby – Dockside Jam v1

Integrační větev: `release/dockside-jam-v1`. Plán: `docs/plan/PLAN.md`.

| WP | Stav | Poznámka |
|---|---|---|
| WP01 foundation | hotovo, mergnuto | review bez blocker/major |
| WP02 logic | hotovo, mergnuto | review bez blocker/major |
| WP03 meta | hotovo, mergnuto | 1 major opraven (2. kolo) |
| WP04 levels | běží | `.worktrees/wp04-levels`, E2E_PORT 43404 |
| WP05 game-screen | běží | `.worktrees/wp05-game-screen`, E2E_PORT 43405 |
| WP06 shell | čeká na WP03, WP05 | |
| WP07 platform-audio | čeká na WP01 | |
| WP08 integration | čeká na WP04, WP06, WP07 | |

## GitHub
- Repozitář `PetrStastny1/dockside-jam` (veřejný), push `release/dockside-jam-v1` OK, Pages zapnuté a první nasazení doběhlo.
- Push `main` zablokoval hook – čeká na Petra/ředitele (`LOG.md` 4. 12.). Bez `main` na GitHubu nejde otevřít PR.
- CI na releasu: červené kvůli semgrep (dependabot bez `cooldown`) – opraví WP04; gitleaks spadl jen při prvním pushi (rozsah od kořenového commitu).

## Otevřené body (minor z kontrol)
- WP01: paleta úrovně se v `loadLevel` kontroluje jen s vyplněným `tier` (řeší WP04 v `levels:verify`); `index.html` má natvrdo anglický text načítání (WP06); prázdná odrážka v `CLAUDE.md`.
- WP02: prázdná mřížka + plná fronta dává „Už žádný výjezd“ bez testu; dvě funkce `legalExits` s různým podpisem; řešič počítá legální výjezdy dvakrát (výkon pro WP04).
- WP03: novější/nečitelný profil se přepíše bez zálohy; test výběru denních úkolů počítá očekávání stejným vzorcem; `AttemptResult.giftsUsed` se nečte; `applyOffer` nekontroluje `visible`; xorshift32 je dvakrát (logic a meta).
