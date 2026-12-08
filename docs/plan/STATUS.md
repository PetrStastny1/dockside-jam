# Stav stavby – Dockside Jam

## Verze 1.4 (Petr, 7. 12. 2026) – běží

Integrační větev `release/dockside-jam-v1.4` z `main` c398d0b. Plán: `docs/plan/PLAN.md`, „Verze 1.4“. Rozhodnutí: `docs/decisions/LOG.md`, „Verze 1.4“. **PR nemergovat (Petr).**

| Krok | Stav |
|---|---|
| Arbitr: informace bez symbolů na autech | rozhodnuto (LOG) |
| WP20 layout + náčrt | hotovo, mergnuto lokálně (nepushnuto) |
| Náčrt 1 (rozložení) | Petr schválil, doplnil „jeden pohled jako předloha“ (BRIEF) |
| Doplňky A–D do BRIEF a LOG | hotovo (nový běh manažera, commit na release) |
| WP21a view-sketch (3D pohled, A–D, náčrt 390 × 844 a 1920 × 1080 L5 + největší mřížka) | hotovo, `wp/wp21-view` b79c9df ve `.worktrees/wp21-view` (E2E_PORT 43421), NEmergnuto (merge až po OK a code review) |
| Visual reviewer náčrtu (1 kolo) | hotovo: bez blockeru, 4 major a minor otevřené pro stavbu (LOG 8. 12.) |
| Náčrt 2 Petrovi + specifikace obrázků (PROMPTY „Herní plocha v1.4“ ve `wp/wp21-view`) | odesláno řediteli 8. 12.; ČEKÁ NA PETROVO OK a obrázky, nic dalšího nedělat |
| Petr k náčrtu 2 (BRIEF „Po náčrtu 2“, LOG B1/B2) | zapsáno 8. 12. |
| WP21b plane-sketch: parkoviště a fronta v perspektivě, L5 390 × 844, s ASPHALT, PAINT-WEAR, CURB | hotovo (`wp/wp21-view` b755267), visual review 1 kolo bez blockeru; náčrt 3 odeslán 8. 12., Petr: „ještě ne“ (BRIEF). Release nepushovat, wp/wp21-view nemergovat |
| WP22 no-symbols (zrušení symbolů barev, oprava řezání spritů, ΔE barev aut) | hotovo, review bez blocker/major, mergnuto do `wp/wp21-view` (fc87afa), worktree odstraněn |
| WP21c sketch4: náčrt 4 podle „Po náčrtu 3“ (390 × 844 a 432 × 768, všechny obrázky, červená skriptem) | hotovo (`wp/wp21-view` 6078c19), visual review 1 kolo bez blockeru; odesláno 8. 12., Petr: „zatím ne OK“ (BRIEF „Po náčrtu 4“) |
| WP21d sketch5 (bez obrubníku, stání podle směru, hustá úroveň + L5, 3D rampa, silnější perspektiva, tmavší červená) | hotovo (`wp/wp21-view` 6a4e1b3), visual review 1 kolo bez blockeru; náčrt 5 odeslán 8. 12., Petr: NE (BRIEF „Po náčrtu 5“) |
| WP21e sketch6 (doslovně podle předlohy, rovinj/12, 390 × 844 a 432 × 768) | hotovo (`wp/wp21-view` 7895e3e), překryv v tolerancích 2c, visual review + kontrola oprav; náčrt 6 Petr schválil 8. 12. |
| WP21f finish-game (body 1–3, na šířku B2, nejplnější pruh, snímky hry) | do e7fe362 hotovo, nejplnější pruh geiranger:18 se vejde na všech 7 oknech. Moje kontrola: check.sh OK, e2e fullest-lane a game-screen 86/86. Review (opus) a vizuální kontrola: 2 major, a to paluby (arbitr: pevná mřížka 2 × 2 s otevřenými místy podle kapacity, LOG) a náčrtové spec soubory přepisují schválené základy. Oprava kolo 1 běží. Otevřené minor: šipky do stran mají jen okraj `pad`, 44 px zásahy na 844 × 390 bez e2e, NaN při změně okna během nástupu, tři kopie geometrie šipky, mrtvý kód (`places`, `planeScale`, `--cell-h`, `fullAlpha`), napevno 20 a 14px v testu a CSS, auto napříč +0 % do délky, WP22 je součástí větve, prázdné náměstí na šířku, šipka těsně u auta na 432 |
| WP23 cover (úvod a mapa cover, D4) | hotovo ve `wp/wp23-cover` (5076b6c, b841b33, ad5144f), kontrola prošla: check.sh OK, e2e cover/shell 45/45, review kolo 2 bez blocker/major, vizuální schváleno. Merge do release až po WP21 (větev vychází z wp21-view). Otevřené minor: obranný kód v map.ts, kopie `.map-fill`/`.home-fill`, magická 1e6 v cover.spec, malé piny a popisky mapy na 390, trasy pod popisky, kompas pod lištou na 16:9, vracející se hráč na 360–375 px bez trajektů na úvodu (LOG, k potvrzení) |
| Code review WP21+WP23, merge do release, kontrola celku | čeká |
| BRÁNA: snímky 390 × 844, 432 × 768, 1366 × 768, 1920 × 1080, 844 × 390 vedle předlohy řediteli; STOP před pushem release a PR | čeká |
| Kontrola celku, PR, CI | čeká. **Nepushovat release/** před OK (push nasadí rozpracovanou hru).** |

## Verze 1.3 (Petr, 7. 12. 2026) – hotovo, PR #5 mergnut do main c398d0b

Integrační větev `release/dockside-jam-v1.3` z `main` 4f00439. Rozhodnutí: `docs/decisions/LOG.md`, „Verze 1.3“ až „Kontrola celku v1.3“.

| Krok | Stav |
|---|---|
| WP18 game-v13, WP19 shell-webkit | hotovo, review 2 kola (1 major v každém, opraveno), mergnuto |
| Kontrola celku (reviewer opus, QA, Codex, vizuální) | 4 major opraveny (`wp/release-v13-rotate`, `wp/release-v13-home`), opakovaná kontrola bez blocker/major |
| Lokálně na integrační větvi | lint, typecheck, test, build OK; levels 480/480; e2e 194 prošlo, 22 přeskočeno; WebKit smoke 3/3 |
| Push, PR, CI | PR #5, CI zelené, Pages z větve nasazené a ověřené (bundle shodný s 3e2e2b6) |

Otevřené minor v1.3:
- Okno „video selhalo“ (`app.ts` `videoFailed`) se otevírá mimo frontu, a mohlo by tak být nad výzvou k otočení (okrajový případ).
- Duplicitní `hold()` v callbacku výzvy (`play.ts`).
- e2e výzvy ověřuje pauzu jen přes `data-paused` a `gameplayStop`.
- `waitForTimeout(300)` v e2e výzvy.
- Profil a tahy zkopírované ve `webkit-smoke.spec.ts` (druhý výskyt).
- Zástupná kompozice úvodu je jen přechod barev, po načtení je vidět skok.
- Osamělý oranžový objekt v nebi na `game-l3-2560x1440`.
- Oříznuté tečky bočních trajektů na 390 × 844.
- Tlačítka 5 × 5 těsně nad spodním okrajem na 1920 a 2560.
- Hláška `ResizeObserver loop` na úvodu.
- Ve WebKitu je ostřejší přechod mezi scénou a rozmazaným pruhem.
- Otevřené minor v1.2 viz níže.

## Verze 1.2 (Petr, 7. 12. 2026) – hotovo, PR #4 mergnut do main 4f00439

Integrační větev `release/dockside-jam-v1.2` z `main` b646915. Rozhodnutí: `docs/decisions/LOG.md`, sekce 7. 12. „Verze 1.2“ až „Oprava kontroly celku v1.2“.

| Krok | Stav |
|---|---|
| WP15 game-column, WP16 shell-scale + PROTOTYPE | hotovo, mergnuto |
| Kontrola celku (reviewer opus, QA, Codex, vizuální) | nálezy opraveny ve `wp/release-visual`, 3 kola, mergnuto. Zbývají jen minor |
| Arbitr: měřítko paluby | B: stejné měřítko, ořez vrcholu trajektu (k potvrzení) |
| Lokální kontroly na integrační větvi | lint, typecheck, test, build OK; levels 480/480; e2e 166 prošlo, 21 přeskočeno (snímkovací spec bez SCREENS) |
| Push, PR, CI | PR #4, CI zelené, Pages z větve nasazené a ověřené (bundle shodný s c7f63fa) |

Otevřené minor v1.2:
- WP16: velikosti značek mapy 20/26/30 px a cíl 44 px opsané na třech místech; `.map-label` dvakrát v `shell.css`; práh 11 px v testu; restarty rozmístění názvů počítají s pomocným členem `index * 0.01`; `zoom` neověřen ve Firefoxu.
- WP15 a oprava: `tapArea` v e2e opisuje vzorec (4 a 44); mez `8 + 4 + 13 + 1` v e2e; inline `position: relative` ve `ferry.ts`; komentář `.sea-notes` v `game.css:207` neplatí pro nízká okna.
- Vizuální: odznak obsazenosti zakrývá roh rampy; tečky bočních lodí na okrajích 390 × 844; tlačítka na 844 × 390 těsně u sloupce; tenčí čáry paluby na telefonu; karta menu na 2560 přesahuje vlevo přes scénu; tip na nízkých oknech vedle sloupce (LOG).
- QA: na 2560 krátce plochá barva před načtením kulisy úvodu.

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
