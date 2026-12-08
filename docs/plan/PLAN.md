# Plán stavby – Dockside Jam v1

## Cíl

Postavit hratelnou webovou hru Dockside Jam podle schváleného zadání `docs/game/BRIEF.md` (včetně přílivu/odlivu a jednosměrek): 15 přístavů, 300 úrovní ověřených řešičem, meta vrstva (série, truhly, přihlášení, úkoly, sbírky, vylepšení), adaptéry portálů s reklamami, hudba z `~/Documents/Projekty/hry/dockside-jam-hudba/`, zástupné kulisy. Repozitář `dockside-jam` na GitHubu, CI a nasazení na GitHub Pages jako Postcard Trail. Výsledek: PR `release/dockside-jam-v1` → `main` se zeleným CI a doběhnutým nasazením na Pages.

## Akceptační kritéria celku

Platí BRIEF §15, body 1–12, beze změny. Navíc:

- 13. Repozitář `PetrStastny1/dockside-jam` existuje, CI (`ci.yml`) na PR je zelené, `pages.yml` se spouští pushem na `main` i `release/**` a testovací nasazení z `release/dockside-jam-v1` běží na `https://petrstastny1.github.io/dockside-jam/`.
- 14. Hudba se do buildu dostane jen jako `menu-loop.mp3` a `gameplay-loop.mp3`, původ je v `docs/ASSETS.md`.

## Stack a společný základ

Podle `docs/decisions/0001-stack.md` a vzoru Postcard Trail: TypeScript + Vite, DOM/CSS, bez backendu a databáze. Lint `oxlint`, testy `node --test` nad `.ts`, e2e Playwright s `E2E_PORT`. Skripty `lint`, `typecheck`, `test`, `build`, `build:poki`, `build:crazygames`, `test:e2e`, `levels:generate`, `levels:verify`. Databáze není, každý vývojář má vlastní `E2E_PORT`.

### Kontrakty (mění je jen určené balíčky)

| Soubor | Vlastník | Obsah |
|---|---|---|
| `src/content/types.ts` | WP01 | Kampaň, `port.json`, úroveň, `economy.json`, `bands.json` (BRIEF §5, §7, §12) |
| `src/platform/types.ts` | WP01 | Rozhraní adaptéru: reklamy, události hraní, úložiště, ztlumení (BRIEF §12) |
| `src/game/logic/types.ts` | WP02 | Herní stav, tah, posloupnost událostí pro vykreslení, výsledek |
| `src/game/meta/types.ts` | WP03 | Profil `dockside-jam.profile.v1`, `grant`, akce meta vrstvy |
| `docs/plan/API.md` | každý vlastník doplní svou sekci | Popis kontraktů a vstupních bodů |

Sdílené texty: `src/i18n/en.json` a `cs.json` mají jmenné prostory podle oblasti (`common`, `content`, `game`, `shell`, `platform`). Každý balíček přidává klíče jen do svého prostoru a do své sekce `docs/plan/API.md`; konflikty při merge řeší manažer sloučením, nikdy přepsáním.

