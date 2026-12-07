# Stav stavby – Dockside Jam

## Verze 1.2 (Petr, 7. 12. 2026) – běží, kontrola celku vrátila nálezy

Integrační větev `release/dockside-jam-v1.2` z `main` b646915, HEAD 33f1587 (lokálně, zatím nepushnuto). Plán: `docs/plan/PLAN.md`, „Verze 1.2“. Rozhodnutí: `docs/decisions/LOG.md`, „Verze 1.2“ a „WP15 a WP16“. `.handoff/TASK.md` kontroly celku je připravený.

| Krok | Stav |
|---|---|
| WP15 game-column | hotovo, review 2 kola, mergnuto |
| WP16 shell-scale + PROTOTYPE | hotovo, review bez blocker/major, mergnuto |
| Kontrola celku: reviewer opus | bez blocker/major (3 minor) |
| Kontrola celku: QA | bez blocker/major (minor: menu úvodu na 2560 se dotýká trajektu) |
| Kontrola celku: Codex | 3 major (viz níže) |
| Kontrola celku: vizuální | nepřijato: měřítko auta vůči trajektu, slabé čáry paluby, popisky přes trajekty, mezery, úvod 2560 |
| Arbitr: měřítko paluby | 1. odpověď C (paluba zmenšená ~0,5× proti políčku); poslán doplněk s Petrovým doslovným „stejné měřítko … na palubě“, čeká na konečné rozhodnutí (agent afb595e3a6ebb62e3) |
| Oprava `wp/release-visual` | worktree `.worktrees/release-visual` založen, TASK.md ještě není, vývojář nespuštěn |
| Push, PR, CI, popis PR | čeká |

Zbývá přesně:
1. Konečné rozhodnutí arbitra o měřítku paluby (A/B/C, viz LOG) zapsat do LOG jako k potvrzení.
2. V `.worktrees/release-visual` napsat `.handoff/TASK.md` a spustit vývojáře (opus, E2E_PORT 43465) s opravami:
   - měřítko paluby a trajektu podle arbitra;
   - popisky Přednost/Poté/Napřed levá loď nesmí překrývat trajekty;
   - menší mezery ve sloupci;
   - výraznější bílé čáry míst na palubě;
   - bílé tónování rampy nesmí smazat šipky (Codex, `game.css:406`);
   - zásahová plocha krajních aut uříznutá hranou `.board-area` (Codex, `screen.ts:1097`; přidat skutečný klik u krajního auta 4 × 6 na 844 × 390);
   - menu úvodu na 2560 × 1440 nesmí překrývat trajekt.
   Pak přefotit `release-screens`.
3. Kontrola opravy: check.sh, dotčené e2e, reviewer na diff opravy, vizuální reviewer na game-l3/5x5 1920, 390, 844 a home-2560 (844 × 390 je zapsaná výjimka Q1, ne blocker), merge.
4. Push `release/dockside-jam-v1.2`, PR do `main` (nemergovat), `gh pr checks --watch`, popis PR s reportem (k potvrzení nahoře), `gh pr ready`. Pages z větve může být blokované prostředím – vrátit přesnou chybu.

## Verze 1.1 (Petr, 7. 12. 2026) – hotovo, PR #3 mergnut do main b646915

Integrační větev `release/dockside-jam-v1.1` z `main` 07065bb. Plán: `docs/plan/PLAN.md`, sekce „Verze 1.1“. Rozhodnutí: `docs/decisions/LOG.md`, 7. 12.

| WP | Stav | Poznámka |
|---|---|---|
| WP12 rules-2cell | hotovo, mergnuto | 316 úrovní přegenerováno, 480/480; review opus bez blocker/major |
| WP13 art-sprites | hotovo, mergnuto | 155 spritů WebP (2,05 MB), `hullSprite`; review bez blocker/major |
| WP14 game-art | hotovo, mergnuto | 2 kola; review bez blocker/major; vizuální kontrola 30 snímků prošla |
| Kontrola celku v1.1 | hotovo | reviewer opus, QA (28 scénářů), Codex, vizuální kontrola 30 snímků; opravy v11-robust a v11-ui mergnuty bez blocker/major | reviewer opus, QA, Codex, 30 snímků + vizuální kontrola |

PR v1.1: #3, ready for review, merguje ředitel. CI zelené na eeac8b8 (běh 47798173827). Předávací zpráva je v popisu PR (nástroj Write subagentovi zapsání `REPORT.md` odmítá). Pages z `release/dockside-jam-v1.1` odmítnuté: „Branch "release/dockside-jam-v1.1" is not allowed to deploy to github-pages due to environment protection rules.“ (povolené jen `main` a `release/dockside-jam-v1`; nastavení prostředí dělá Petr).

Otevřené body v1.1 (minor): `videoFailed` má nepoužitou větev `notice`; zlatý lem trupu v CSS dvakrát; test Shuffle po naložení dodávky chybí; dodávka na lichém místě paluby jako dvě auta; profil `newer` z jiné karty se při dalším zápisu přepíše; pravidlo zádě zapsané na třech místech (validace, logika, generátor); úvod: scéna se nekontroluje proti logu, `introFullHeight` bez unit testu, na 844 × 390 trajekt přes lucernu, menu a okna na velkých monitorech drobná; hra 844 × 390: malé trajekty, odznak „2/3“ přes spodek rampy; mapa: drobné tečky na 2560, prázdné pruhy na 390 × 844; deník na velkých monitorech drobný; test překryvu další lodi může dělit nulou; `art:sprites` tiše přeskočí chybějící arch; Kotor a Dublin (zelený pruh) mají trup 1; pořadí barev spritů hlídá jen třídění; klávesnicová navigace u dodávky počítá jen s čelem (předáno WP14); `PROTOTYPE.md` popisuje dodávky podle starého pravidla; generování všech úrovní trvá hodiny.

## Verze 1 (hotovo, PR #2 mergnut do main 07065bb)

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
| Kontrola celku | hotovo | reviewer opus, QA, Codex, vizuální kontrola 30 snímků; opravy release-robust, release-visual, release-visual2 mergnuty bez blocker/major; CI zelené na 87b4df0 |

## GitHub
- Repozitář `PetrStastny1/dockside-jam`, `main` pushnul Petr (výchozí větev, Pages z `main` i `release/**`).
- PR #2 `release/dockside-jam-v1` → `main`, ready for review (ne draft). CI zelené a Pages doběhly na `dc64258`, github.io ukazuje balík z `dc64258`. Merge dělá ředitel.
- `docs/plan/REPORT.md` nevznikl: nástroj Write subagentovi zapsání odmítl; obsah zprávy předán řediteli v hand-backu.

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
- Vizuál (minor): na 844 × 390 jsou tlačítka okna výsledku a truhly až po posunu; dekorace scény úvodu (lodičky s „2“) a malá karta menu na velkých monitorech; malá okna na 2560 × 1440; deník na velkých monitorech drobný; na mapě chybí názvy přístavů; na 844 × 390 popisek „volná místa“ u hrany nábřeží; rozmazaný pruh i pod kulisou úvodu na 1920 × 1080; test ztlumení porovnává pevnou barvu.
- WP08: e2e Esc jen u průběžné reklamy a videa pokračování; `gameplayStart` před `init` SDK se nedošle (adaptér); chybí e2e obnovy audio contextu po návratu na stránku; počet vylepšení natvrdo v `added-port.spec.ts`.