Sdílenou konfiguraci (`package.json`, `.github/`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json`, oxlint) mění jen WP01; WP04 smí přidat skripty `levels:*` a krok `levels:verify` do CI, WP07 a WP08 smí přidat skript/build krok, pokud ho výslovně potřebují (uvést ve zprávě). Nové závislosti jen s odůvodněním.

## Oblasti a balíčky

| WP | Oblast, adresáře | Závisí na | Model | Akceptační kritéria (BRIEF §15) |
|---|---|---|---|---|
| WP01 foundation | Kostra projektu (skill `new-project`, řádek „Webová hra“), CI, Pages, `CLAUDE.md`, README, kontrakty obsahu a platformy, `src/content/` data (kampaň, 15× `port.json`, `economy.json`, `bands.json`, načítání přes `import.meta.glob`, validace), `src/i18n/` kostra a volba jazyka, `src/styles/tokens.css` s paletou §9, smoke e2e | – | opus | 13; část 3 (data jen bez úrovní), 11 (názvy z `port.json` v obou jazycích) |
| WP02 logic | `src/game/logic/`: pravidla §3 se všemi mechanikami, kaskády, výhra/prohra, Zpět, +1 místo, Zamíchat (seedovaný, s kontrolou řešitelnosti), řešič řešitelnosti pro běh hry, posloupnost událostí pro animaci | WP01 | opus | 1 |
| WP03 meta | `src/game/meta/`: profil v1, ukládání přes adaptér, `applyGrant`, mince a hvězdy, série a dárky, truhly, 7denní odměna, denní úkoly, týdenní výzva, sbírky (razítka, flotila, zlaté, vozidla), vylepšení, skryté nabídky a `noAds`, zdroj času; `tools/economy/` simulace nad `economy.json` | WP01 | opus | 5, 6 (logika), 7 |
| WP04 levels | `tools/solver`, `tools/generator`, `tools/report`: metriky P, K, počet řešení, cílová obsazenost, působení mechanik, otisky; pevné úrovně z PROTOTYPE.md; pilotní generování (přístavy 1, 6, 15), pak všech 300 do `src/content/ports/*/levels/`; `levels:verify` v CI; ústupky do `LOG.md` | WP02 | opus | 2; 3 (20 úrovní na přístav) |
| WP05 game-screen | `src/game/render/`, `src/ui/game/`: obrazovka hry (skill `ui-direction`, klíčová obrazovka ke schválení arbitrem), rozložení na výšku i šířku, karty lodí, fronta, mřížka, typy vozidel, vizuály mechanik, animace §8, ovládání myš/dotyk/klávesnice, Rozpis, výukové značky §6, zástupná kulisa a zarovnání, pauza | WP02 | opus | část 4, 11 |
| WP06 shell | `src/ui/` mimo `game/`, `src/app/`: načítání, úvod se scénou, mapa a výběr úrovní, Můj přístav a nákup, Lodní deník (3 záložky), denní úkoly, týdenní výzva, truhla, přihlašovací odměna, odemčení, přeplavba, výhra, prohra, nákup a použití pomůcek, nastavení, navigace (křížek, Esc, focus, potvrzení), napojení na meta | WP03, WP05 | opus | 6 (UI), 10, 11 |
| WP07 platform-audio | `src/platform/` (lokální vč. `?ads=test`, Poki, CrazyGames), `src/game/feedback/` (efekty Web Audio, hudba líně přes Web Audio s prolnutím, vibrace), `public/music/`, `docs/ASSETS.md`, měřicí události §13 | WP01 | sonnet | 8 (adaptér), 9, 14 |
| WP08 integration | Napojení reklam na přechody z výsledku, odměňovaná videa ve všech umístěních, e2e §15 bod 4, 8, 9, 10, 12 (kampaň do úrovně 300 přes testovací profil a řešení řešiče), test 16. přístavu (bod 3), měření velikosti buildu a startu | WP04, WP06, WP07 | opus | 3, 4, 8, 9, 10, 12 |

### Hranice WP05 a WP06

WP05 kreslí herní obrazovku včetně tlačítek Zpět, Zamíchat, +1 místo, Rozpis a pauza, ale nákupní okna, výsledek výhry/prohry, pauzové menu a nastavení nekreslí. Vystaví rozhraní obrazovky (vstupní bod, volby, události „pomůcka požadována“, „pauza“, „pokus skončil“ s výsledkem) popsané v `docs/plan/API.md`; WP06 je napojí na meta vrstvu a okna. WP05 pracuje s pevnými úrovněmi a fixturami, ne s 300 generovanými.

### CI (WP01)

`ci.yml` podle Postcard Trail a BRIEF §14: lint, typecheck, test, build, `build:poki`, `build:crazygames`, e2e (Chromium, Firefox smoke), audit závislostí, secret scan, SAST; spouští se na PR a push do `main` a `release/**`. Krok `levels:verify` přidá WP04. `pages.yml` se spouští pushem do `main` a `release/**`. Repozitář `PetrStastny1/dockside-jam` (veřejný jako Postcard Trail, kvůli Pages) vytvoří manažer po WP01. Když systém oprávnění zablokuje push nebo zápis workflow nebo prostředí `github-pages` větev odmítne, nic se neobchází: přesná chyba jde do zprávy a zbytek práce se dokončí.

## Vlny a souběh

| Vlna | Balíčky | Proč |
|---|---|---|
| 0 | WP01 | Všechno ostatní stojí na kontraktech a kostře. |
| 1 | WP02 ∥ WP03 | Jiné adresáře, společné jen kontrakty z WP01. |
| 2 | WP04 ∥ WP05 | Nástroje a obsah úrovní vs. vykreslení; oba jen čtou logiku z WP02. WP04 je výpočetně nejrizikovější, proto co nejdřív. |
| 3 | WP06 ∥ WP07 | UI meta obrazovek vs. adaptéry a zvuk; WP06 volá rozhraní platformy z kontraktu WP01, ne implementaci. |
| 4 | WP08 | Integrace a e2e celku. |

Souběžně nejvýš 2 vývojáři: v každé vlně jsou dva velké, opravdu nezávislé balíčky (jiné adresáře, hotové kontrakty). Celkem 8 vývojářů. Víc souběžných by zvýšilo konflikty v UI a v obsahu bez úspory času na kritické cestě (WP01 → WP02 → WP04/WP05 → WP06 → WP08).

### Změna rozsahu 4. 12. 2026 (24 přístavů)

Petr rozšířil kampaň na 24 přístavů (480 úrovní) a dodal hotové kulisy (`LOG.md` 4. 12.). Kde výše stojí 15 přístavů, 300 úrovní a 16. přístav, platí 24, 480 a 25. přístav.

| WP | Oblast | Závisí na | Model | Poznámka |
|---|---|---|---|---|
| WP09 content-24 | `campaign.json`, 24× `port.json`, převod 52 obrázků na WebP, `mapPos`, kulisa úvodu (`IntroBackdrop`), testy obsahu a meta na 24 přístavů | WP01, WP03 | opus | souběžně s WP04 (pilot) a WP05 |
| WP04 (pokračování) | přegenerování všech 480 úrovní, jednosměrky v Barceloně, pevná 401 a 405 | WP09 | opus | |

Krátce běželi souběžně 3 vývojáři (WP04 generování, WP05 opravy, WP09 obsah): jiné adresáře, WP04 v té době jen počítal úrovně a WP05 opravoval vlastní soubory, takže riziko konfliktů bylo malé a WP09 ležel na kritické cestě k WP04 a WP06.

### Revize grafiky 4. 12. 2026 (Petr)

| WP | Oblast | Závisí na | Model | Poznámka |
|---|---|---|---|---|
| WP10 game-look | `src/game/render/`, `src/ui/game/`, `tools/art/` sprity, mince v liště | WP08 | opus | souběžně s WP11, jiné adresáře |
| WP11 shell-flow | název hry, fronta oken po úrovni, ztlumení pod oknem (`src/app/`, `src/ui/` mimo `game/`) | WP08 | opus | jediný sdílený soubor `src/app/play.ts` (3 řádky WP10) |

## Prostředí balíčků

Každý balíček: worktree `.worktrees/<wp>` na větvi `wp/<wp>` z `release/dockside-jam-v1`, vlastní `E2E_PORT` (WP01 43401, WP02 43402 … WP08 43408, opravy `wp/release-*` 43420+). Databáze není.

## Kontrola

Balíček: `check.sh` v worktree + relevantní e2e, `reviewer` na diff, u UI `visual-reviewer` na dotčené obrazovky, nejvýš 3 kola. Celek: skill `handoff` na `release/dockside-jam-v1`, reviewer s opus na `main...release`, QA napříč toky, povinný druhý názor Codexu. Pak PR, CI, Pages.

## Rizika a co ověřit nejde

- Generování 300 úrovní v pásmech late (P do 0,001, 10 barev, 3 mechaniky) může být pomalé; postup ústupků je v BRIEF §5. Pilotní generování nejdřív.
- `levels:verify` v CI musí doběhnout v rozumném čase (cíl do 10 min); pokud ne, vývojář navrhne paralelizaci nebo limit, rozhodnutí do `LOG.md`.
- Co nejde ověřit, se nepíše jako splněné (WP08 a REPORT.md): 60 fps na skutečném Pixelu 6 (§14) jen emulací, čitelnost na skutečném mobilu a test s lidmi (§18) dělá Petr, skutečné reklamy a SDK portálů jen přes lokální testovací adaptér. Název a slug jsou k potvrzení Petrem před vydáním (§17).
- E2E dohrání úrovně 300 závisí na řešení z řešiče – test ho dostane z nástroje, ne natvrdo.

## Verze 1.1 – hotové sprity a revize grafiky 2 (Petr, 7. 12. 2026)

Zadání: BRIEF, sekce „Hotové sprity a revize grafiky 2 s předností“. Integrační větev `release/dockside-jam-v1.1` z `main` (07065bb), PR do `main`.

**Akceptační kritéria celku v1.1**
1. Vozidla (CAR, VAN, CARAVAN, BUS, TRUCK) se kreslí z archů podle směru (UP, DOWN, LEFT; doprava zrcadlený LEFT), bez otáčení; značky přes sprite. Archy rozřezané podle průhlednosti, každý přesně 10 vozidel, WebP s průhledností.
2. Vozidla velikosti 2 (dodávka, autobus, kamion) zabírají 2 políčka mřížky podle rozhodnutí arbitra; pravidla, řešič, generátor, `levels:verify` a úrovně tomu odpovídají (480/480 certifikováno).
3. Trajekty z `FERRY.png` (5 trupů, vzhled z flotily), rampa v barvě aut, která loď bere, místa na palubě podle kapacity a naložená auta; další loď jako malá ikona v její barvě.
4. Parkoviště a čekací řada kreslené jako tmavý asfalt s bílými čarami, šipkami a „P“ na čekacích místech, přes kulisu, vyplňují své zóny.
5. Body revize 4. 12. (název, kulisa celá na výšku, bez štítků mol a karet „Příští“, lišta s úrovní a mincemi, jedno okno po úrovni, mince hned při výsledku) zůstávají splněné.
6. Snímky 6 obrazovek × 5 rozlišení (`docs/design/release/`), vizuální kontrola bez blocker/major; `lint`, `typecheck`, `test`, `build`, `levels:verify`, `test:e2e` lokálně i v CI zelené; Pages z `release/dockside-jam-v1.1` ověřené.

**Balíčky**

| WP | Obsah, hranice | Závisí na | Model |
|---|---|---|---|
| WP12 rules-2cell | Vozidlo velikosti 2 na 2 políčkách: `src/game/logic/` (vlastník `types.ts`), význam `CarData` a validace v `src/content/` (`types.ts` jen sekce úrovní, `validate.ts`), `tools/solver`, `tools/generator`, `tools/report`, přegenerování a certifikace dotčených úrovní, `API.md` sekce logiky a úrovní; e2e/fixtury, které na rozmístění závisí | – | opus |
| WP13 art-sprites | `tools/art/`: řezání 15 archů vozidel a `FERRY.png` podle souvislých oblastí, kontrola 10 / 5 kusů, WebP; načítání spritů podle druhu, směru a barvy (`src/game/render/sprites.ts`), mapování vzhledů flotily na 5 trupů (data `fleet.json`, `port.json`, `src/content/types.ts` sekce vzhledů, `validate.ts`); `docs/ASSETS.md` | – | sonnet |
| WP14 game-art | Herní obrazovka: vozidla ze spritů podle směru a přes 2 políčka, trajekty z trupů s rampou a palubou, asfaltové parkoviště a čekací řada, ikona další lodi; `src/game/render/`, `src/ui/game/`; snímky | WP12, WP13 | opus |

WP12 a WP13 běží souběžně (jiné soubory, společný je jen `src/content/types.ts` v různých sekcích; manažer sloučí). WP14 až po obou. Pak kontrola celku (reviewer opus, QA, Codex, vizuální kontrola 30 snímků).

## Verze 1.2 – jeden sloupec a pevné měřítko (Petr, 7. 12. 2026)

Zadání: BRIEF, sekce „Jeden sloupec a pevné měřítko s předností“. Integrační větev `release/dockside-jam-v1.2` z `main` (b646915), PR do `main`. Ruší rozložení s parkovištěm vpravo a rozhodnutí o nízkých oknech na šířku.

**Akceptační kritéria celku v1.2**
1. Herní obrazovka má na všech oknech jeden vystředěný sloupec: trajekty, pod nimi fronta, pod ní parkoviště, pod ním tlačítka. Na širokém okně má sloupec šířku omezenou výškou okna a kulisa (na výšku) kolem pokračuje rozmazaně, celá na výšku.
2. Pevné měřítko: velikost políčka z největší šířky a výšky mřížky v kampani (dnes 6 sloupců a 6 řádků, počítá se z dat), menší mřížka vystředěná, nikdy roztažená, políčka čtvercová; vozidlo v políčku (dvou) s okrajem; auto na parkovišti, ve frontě i na palubě ve stejném měřítku; trajekt vůči autu jako v předloze.
3. Paluba: místa jako bílé namalované čáry v rozměru vozidla; naložené vozidlo v místě ve stejném měřítku; dodávka nikdy jako dvě auta.
4. Rampa tónovaná barvou aut (šipky, pruhované okraje a stín zachované).
5. Prázdná políčka bez šipek.
6. Úvod a okna se na velkém monitoru zvětšují úměrně oknu; na mapě jsou u bodů názvy přístavů.
7. `docs/game/PROTOTYPE.md` odpovídá pravidlu dvoupolíčkových vozidel.
8. Snímky hry v 5 rozlišeních × 2 úrovně (malá mřížka úroveň 3, největší mřížka 5 × 5) plus dotčené obrazovky (úvod, okna, mapa), vizuální kontrola proti předloze bez blocker/major; CI zelené.

**Balíčky**

| WP | Obsah, hranice | Závisí na | Model |
|---|---|---|---|
| WP15 game-column | `src/game/render/` (rozložení, měřítko, kulisa), `src/ui/game/` (paluba, rampa, asfalt bez šipek, dodávka na palubě), sekce Herní obrazovka v `API.md`, e2e herní obrazovky, snímkovací spec (hra: 5 rozlišení × úrovně 3 a 5 × 5) | – | opus |
| WP16 shell-scale | `src/ui/` mimo `game/`, `src/ui/shell.css`: úvod a okna úměrně velkému oknu, názvy přístavů na mapě; e2e shellu | – | sonnet |
| WP17 prototype | `docs/game/PROTOTYPE.md` (úrovně s dodávkou podle nového pravidla) a návrat jejich případů do `prototype.test.ts`/`explore.test.ts` | – | sonnet |

WP15 a WP16 souběžně (jiné soubory; snímkovací spec mění jen WP15). WP17 po WP16 (malý). Pak kontrola celku (reviewer opus, QA, Codex, vizuální kontrola snímků).


## Verze 1.3 – výzva k otočení a rozložení nábřeží (Petr, 7. 12. 2026)

Zadání: BRIEF, sekce „Výzva k otočení a rozložení nábřeží s předností“. Integrační větev `release/dockside-jam-v1.3` z `main` (4f00439), PR do `main`.

**Akceptační kritéria celku v1.3**
1. Dotykové zařízení na šířku s výškou okna pod 500 px: přes celou obrazovku výzva „Otoč telefon“ s ikonou (CZ/EN z `src/i18n`). Hra pod ní stojí (čas, animace, portál `gameplayStop`) a po otočení pokračuje. Desktop s nízkým oknem výzvu nedostane.
2. Herní obrazovka: tlačítka hned pod mřížkou aktuální úrovně, zbylá výška rovnoměrně nad trajekty a pod tlačítky, pevné měřítko beze změny. Ověřeno na úrovni 3 a 5 × 5 v 1920 × 1080 a 2560 × 1440.
3. Odznak obsazenosti nezakrývá rampu. Čáry míst na palubě jsou na telefonu silnější. Štítky nad trajekty mají všude krátký text „Přednost“ / „Poté“ a vysvětlení je v okně Rozpis.
4. Úvod: karta menu na 2560 × 1440 nepřečnívá přes scénu doleva. Před načtením kulisy neprobliká plochá barva.
5. WebKit (Playwright): smoke nad CSS `zoom`, `mask` a `cqw` (úvod, mapa, herní obrazovka). Co ověřit nejde, je ve zprávě jako neověřené.
6. Snímky 1920 × 1080, 2560 × 1440, 1366 × 768, 390 × 844 (úroveň 3 a 5 × 5) a 844 × 390 s výzvou k otočení. Vizuální kontrola proti předloze bez blocker/major. CI zelené.

**Balíčky**

| WP | Obsah, hranice | Model |
|---|---|---|
| WP18 game-v13 | `src/game/render/`, `src/ui/game/`, výzva k otočení (nový modul v `src/ui/`, napojení na pauzu hry), klíče `game` v i18n, e2e herní obrazovky a výzvy, snímkovací spec | opus |
| WP19 shell-webkit | `src/ui/` úvod (`home*`, `introScene.ts`, `shell.css`), `playwright.config.ts` (jen volitelný projekt `webkit` přes `E2E_WEBKIT=1`, výslovně povoleno), `e2e/webkit-smoke.spec.ts` | sonnet |

WP18 a WP19 běží souběžně: mají jiné soubory a žádný sdílený kontrakt. `release-screens.spec.ts` mění jen WP18. Pak následuje kontrola celku: reviewer opus, QA, Codex a vizuální kontrola.

## Verze 1.4 – přestavba herní obrazovky podle předlohy (Petr, 7. 12. 2026)

Zadání: BRIEF, sekce „Přestavba herní obrazovky podle předlohy s předností“. Integrační větev `release/dockside-jam-v1.4` z `main` (c398d0b), PR do `main` **bez merge**. Rozhodnutí: LOG, „Verze 1.4“.

**Akceptační kritéria celku v1.4**
1. **Pásy sloupce** (podíl výšky sloupce, tolerance ±2 procentní body):
   - záhlaví 0–9 %;
   - trajekty s rampami 9–40 %, každý trajekt asi 35 % šířky;
   - fronta P 41–50 % přes celou šířku;
   - parkoviště 52–87 % přes celou šířku s okrajem, políčko = šířka / sloupce mřížky úrovně, u vysoké mřížky omezené výškou pásu;
   - tlačítka 88–100 %: Zpět a Zamíchat velká kulatá, ostatní v jednom menším tlačítku.
2. **Auta:** velká sprity podle směru, vyplní políčko s malým okrajem, bez symbolů a šipek přes auto. Směr ukazují bílé chevrony na asfaltu před přední částí, nepřekrývají auta. „Symboly barev“ je volba v nastavení.
3. **Trajekty:** v barvě nákladu (trup i rampa), paluba s místy ve tvaru auta, naložené auto ve stejné velikosti jako v mřížce (zmenšené jen na palubě, když se nevejde).
4. **Bez bočních čekajících trajektů a štítků** „Přednost/Poté“, „N volných míst“ a „0/1“. Pořadí a obsazenost se ukazují nenápadně podle arbitra. Mechaniky zůstávají čitelné podle arbitra.
5. **Fronta P:** velká namalovaná místa s P.
6. **Náčrt** (úroveň 5, 390 × 844 vedle předlohy) schválil Petr dřív, než se začalo s WP21.
7. **Snímky a kontrola:** úroveň 1, úroveň 5 a největší mřížka (copenhagen/15, 5 × 5) na 390 × 844 a 1920 × 1080, každý v kompozici vedle předlohy ve stejném měřítku. Vizuální reviewer hodnotí body 1–5 známkou 1–5 a uvádí % odchylky pásů. CI zelené.

**Platná akceptační kritéria celku v1.4 (po doplňcích A–D, náčrtu 6 a doplňku o nejplnějším pruhu, 8. 12. 2026)**

Kritéria 1–7 výše nahradily Petrovy pozdější pokyny (BRIEF v1.4: doplňky A–D, „Po náčrtu 5: NE“, „Náčrt 6 schválen, dodělávka (… upravené znění)“, „Doplněk k WP21f: nejplnější pruh“). Kontrola celku se řídí tímto:

1. **Herní obrazovka na výšku** odpovídá předloze (rovinj/12) podle schváleného náčrtu 6:
   - auta na parkovišti, ve frontě a na palubách jsou o 15–20 % větší než v náčrtu 6;
   - mezery mezi auty za sebou jsou jako v předloze (±10 %);
   - šipky nikdy nepřekrývají auta;
   - parkoviště leží těsně pod frontou (mezera jako v předloze ±1 % výšky okna) a mezi nimi není prázdný pás dlažby;
   - volné místo jde nejdřív na parkoviště a zbytek pod tlačítka.
2. **Paluby:**
   - pevná mřížka 2 × 2;
   - otevřeno je `capacity` míst, plní se po sloupcích od přídě a mají světlou ikonu auta;
   - zavřená místa jsou šrafovaná a bez ikony;
   - auto vyplní své místo a je stejně velké u všech kapacit;
   - dodávka stojí jen na otevřených místech.
   Rozhodnutí jsou v LOG.
3. **Nejplnější pruh kampaně** (z dat všech 480 úrovní) se vejde na 390 × 844, 432 × 768, 1366 × 768, 1920 × 1080, 2560 × 1440, 2560 × 1080 a 844 × 390 bez zmenšení aut a mezer. Měřicí JSON obsahuje `fullestLane`.
4. **Na šířku podle C a B2:**
   - pozadí L přes celé okno (cover), nad 16:9 rozmazané boky;
   - trajekty v moři s rampami na hraně nábřeží (±2 px);
   - fronta vlevo, tlačítka vlevo dole, parkoviště na náměstí;
   - každá část má vlastní měřítko a nic se neořezává;
   - 844 × 390: na dotyku výzva k otočení, s myší se dá hrát.
5. **Úvod a mapa přes celou obrazovku (D4):**
   - hrany nábřeží a body mapy sedí ±2 px;
   - cíle mají aspoň 44 px na viditelné mapě;
   - nad 16:9 rozmazaná záloha;
   - žádné probliknutí ploché barvy.
6. **Bez symbolů barev.** Červená je přebarvená skriptem a opakovatelně v `art:sprites`.
7. **Obrázky Petrových podkladů** (ASPHALT, PAINT-WEAR, FERRY-*-PAINT, RAMP-3D) jsou použité a jdou znovu vygenerovat nástroji v `tools/art`.
8. **Doménová pravidla** z CLAUDE.md:
   - tokeny a i18n (en a cs mají stejné klíče);
   - cíle 44 px;
   - reduced-motion;
   - překryv `?reference` jen ve vývoji, ne v buildu.
9. **Snímky:**
   - v `docs/design/v14/final/` 390 × 844, 432 × 768, 1366 × 768, 1920 × 1080 a 844 × 390 (dotyk i myš) vedle předlohy;
   - sada D6 v `docs/design/v14/d6/`.
   CI je zelené.

**Balíčky** (postupně, stejné soubory)

| WP | Obsah | Model |
|---|---|---|
| WP20 layout | pásy sloupce, parkoviště přes šířku a políčko z mřížky úrovně, velká auta bez symbolů, fronta P, tlačítka (velká kulatá a menší s panelem), odstranění bočních trajektů a štítků; kompozice vedle předlohy; náčrt úrovně 5 na 390 × 844 | opus |
| WP21 detail | chevrony na asfaltu, trajekty v barvě s místy ve tvaru auta a zmenšením na palubě, pořadí trajektů, mechaniky podle arbitra, „Symboly barev“, snímky a kompozice | opus |

Jeden vývojář po druhém: oba balíčky mění `layout.ts`, `screen.ts` a `game.css`. Pak kontrola celku: reviewer opus, QA, Codex a vizuální kontrola s hodnocením bodů.
