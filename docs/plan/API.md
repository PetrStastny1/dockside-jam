# Rozhraní mezi balíčky

Kontrakty jsou v kódu, tady je jejich popis a vstupní body. Každý vlastník mění jen svou sekci; konflikty při merge řeší manažer sloučením.

## Obsah (WP01)

**Kontrakt:** `src/content/types.ts`. Data: `src/content/campaign.json`, `src/content/ports/<portId>/port.json`, `economy.json`, `bands.json`, `fleet.json`. Úrovně přibudou jako `src/content/ports/<portId>/levels/01.json … 20.json` (WP04).

**Vstupní body**

| Funkce | Kde | Co dělá |
|---|---|---|
| `loadGameContent(): Content` | `src/content/index.ts` | V prohlížeči najde přístavy a úrovně přes `import.meta.glob`, ověří všechna data a vrátí `Content`. Při chybě vyhodí `ContentError` se seznamem `problems`. |
| `loadContent(modules, { requireAllLevels })` | `src/content/load.ts` | Totéž nad předanými moduly (klíče jako z `import.meta.glob`, např. `./ports/rovinj/port.json`). Pro testy a fixtury (25. přístav). `requireAllLevels: true` vyžaduje u každého přístavu úroveň na každé pozici rytmu; zapne ho WP04 v `index.ts`. |
| `content.loadLevel(portId, n): Promise<Level>` | `Content` | Líně načte úroveň `n` (1-based v přístavu), ověří ji schématem i proti `port.json` (přesná paleta tieru, jen mechaniky přístavu). |
| `levelKey(portId, n)` | `load.ts` | Klíč úrovně v profilu a v `sourceId`: `<portId>:<n>`. |
| `campaignLevelNumber(content, portId, n)` | `load.ts` | Pořadové číslo v kampani `(index − 1) × levelsPerPort + n`. |
| `tierAt(bands, port, n)` | `load.ts` | Tier pozice podle rytmu z `bands.json`; výuka v přístavu bez `newMechanic` je oddech (kromě pásma s vlastním rytmem, Rovinj). |
| `validateLevel(level, label, { port }?)` | `src/content/validate.ts` | Schéma úrovně podle BRIEF §5, vrací seznam chyb. S kontextem i paleta a mechaniky. Pro generátor a `levels:verify`. |
| `validatePort`, `validateEconomy`, `validateBands`, `validateFleet`, `validateCampaign` | `validate.ts` | Schémata ostatních souborů. |
| `loadIntroBackdrop(): IntroBackdrop` | `src/content/index.ts` | Hrana nábřeží obrázků úvodu z `ui/intro.json` (`portrait`/`landscape`: `width`, `height`, `quayEdgeY` v px obrázku; 952/1536 a 563/1024). Při chybě `ContentError`. Validace `validateIntroBackdrop`. |

**Pravidla dat**

- `Content.ports` je v pořadí `campaign.json`, `index` počítá od 1. Počet úrovní přístavu je `content.levelsPerPort` (délka rytmu v `bands.json`), nikde v kódu není 20, 300 ani 900.
- `economy.json`: částky s příponou `F` (`coinsF`, `priceF`, `pricesF`) se násobí `F = 1 + portFactor.perPort × (index − 1)` a zaokrouhlují na `portFactor.roundTo`. `boosterPrices` se nenásobí. Placené nabídky `offers` mají `visible: false` a `price: null`.
- `bands.json`: `rhythm` (tier každé pozice), `bands.<p1|early|mid|late>.tiers.<tier>` s rozsahy `k`, `p`, `cars` (včetně hranic, chybějící hranice je otevřená) a `minSolutions`, `mechanicKinds` (k pro výběr druhů mechanik) a `mechanicCounts` (počet prvků mechaniky podle tieru).
- `fleet.json`: vzhledy trajektů mimo přístavy (výchozí, Kapitánský z přihlášení, skrytá Zlatá linka ze startovací nabídky). ID vzhledů jsou jedinečná napříč `fleet.json` a `ferrySkin` všech přístavů.
- Barvy aut a jejich symboly: `COLOR_IDS` v `types.ts`, CSS proměnné `--car-<id>` a `--car-<id>-symbol` v `src/styles/tokens.css`, názvy v i18n `content.colors.<id>`. Typy vozidel: `economy.vehicles`, názvy `content.vehicles.<id>`.
- Obrázky (WP09): kulisy `ports/<portId>/bg-portrait.webp` (1024 × 1536) a `bg-landscape.webp` (1536 × 1024), úvod `ui/intro-portrait.webp`, `ui/intro-landscape.webp`, mapa `ui/map-portrait.webp`, `ui/map-landscape.webp`, každý nejvýš 350 kB. Nejsou v `Content`; obrazovky je najdou přes `import.meta.glob` (`?url`). `placeholderBg` zůstává jako záloha pro přístav bez obrázku. Převod `node tools/art/convert.ts`, kontrola `tools/art/pictures.test.ts`.
- `mapPos` je v % obrázku mapy dané orientace. Celá mapa je vidět (contain), body jsou na 320 × 480 i 568 × 300 aspoň 44 px od sebe a celé uvnitř mapy (test v `content.test.ts`).
- Vylepšení mají `placeholder` v % kulisy jen v oblasti viditelné v obou orientacích: x 15–85 %, y 0–10 %, nebo x 15–50 %, y 88–100 %.

## Platforma (WP01 kontrakt, WP07 implementace)

**Kontrakt:** `src/platform/types.ts` (`PlatformAdapter`, `KeyValueStore`, `RewardedRequest`, `RewardedResult`, `AnalyticsEvent`, `PurchaseResult`).

| Část | Chování |
|---|---|
| `init()`, `loadingFinished()` | Načtení SDK a ohlášení začátku načítání; připravenost po zobrazení první obrazovky. `init` se vždy vyřeší, hra na něj nečeká. |
| `gameplayStart()`, `gameplayStop()` | Aktivní hraní. Duplicitní volání se slučují, během reklamy se SDK nevolá. |
| `commercialBreak()` | Průběžná reklama jen na přechodu z výsledku úrovně (podmínky z BRIEF §12 hlídá volající, frekvenci portál). Vyřeší se po konci reklamy v každém případě. |
| `rewardedAvailable()`, `adsBlocked()` | Když video není k dispozici nebo jsou reklamy zakázané, tlačítka videa se skryjí. |
| `rewardedBreak({ requestId, sourceId, placement })` | Vyřeší se právě jednou. Odměnu dává jen `completed`; pozdní a opakované signály se zahodí, souběžná žádost vrátí `busy`. |
| `onAdPlayback(listener)` | `started`/`ended` skutečné reklamy: hra ztlumí zvuk a zamkne vstup. |
| `portalMuted()`, `onPortalMutedChange(listener)` | Ztlumení z portálu, má přednost před nastavením hry. |
| `store: KeyValueStore` | `read`/`write` řetězců, při chybě vyhazuje. Profil `dockside-jam.profile.v1` nad ním drží WP03. |
| `purchase(offerId)` | Připraveno pro placené nabídky; v první verzi vždy `unavailable`. Po `completed` volající použije `applyGrant` se `sourceId` `offer:<id>:<transactionId>`. |
| `track(event)` | Události měření z BRIEF §13 bez osobních údajů. |

Lokální úložiště: `createLocalStore(storage = () => localStorage)` v `src/platform/localStore.ts`. Na `localStorage` sahá až v `read`/`write`, protože už samotný přístup vyhodí `SecurityError` tam, kde je úložiště zablokované (iframe portálu); hra tak naběhne s profilem v paměti.

**Implementace (WP07)**

| Soubor | Co dělá |
|---|---|
| `portalAdapter.ts` | `createPortalAdapter({ id, store, sdk, initTimeoutMs })`: společná logika všech adaptérů nad malým rozhraním `PortalSdk` (`init`, `loadingFinished`, `gameplayStart/Stop`, `requestAd(kind, { started, finished })`, volitelně `onPortalMutedChange`, `track`). Slučuje `gameplayStart/Stop` a eviduje jen to, co SDK opravdu dostalo: před startem SDK a před `loadingFinished()` stav hraní jen drží a po `loadingFinished()` ho SDK pošle (portál tak nikdy nedostane `gameplayStop` bez `gameplayStart` ani hraní před koncem načítání), opakované `loadingFinished()` se nepošle. SDK nevolá během žádosti o reklamu, `rewardedBreak` vyřeší právě jednou (první výsledek SDK vyhrává, další signály zahodí), souběžná žádost `busy`, žádost bez koncového signálu skončí po `DEFAULT_AD_TIMEOUT_MS` (90 s, volba `adTimeoutMs`) jako `error` a pozdní signál se zahodí, `init` se vyřeší vždy (odmítnutí nebo 4 s bez odpovědi = `adsBlocked`). `onAdPlayback` hlásí `started` až když SDK ohlásí začátek reklamy. |
| `local.ts` | `createLocalAdapter({ store, mode, language })`. Normálně video nedostupné a průběžná reklama jen zaznamenaná. `?ads=test` simuluje reklamu 1 s překryvem „Reklama / Ad“ (`platform.ad.label`); `&adResult=completed` (výchozí) `\| skipped \| error \| duplicate` (dvojí signál dokončení) `\| unavailable` (video skryté) řídí odměňované video. `adapter.diagnostics`: `events` (posledních 500 `track`), `ads` (každý signál SDK), `sdkCalls`. |
| `poki.ts` | Poki SDK v2 (`game-cdn.poki.com/scripts/v2/poki-sdk.js`): `init`, `gameLoadingFinished`, `gameplayStart/Stop`, `commercialBreak(beforeAd)`, `rewardedBreak(beforeAd)` (`true` = `completed`, `false` = `skipped`). Odmítnutý `init` = `adsBlocked`. Bez signálu ztlumení. |
| `crazygames.ts` | CrazyGames SDK v3 (`sdk.crazygames.com/crazygames-sdk-v3.js`): `init`, `loadingStart/Stop`, `gameplayStart/Stop`, `ad.requestAd('midgame' \| 'rewarded', callbacks)`, `ad.hasAdblock()`, `game.settings.muteAudio` a posluchač změn. `environment: 'disabled'` = hra bez reklam. Chyby `adsDisabled`/`adblock` = `unavailable`, ostatní `error`. |
| `index.ts` | `createPlatform({ language, search })` vybere adaptér podle `VITE_PLATFORM` při buildu; portálový build obsahuje jen svůj adaptér (ověřeno hledáním URL SDK v `dist`). |

Poznámky: SDK se načítá až v `init()` vloženým `<script>` (`loadScript.ts`, 3 s). Volající (WP08) volá `init()` bez čekání, po zobrazení úvodu `loadingFinished()`, před reklamou `gameplayStop()` není nutné (žádost ho pošle sama a zapomene, že hra chtěla hrát). Adaptér `gameplayStart()` sám neobnoví: SDK ho dostane po konci žádosti jen tehdy, když ho hra zavolala během žádosti nebo po ní (shell ho volá při `onAdPlayback('ended')`, který přijde ještě před vyřešením žádosti). Úložiště je zatím `localStorage` ve všech adaptérech (datové moduly portálů jsou mimo v1).

## Zvuk a hudba (WP07)

**Vstupní bod:** `createFeedback({ platform, settings })` v `src/game/feedback/index.ts` (vzorek: `{ sound, music, vibration }` z `Profile.settings`). Sám se napojí na `platform.onAdPlayback`, `platform.onPortalMutedChange` a `visibilitychange`.

| Metoda | Kdy ji volat |
|---|---|
| `game(event)` | Předat jako `events.feedback` v `mountGameScreen`. Zvuk a vibrace podle BRIEF §8 (`exit` začíná nový tah: nejvýš 2 lodní tóny a jedna vibrace odjezdu 18 ms za tah). |
| `cue(cue)` | Meta chvíle mimo herní obrazovku: `portChange`, `chestOpen`, `stamp`, `unlock`, `upgrade`, `streakUp`, `streakLost`. Výhra a prohra úrovně přijdou jako `win`/`lose` z `game(event)`. |
| `setSettings(settings)` | Při změně přepínačů Zvuky, Hudba, Vibrace (a po načtení profilu). |
| `loadMusic()` | Jednou po zobrazení úvodu: stáhne obě smyčky (`public/music/`, bez blokování úvodu). Dekódování proběhne po prvním vstupu hráče. |
| `playMusic('menu' \| 'gameplay' \| null)` | `menu`: úvod, mapa, přístav, deník, úkoly; `gameplay`: hra, pauza, výsledek. Prolnutí 1 000 ms; `null` hudbu vyprolne. Hraje až po prvním vstupu a po dekódování. |
| `state()` | Snímek zvukového grafu pro testy: `unlocked`, `contextState`, `load` (`idle`/`fetching`/`fetched`/`decoded`/`failed` pro každou skladbu), `wantedTrack`, `playingTrack`, `trackGains`, `musicVolume` (0,28 nebo 0), `sfxVolume` (0,5 nebo 0), `muted` a `muteReasons` (`portal`, `ad`, `hidden`), `playedCues`. WP08 ho zpřístupní v e2e (např. přes `window`). |
| `destroy()` | Odpojí posluchače a zavře kontext. |

Pravidla: efekty jsou Web Audio syntéza (`synth.ts`), hudba `decodeAudioData` + `AudioBufferSourceNode` s `loop = true`. Ztlumení portálem, běžící reklamou nebo skrytou stránkou má přednost před přepínači. Vibrace jen když `navigator.vibrate` existuje a je zapnutá `vibration`. Napojení na obrazovky a e2e (`e2e/audio.spec.ts`, `e2e/ads.spec.ts`) popisuje sekce „Integrace (WP08)“.

## Texty (WP01)

`src/i18n/en.json` a `cs.json` se jmennými prostory `common`, `content` (WP01), `game` (WP02, WP05), `shell` (WP03, WP06), `platform` (WP07). Oba soubory mají stejné klíče (test). API v `src/i18n/index.ts`: `chooseLanguage(chosen, navigator.language)` (`cs*` → čeština, jinak angličtina, uložená volba má přednost), `createTranslator(language)` vrací `t(key, params)` s typovanými klíči (`common.gameTitle`), `{name}` se doplní z parametrů a zpráva tvaru `{ "one", "few", "many", "other" }` se skloňuje podle `params.count`. Názvy přístavů, vylepšení a vzhledů jsou v datech, čte je `localize(text, language)`.

## Logika (WP02)

**Kontrakt:** `src/game/logic/types.ts` (`Game`, `Rules`, `Board`, `GameStatus`, `GameEvent`, `Obstacle`, `ExitRejection`, výsledky akcí, `SolveResult`). Všechno jsou čistá data bez tříd a funkcí, `Game` jde poslat do workeru (`structuredClone`). Logika nesahá na DOM, čas, `Math.random` ani úložiště; náhoda jen `xorshift32` z `random.ts`.

**Hra (`src/game/logic/game.ts`)** – každá funkce vrací nový `Game`, starý se nemění.

| Funkce | Co dělá |
|---|---|
| `createGame(level, { levelNumber, spaceLimit })` | Pokus z úrovně. `levelNumber` je pořadové číslo v kampani (seed Zamíchat), `spaceLimit` je `economy.attempt.spacePerAttempt`. První lodě mají kapacitu fáze 0 (příliv). |
| `exitCar(game, carId)` | Ťuknutí na auto: přijme výjezd podle §3 kroku 1, provede kaskádu (kroky 2–3) a vyhodnocení (krok 4). Vrací `{ ok: true, game, events }`, nebo `{ ok: false, rejection }` s první překážkou a beze změny. |
| `undo(game)`, `canUndo(game)` | Vrátí poslední výjezd (zásobník `history`), i po prohře; po výhře ne. Plachtu, `acceptedExits`, `appliedShuffles`, `peakOccupancy` ani +1 místo nevrací. |
| `addSpace(game)`, `canAddSpace(game)` | +1 místo do konce pokusu, nejvýš `spaceLimit`×. Ve hře vždy, po prohře jen když nové místo umožní legální výjezd. Znovu vyhodnotí krok 4 (prohra plnou frontou → hra), vyprázdní historii. |
| `shuffle(game)`, `canShuffle(game)` | Zamíchat ve hře nebo při prohře `noExit`. Míchá se zvlášť ve třech skupinách, v tomto pořadí z jednoho proudu: auta velikosti 1 mezi svými poli, svislé dodávky (`N`/`S`) mezi svými dvojicemi polí a vodorovné dodávky (`E`/`W`) mezi svými dvojicemi polí; skupina s méně než dvěma vozidly se nemíchá a proud nečerpá. Dodávka si šipku nechává, v cizí dvojici polí má čelo na tom konci, kam míří. Pole i dvojice (podle horního levého pole) jsou seřazené po řádcích, seed `(20261126 + levelNumber * 65537 + acceptedExits * 257 + appliedShuffles) >>> 0` (nula → 1), každý ze 64 pokusů je nový Fisher–Yates původního rozložení z pokračujícího proudu `xorshift32` (`j = next() % (i + 1)` od konce). Pokus se stejným rozložením ve všech skupinách se počítá. Bere první odlišné rozložení, které `solve` vyhraje při stávající kapacitě do 5 000 stavů. Úspěch: `{ ok: true, game, events, moves }` (`from`/`to` jsou pole čela), `appliedShuffles + 1`, prázdná historie. Jinak `{ ok: false, reason: 'unavailable' | 'unsolvable' }` a volající ponechá původní hru. Worker a zrušení po 2 000 ms jsou na volajícím. |

**Vozidlo velikosti 2** (dodávka; ve vzhledu VAN, BUS nebo TRUCK; rozhodnutí arbitra Q1 (A) ze 7. 12. 2026). `CarData` `[x, y, dir, color, 2]`: `[x, y]` je čelo, druhé pole (záď) leží hned za ním proti směru `dir` (`N` → `[x, y + 1]`, `E` → `[x − 1, y]`, `S` → `[x, y − 1]`, `W` → `[x + 1, y]`). Obě pole jsou v mřížce, `board.carCell` drží čelo, `board.cellCar` obě pole. Dodávka blokuje cestu jiných vozidel oběma poli (`Obstacle` `car` nese pole, na které cesta narazila, může to být záď). Výjezd se vyhodnotí jako u auta, dráha začíná polem před čelem ve směru šipky až k okraji; záď jede za čelem jen po polích, která už čelo projelo, takže se nekontroluje zvlášť. Po výjezdu se uvolní obě pole najednou. Ve frontě a na palubě dál 2 místa (`queueFull` při 1 volném místě beze změny). Zpět vrací celou desku, takže i obě pole. Mechaniky:
- `gates`, `oneway`: pole závory a jednosměrky jsou vždy prázdná (ani čelo, ani záď na nich nestojí); na dráze čela platí stejně jako pro auto.
- `switches`: dodávka směrovku mít nesmí (otočením by záď vjela do pole, které nemusí být volné). Validace to odmítne, generátor směrovky klade jen na auta velikosti 1; `CarRules.switchBerth` dodávky je vždy `null`.
- `pairs`, `tide`: týkají se lodí; dodávka zabere 2 jednotky paluby, s nižší kapacitou při odlivu se počítá stejně.
- `tarp`: dodávka může být zakrytá; odkryje se, když má čelo volnou cestu k okraji (`hasClearPath`). Výměna barev v kritériu plachty jen mezi vozidly stejné velikosti (beze změny).
- `ice`: dodávka může zamrznout, počet odjezdů se počítá jako u auta.

Dotaz `cellsOf(game, carId)` (`game.ts`) vrací pole, která vozidlo zabírá: čelo první, u dodávky pak záď, mimo mřížku `[]`. Pro obrazovku a nástroje stejně `carCells(rules, carId, head)` z `rules.ts` (indexy polí pro dané čelo).

**Dotazy pro obrazovku** (`game.ts`): `legalExits(game)` (vzestupně podle ID, po konci pokusu prázdné), `exitBlocker(game, carId)` (první překážka bez ohledu na stav pokusu, `null` = volno), `arrowOf` (směr šipky po otočení), `iceLeft`, `gateOpen(game, gateIndex)`, `isCovered` (plachta ještě neodhalená), `queueOccupancy` (`used`, `capacity`, `free`), `berthView(game, berth)` (aktivní loď, její kapacita určená při připlutí, obsazenost, `waitingForPartner`, zbytek rozpisu), `leftHasPriority` (značky „Přednost“/„Poté“), `rampFor(game, carId)` (molo, které by auto teď přijalo, levé první), `tideState` (fáze, odjezdy, `untilChange`, bez přílivu `null`). Pole `game.acceptedExits` a `game.peakOccupancy` (nejvyšší obsazenost fronty po ustálení tahu, pro hvězdy) čte meta.

**Události** (`GameEvent`, v pořadí animace): `exit` (pole, směr, `path` k okraji, `edge` za okrajem, `slot` = první jednotka ve frontě) → opakovaně `board` (`slot` ve frontě, molo, loď, `deckSlot`) a `depart` (jedna loď nebo dvojice s `pair`) a po každém odjezdu `gate`, `turn`, `thaw`/`iceCrack`, `tide` (změna fáze), pak `arrive` (kapacita platná do odjezdu, `tide: 'high' | 'low' | null`) nebo `scheduleComplete` pro každé odplulé molo; nakonec `reveal` odkrytých plachet a `win` nebo `lose` s důvodem. `undo` a `shuffle` vracejí jen případné `reveal`.

**Stav a prohra** (`GameStatus`): `playing`, `won`, `lost` s `reason`. `queueFull`, když mřížka není prázdná a fronta je plná, nebo auto s volnou cestou se do zbylých míst nevejde (dodávka při 1 volném místě); má přednost před `noExit`. `noExit` při prázdné mřížce s neodplutými loděmi nebo frontou a při chybějícím legálním výjezdu. Odmítnutí výjezdu (`ExitRejection`): `notPlaying`, `notOnGrid`, `ice` (`remaining`), `car`, `gate`, `oneway` (první na cestě), `queue` (`free`, `needed`); kontroluje se v tomto pořadí.

**Pravidla pro řešiče a nástroje (`rules.ts`, `solver.ts`)** – jediné místo pravidel tahu, WP04 nad nimi počítá metriky bez duplikace:

| Funkce | Co dělá |
|---|---|
| `compileRules(level)`, `startBoard(rules, level)` | Statická pravidla úrovně a počáteční deska (`queueCapacity` 5, dodávka na obou polích). |
| `carCells(rules, carId, head)` | Indexy polí vozidla s čelem na poli `head`: `[head]`, u dodávky `[head, záď]`. |
| `legalExits(rules, board)`, `exitObstacle(rules, board, carId)` | Legální výjezdy vzestupně; první překážka. |
| `applyExit(rules, board, carId, emit?)` | Kroky 1–3 pro legální výjezd, vrací ustálenou desku; `emit` dostává události (řešič ho vynechá). |
| `outcome(rules, board)` | Krok 4 nad ustálenou deskou. |
| `stateKey(rules, board)` | Klíč stavu podle BRIEF §5: auta na mřížce, pořadí fronty, indexy rozpisů, obsazené jednotky palub, u `tide` kapacity aktivních lodí. Platí v rámci jednoho rozložení. |
| `solve(rules, board, maxStates)` | Řešitelnost bez pomůcek: `win` s prvním výherním pořadím ID v lexikografickém pořadí, `none`, nebo `limit` po vyčerpání stavů; `visited` = rozbalené stavy. |
| `xorshift32(seed)`, `fisherYates(items, next)` (`random.ts`) | Sdílená náhoda pro Zamíchat a generátor. |

Ověření: vyčerpávající průchod nad `applyExit`/`stateKey` dává u pevných úrovní z `PROTOTYPE.md` přesně tabulku „Ověření řešičem“ (počet řešení, P, K, navštívené stavy, minimum maxima fronty) i srovnání kapacit 4/5/6 (`prototype.test.ts`).

## Meta (WP03)

**Kontrakt:** `src/game/meta/types.ts` (`Profile` = `dockside-jam.profile.v1`, `AttemptResult`, `WinSummary`, `Chest`, `Clock`, `BoosterUse`, `PurchaseOutcome`, `IntroId`). `Grant` je v `src/content/types.ts`. Modul je čistý: nesahá na DOM, `Date.now()` ani `localStorage`, obsah (`Content`) a čas dostává.

**Vstupní bod pro UI:** `openMetaSession({ content, store, clock })` v `session.ts`. Načte profil z `store` (`PlatformAdapter.store`), otevřený pokus z minula vyhodnotí jako opuštění a drží profil v paměti. Každá akce změní kopii profilu a uloží ji jako jednu transakci; akce, která vyhodí výjimku, profil nezmění. Vrací `{ result, saved }`; `saved: false` (a `session.saveFailed`) znamená, že změna je jen v paměti a UI má ukázat `shell.meta.saveFailed`. `session.loadProblem`: `'unreadable' | 'newer' | 'storageUnavailable' | null` (hra jede na novém profilu, text `shell.meta.loadFailed`). Víc karet nad jedním úložištěm: každá akce nejdřív porovná uložený text s tím, který session naposledy načetla nebo zapsala, a když se liší (zapsala jiná karta), pokračuje z uloženého profilu a změnu aplikuje na něj; rozehraný pokus této karty zůstává a odměny se díky `sourceId` nepřipíšou dvakrát. `session.reload()` (při události `storage`) dělá totéž hned, bez akce. Nečitelný uložený profil nechá ten v paměti a další akce ho přepíše. Tvar profilu se nemění.

| Akce session | Kdy ji volat | Výsledek |
|---|---|---|
| `startAttempt(portId, n)` | Start i restart úrovně | Dárky série pro tento pokus (`Boosters`). Zamčená úroveň vyhodí `RangeError`. Restart rozehraného pokusu nuluje sérii. |
| `markAttemptPlayed()` | Po prvním přijatém výjezdu | Pokus je rozehraný; další volání nic neukládají. |
| `useBooster(id, payWithCoins)` | Až se pomůcka skutečně použije | `'gift' \| 'stock' \| 'coins' \| 'unaffordable'`; dárek, pak zásoba, pak mince (cena z `boosterPrices`). Pomůcka za video meta nevolá. |
| `finishAttempt(result)` | Výhra; prohra až po volbě hráče (Zkusit znovu, Na úvod, Mapa, křížek) | `WinSummary` (hvězdy, mince, série, nové truhly, splněné úkoly, týdenní výzva, razítko, zlaté razítko, vozidla, vzhledy, odemčený přístav) nebo `null` u prohry (série 0). Výsledek se přijme jen jednou, pro rozehraný pokus (`startAttempt`) téže úrovně; bez pokusu, s jinou úrovní nebo podruhé vrátí `'rejected'` a nic se nezmění (ani se neuloží nic nového). Pokračování za video nic nevolá. |
| `abandonAttempt()` | Odchod z rozehrané úrovně | Série 0, pokud byl pokus rozehraný. |
| `collectChest(sourceId, double)` | Vzít / křížek (`false`), dokončené video (`true`) | Vyzvednutá truhla nebo `null`, když už vyzvednutá byla. |
| `claimLogin(double)` | Okno přihlašovací odměny: Vzít, křížek, video | `LoginOffer` nebo `null` (dnes už vyzvednuto, zamčeno, hodiny zpět). |
| `buyUpgrade(portId)`, `buyPortSkin(portId)`, `buyGoldSkin(portId)` | Potvrzená koupě | `'bought' \| 'unaffordable' \| 'unavailable'` |
| `equipSkin(skinId, gold)`, `setVehicleEnabled(id, enabled)` | Flotila, Vozidla | Nevlastněné nebo výchozí vypnutí vyhodí `RangeError`. |
| `applyOffer(offerId, transactionId)` | Po `PurchaseResult` `completed` | `applyGrant` se `sourceId` `offer:<id>:<transactionId>`; jednorázová nabídka podruhé nic. |
| `interstitialRequested()` | Po žádosti o průběžnou reklamu | Vynuluje počítadlo `resultsSinceInterstitial`. |
| `updateSettings(partial)`, `markIntroSeen(id)` | Nastavení, okna představení §6 | |

**Dotazy (čisté funkce nad `session.profile`, `content` a `session.now()`):**

| Funkce | Kde | Co vrací |
|---|---|---|
| `isLevelUnlocked`, `isPortUnlocked`, `highestUnlockedPort`, `portWins`, `portStars`, `totalStars`, `coinsAtPort` | `progress.ts` | Postup se odvozuje z vyhraných úrovní (`levels[<portId>:<n>]`): úrovně lineárně, přístav po všech výhrách předchozího. Přidaný přístav na konci kampaně je tak pro hráče, který dohrál vše, hned odemčený. |
| `streakGifts(content, streak)` | `attempt.ts` | Dárky pro stupeň série (ukazatel série). |
| `loginOffer(profile, content, now)` | `login.ts` | Odměna k zobrazení na úvodu, nebo `null`. |
| `dailyTasksView`, `weeklyView` | `tasks.ts` | Dnešní 3 úkoly s postupem a částkou; týdenní výzva s postupem a zbývajícími dny; `null` před odemčením. |
| `fleetView`, `vehicleTypeFor(profile, content, size, campaignLevelNumber, carId)`, `portSkinPrice`, `goldSkinPrice` | `collections.ts` | Flotila bez skrytých vzhledů; typ vozidla pro auto ve hře (index `(levelId × 31 + carId) mod počet` ze zapnutých typů v pořadí odemčení). |
| `upgradeView(profile, content, portId)` | `upgrades.ts` | Další vylepšení s cenou × F a prahem výher. |
| `shopOffers(profile, economy)`, `shouldRequestInterstitial(profile, content)` | `offers.ts` | Nabídky s `visible` (s výchozími daty prázdné); smí se žádat o průběžnou reklamu (ne s `noAds`, ne před první výhrou úrovně `ads.interstitialFromLevel`, aspoň `interstitialMinLevelsBetween` výsledků od minulé). |

**Pravidla**

- Odměny jen přes `applyGrant(profile, grant, sourceId)` (`grant.ts`). `sourceId`: `level:<portId>:<n>` (první výhra), `level:<portId>:<n>:<hvězdy>` (zlepšení), `chest:stars:<k>`, `chest:port:<portId>:<n>`, `weekly:<isoRok>-W<tt>`, `login:<YYYY-MM-DD>`, `task:<YYYY-MM-DD>:<slot>`, `stamp:gold:<portId>`, `skin:<skinId>` (vzhled za hvězdy), `vehicle:<id>`, `offer:<id>:<transakce>`.
- F: úroveň, vylepšení, vzhledy a zlaté razítko podle přístavu úrovně; truhly, úkoly a přihlášení podle nejvyššího odemčeného přístavu před výhrou, která je vytváří.
- Čas: jediný zdroj `Clock` předaný session. Aplikace předá systémové hodiny, ve vývojovém a testovacím buildu `settableClock(ms)` z `?now=`. Den je UTC den, týden ISO týden v UTC.
- Ukládání: klíč `PROFILE_KEY`, pole `version`. `readProfile` ověří tvar na hranici a migruje starší verze přes tabulku `migrations` v `profile.ts`; neplatný profil nahradí novým.
- Texty meta prvků: `shell.meta.*` (`dailyTasks.<taskId>`, `weekly.<challengeId>` s `{count}`, `boosters`, `chests`, `intros`, `saveFailed`, `loadFailed`).
- Simulace ekonomiky: `node tools/economy/simulate.ts` (model z PROTOTYPE.md nad skutečným `economy.json` a kampaní), test v `tools/economy/simulate.test.ts`. Obsah z disku pro nástroje a testy: `tools/economy/diskContent.ts`.

## Úrovně (WP04)

Úrovně jsou soubory `src/content/ports/<portId>/levels/NN.json` (schéma `Level` z `src/content/types.ts`) s `tier`, `metrics`, u generovaných `seed` a případně `concessions`. Hra je načítá jen přes `Content.loadLevel(portId, n)`; `loadGameContent()` vyžaduje všechny úrovně kampaně, 24 × 20 = 480 (`requireAllLevels: true`). Nástroje jsou v `tools/` a do buildu nepatří.

| Vstupní bod | Co dělá |
|---|---|
| `npm run levels:fixed` | Zapíše pevné úrovně 1–10, 21, 41, 61, 81 z `PROTOTYPE.md` ručně navrženou výuku jednosměrky 401 a ručně upravenou těžkou úroveň 405 (`tools/generator/fixed.ts`) s `tier` a `metrics`, bez `seed` (generátor je nepřepisuje). |
| `npm run levels:generate -- --port <portId> [--level 3,5]` | Deterministicky vygeneruje úrovně přístavu podle BRIEF §5 (seed `(20261126 + číslo v kampani × 65537 + index kandidáta) >>> 0`, ústupky 1–4) a každou hned zapíše. Jednosměrky klade jen na cestu auta se směrovkou (rozhodnutí 4. 12. 2026). Dodávky (2 pole) rozmísťuje před auty: čelo na prvním volném poli zamíchaného pořadí, směr losem, a když záď za čelem nepadne do mřížky na volné pole, zkusí další směry po směru hodin, pak další volné pole; mřížka se vybírá podle počtu polí včetně zádí. Směrovky dává jen autům velikosti 1. Úroveň bez dodávek se losuje stejně jako dřív. |
| `npm run levels:verify` | Certifikace všech úrovní kampaně (řešič, metriky, pásmo, působení mechanik, jedinečný otisk, vlna P); zapíše `tools/report/levels.md`, při chybě skončí kódem 1. Krok CI. |
| `npm run levels:solution -- <číslo v kampani>` nebo `-- <portId> <n>` | Vypíše JSON pole ID aut: výherní pořadí bez pomůcek (první v lexikografickém pořadí ID). |

**Validace dodávky** (`validateLevel`): záď v mřížce (`cars[i] tail x,y is outside the grid`), obě pole bez jiného vozidla (`shares cell x,y with cars[j]`), závory a jednosměrky ani na záď (`cell x,y holds a car`), dodávka bez směrovky (`switches.i: car i is a van and cannot have a switch`).

**Výherní pořadí pro e2e:** `exploreLevel(level)` a `sampleOrder(exploration.root)` z `tools/solver/explore.ts` (Node, mimo bundle) dají totéž pořadí jako `levels:solution`; `null` znamená úroveň nad limitem stavů nebo bez řešení. V prohlížeči stačí `solve(rules, board, maxStates)` z `src/game/logic/solver.ts` (WP02), které vrací stejné první výherní pořadí. Ťukání na auta v tomto pořadí úroveň vyhraje bez pomůcek.

## Herní obrazovka (WP05)

**Vstupní bod:** `mountGameScreen(root, options, events): GameScreen` v `src/ui/game/screen.ts`. Obrazovka vykreslí jeden pokus do `root` (nahradí jeho obsah), tahy posílá logice (`exitCar`) a přehrává vrácené události. Meta, okna (nákup, výsledek, pauzové menu, nastavení) a navigace jsou na volajícím (WP06).

| Volba (`GameScreenOptions`) | Co to je |
|---|---|
| `port`, `level` | `Port` z obsahu a ověřená úroveň (`content.loadLevel`). Z `port` se kreslí kulisa a vylepšení. |
| `levelNumber` | Pořadové číslo v kampani (`campaignLevelNumber`): zobrazí se v horní liště a je seedem Zamíchat. |
| `spaceLimit` | `economy.attempt.spacePerAttempt`. |
| `language` | `'en' \| 'cs'`, texty z `game.*` v i18n. |
| `skin` | `{ look: SkinLook, gold: { trim, flag } \| null }`: vybavený vzhled trajektu (`ferrySkin` přístavu nebo `fleet.json`), `gold` pro zlatou variantu. Mění jen trup, pruh, kabinu, ornament a zlaté lemování. |
| `vehicleTypes` | Typ vozidla podle ID auta (`vehicleTypeFor` z meta); chybějící = `car` / `van` podle velikosti. Jen vzhled. |
| `upgrades` | ID koupených vylepšení přístavu; kreslí se jen ta. |
| `boosters` | `{ undo, shuffle, space }` → `{ gift, stock }`: dárky ze série a zásoba, jen pro počty na tlačítkách. |
| `coins` | Zůstatek mincí v horní liště (vpravo; vlevo název hry `common.gameTitle` a štítek úrovně). |
| `reducedMotion` | Volba hráče; systémové `prefers-reduced-motion` platí vždy. Pohyb je okamžitý, zvýraznění do 100 ms, pulzy stálé. |
| `lesson` | Výuka úrovně: `'direction'`, `'queue'`, `'lastSpace'` (úrovně 1–3 prvního přístavu) nebo mechanika (`Mechanic`) pro 1. úroveň přístavu s `newMechanic`; jinak `null`. |
| `remindPriority` | Při prvním souběhu stejné barvy (od úrovně 3; WP06 ho vypne, až byl vidět) jednou zapulzuje malé kulaté tlačítko, které vede do Rozpisu s vysvětlením „Napřed levá loď“ (v1.4: tip na hlavní obrazovce není). |

| Událost ven (`GameScreenEvents`, vše volitelné) | Kdy |
|---|---|
| `boosterRequested(id)` | Klepnutí na Zpět, Zamíchat (velká kulatá tlačítka) nebo +1 místo (v panelu malého kulatého tlačítka) (`'undo' \| 'shuffle' \| 'space'`), jen když to logika dovolí (jinak je tlačítko zakázané) a nic se nepřehrává. Volající zaplatí nebo otevře okno a pak zavolá příkaz. |
| `pauseRequested()` | Tlačítko pauzy nebo Esc (i během animace). Volající ukáže pauzové menu a zavolá `pause()`. |
| `scheduleOpened()` | Otevření Rozpisu (kreslí ho obrazovka; během něj je animace pozastavená, Esc a křížek ho zavřou). |
| `scheduleClosed()` | Zavření Rozpisu (křížek, Esc). Volající bere otevřený Rozpis jako přerušení hraní: mezi `scheduleOpened` a `scheduleClosed` posílá `gameplayStop` a nepočítá aktivní čas (doplněno ve WP08). |
| `exitAccepted(game)` | Přijatý výjezd, před animací (`markAttemptPlayed` po prvním). |
| `attemptEnded({ status, game })` | Výhra nebo prohra po doběhnutí animace. `game.peakOccupancy` a `game.acceptedExits` jsou pro `finishAttempt`. Po prohře může hra pokračovat přes `undo()`, `addSpace()` nebo `shuffle()`. |
| `feedback(event)` | Každá `GameEvent` ve chvíli, kdy začne její animace, a `{ type: 'rejected', rejection }` při odmítnutém klepnutí. Pro zvuk a vibrace (WP07); limit 2 lodních tónů za tah hlídá WP07. |

| Příkaz (`GameScreen`) | Co dělá |
|---|---|
| `game` | Aktuální `Game` (jen čtení). |
| `undo()`, `addSpace()` | Použije pomůcku a animuje ji; `false`, když to stav nedovolí nebo běží animace (pak neúčtovat). |
| `shuffle()` | Zamíchání ve workeru, po 2 000 ms se zruší. Vrací `'shuffled'` (jen tehdy účtovat), `'unsolvable'` (obrazovka ukáže tip), `'cancelled'`, `'unavailable'`, `'busy'`. |
| `restart()` | Nový pokus téže úrovně, i uprostřed animace; výukové značky se ukážou znovu. |
| `pause()`, `resume()` | Pozastaví a obnoví animace i vstup; přerušený pohyb po `resume()` dojede. |
| `setInputLocked(locked)` | Okno nebo reklama přes hru: klepnutí a tlačítka pomůcek nic nedělají. |
| `setBoosters(counts)`, `setCoins(coins)` | Nové počty po nákupu nebo použití; `setCoins` ukáže zůstatek hned. |
| `countCoins(coins)` | Zůstatek se v liště napočítá od zobrazeného k novému (`--motion-coins-count`, s pulzem mince), při omezeném pohybu hned. Běží i při pozastavené hře pod oknem. WP06 ho volá v `src/app/play.ts` hned při zobrazení okna výhry a po otevření truhly z něj. |
| `destroy()` | Zruší worker, posluchače a vyprázdní `root`. |

**Kulisa pro obrazovku Můj přístav (WP06):** `src/game/render/backdrop.ts` – `backdropSvg(port, { orientation, upgrades, imageUrl })` vrací SVG kulisy v souřadnicích obrázku (1024 × 1536 / 1536 × 1024) se zástupnou kresbou z `placeholderBg` nebo dodaným obrázkem a s koupenými vylepšeními; obrazovka Přístav ji může ukázat celou (`contain`). Dodané obrázky `ports/<id>/bg-portrait.webp` a `bg-landscape.webp` najde `backdropImageUrl(portId, orientation)` v `backdropImages.ts`.

**Rozložení (verze 1.4 po náčrtu 6, doplňky C a D, B2 a „nejplnější pruh“; předloha `docs/game/reference/pristav-uroven.png`, 941 × 1672):** `gameLayout(screen, parts)` v `src/game/render/layout.ts` (čistá funkce, unit testy v `render.test.ts`) vrátí `orientation` (`orientationOf`: na šířku je okno širší než vyšší), obdélník kulisy `stage` (`coverBox`, kulisa orientace okna přes celé okno jako `cover`; okno širší než 16 : 9 se rozloží jako okno 16 : 9 své výšky uprostřed a boky vyplní rozmazaná kopie, `fill`), odsazení horní lišty `topBar`, zóny `zones` (`sea`, `notes`, `queue`, `board`, `tools`) v CSS px, viditelné části obou trajektů `ferries`, políčko `cell`, parkoviště v perspektivě `plane` (`ParkingPlane`), hloubku zadní řady `cellDepth`, šířku auta na palubě `deckCar`, trajekt `ship` (`width`, `height`, `visible`) a průměr velkých kulatých tlačítek `button` (= max(44 px, `ROUND_BUTTON` 0,45 šířky trajektu)). `LayoutParts` = mřížka úrovně `grid`, mezera `cellGap`, okraj parkoviště `pad` (`--board-pad`), okraj fronty `queuePad` (`--queue-pad`), největší počet míst fronty `places`, přesah odznaků `badge` a nejmenší cíl `target`. Rampy vždy přistanou na hraně nábřeží kulisy (`QUAY_EDGE`: 617 z 1536 na výšku, 532 z 1024 na šířku).

- **Na výšku:** sloupec vysoký jako okno, nejvýš tak široký jako předloha (`COLUMN_ASPECT`), vystředěný. Záhlaví a trajekty leží v pásech výšky kulisy (`BANDS`: záhlaví 0–9 %, moře 9 % až hrana nábřeží); trajekt je `FERRY.width` šířky sloupce, středy ve `FERRY.column`, na užším sloupci (telefon) nejvýš `FERRY.widest`; vrchol spritu smí horní lišta oříznout nejvýš `HULL.crop`. Fronta P začíná na `BANDS.queue[0]` a je hluboká tak, aby čekající auto bylo velké jako auto podél řad v zadní řadě parkoviště (B1). Parkoviště je hned pod frontou a tlačítka hned pod parkovištěm, s mezerami předlohy (`GAPS.queue` = 38/1672 a `GAPS.tools` = 39,5/1672 výšky okna, mezera fronty se měří od namalovaných míst, tedy bez `queuePad`); co zbude, je dláždění pod tlačítky. Parkoviště je přes celý sloupec (o půl okraje dál než fronta a tlačítka), `cell` je jeho šířka bez okrajů a mezer / počet sloupců, nejvýš rozteč předlohy (`REFERENCE_PITCH`), u vysoké mřížky největší, jehož parkoviště se vejde mezi frontu a tlačítka. Tip a příliv (`notes`) leží přes vršek pásu trajektů pod lištou.
- **Na šířku (C, B2):** každá část má vlastní místo kulisy (`BACKDROP_ZONES.landscape`) a vlastní měřítko. Horní lišta leží přes moře vlevo nahoře a trajekty nezakrývá; trajekty vyplní moře pod lištou na výšku (nejvýš `FERRY.widest` jeho šířky každý, středy ve `FERRY.centres`) a nic se z nich neořízne. Fronta P leží hned pod hranou nábřeží vlevo, tlačítka vlevo dole. Parkoviště vyplní náměstí vpravo (zóna x 0,52–0,93, y 0,13–0,97 kulisy): `cell` je největší, jehož parkoviště s okraji `pad` se do náměstí vejde.
- **Okraje pro šipky (doplněk „nejplnější pruh“):** vzdálený a blízký okraj asfaltu (`plane.margin.far`, `near`) jsou hluboké `ARROW_ROOM` (0,159) políčka, aby se do nich vešla celá hlavička šipky vozidla na kraji mřížky. Políčko se kvůli nim nezmenšuje: spočítá se s okraji `pad` a okraje pak zaberou volné místo, na výšku dláždění pod tlačítky, na šířku okraj náměstí nad ním až k hornímu okraji okna; kde místo na výšku nebo na šířku zóny dojde, jsou užší, nejméně `pad`. Hlubší blízký okraj leží před počátkem roviny (`lift`, CSS `--plane-origin`), takže mřížku ani vozidla nezmenší; blízký okraj asfaltu je tím o `nearScale` širší a parkoviště s ním pořád vyplní šířku své zóny. Boční okraj je největší z `pad`, dosahu zásahu malých aut a zbytku šířky zóny; vzdálený okraj drží i dosah zásahu zadní řady.
- **Perspektiva:** parkoviště, fronta i paluby jsou roviny sklopené o `PLANE.tilt` v jedné perspektivě (`parkingPlane(cell, parts, room?, edge = pad)` → `perspective`, `slope`, `lift`, `raised`, `nearScale`, hloubky řad `rows`, okraje `margin`, `depth`, `height`, `width`, `farRow`, `rowScale`); zadní řada je o `PLANE.backRow` (10 %) menší, řada je na obrazovce `DEPTH` (0,88) své šířky hluboká. Stránka se nikdy neposouvá; lišta a popisky se na vysokých oknech zvětší (`--ui-scale`).

**Vozidla na parkovišti, ve frontě a na palubě (náčrt 6 schválen, bod 1):** auto stojí ve svém pruhu vzpřímeně (`standing(plane, cell, gap, [far, near], columns, way, aspect)` → obrázek, pata, zmenšení, stopa a pruh; `LANE`). Proti náčrtu 6 je o `LANE.grow` (18 %) větší: auto napříč řad si nechá délku náčrtu 6 a roste do výšky, auto podél řad roste o 18 % do šířky a do délky, jen kolik dovolí mezera předlohy mezi auty za sebou (`LANE.apart` = 31/227 rozteče). Sprite vyplní svůj obdélník (`object-fit: fill`), takže se mírně nerovnoměrně roztáhne. Čekající auto a auto na palubě mají stejný poměr (`carFat(plane, cell, gap)` → CSS `--car-fat`, `scale: var(--car-fat) 1`). Auto na palubě je `DECK_CAR` (63,5/313 × 1,21) šířky trajektu v rovině paluby, nejvýš polovina paluby bez mezery mezi místy (`deckCar`, CSS `--deck-car`); místa na palubě jsou od sebe `DECK_GAP` (polovina) mezery parkoviště (`--deck-gap`), takže vykreslené auto je o 15–20 % větší než v náčrtu 6 i na telefonu. Místa fronty: `queuePlace(queue, places, gap, pad, cell, plane)` → `{ width, height, size }` (`--place-w`, `--place-h`, `--queue-car`). Přes auto se nekreslí šipka ani barevná značka, jen plachta zakrytého auta a námraza zamrzlého auta (`.car-ice` s číslem zbývajících odjezdů `.ice-number`, události `thaw` a `iceCrack` ho snižují a led rozbijí, při omezeném pohybu hned); mechaniky auta jsou také v jeho `aria-label` a v `data-mechanic`. Auto na výhybce má místo bílé šipky ohnutou (`.switch-arrow`) a vedle ní na asfaltu bílé kolečko s číslem mola, jehož odjezdy ho otáčejí (`.switch-mark`, `data-mechanic="switches"`); kolečko leží ve volném políčku před autem vedle šipky; je-li políčko před autem obsazené nebo auto stojí na kraji, leží na konci cesty auta z mřížky v okraji a dláždění za ním (`data-switch-end`, `--end-d`, `--end-aside`, `--end-mark`, nejméně `--mechanic-mark-min`), kolečka na konci téže řady či sloupce stojí vedle sebe a kde se kolečko za krajní políčko nevejde, posune se podél kraje k nejbližší řadě nebo sloupci s místem, u plné strany do jejího vzdáleného rohu. Kolečko nepřekryje auto, loď, rampu ani tlačítko a nebere klepnutí (`pointer-events: none`), číslo mola je i v `aria-label` auta. Bílá šipka leží na asfaltu před autem: ve volném políčku celá, před obsazeným políčkem nebo na kraji mřížky v mezeře či okraji (`data-front` `free`, `gap`, `edge`), napřed hlavička a pak tolik dříku, kolik se vejde. Prostor šipky v mezeře a okraji (`--room-from`, `--room`) se po rozložení ještě zkrátí o to, oč obrázek auta stojícího svisle a posunutého k středu roviny sahá na obrazovce dál (`fitArrowRooms`), takže žádná šipka nepřekryje auto (`e2e/arrows.spec.ts`: všechny přístavy, 390 × 844, 432 × 768, 1920 × 1080). Pod 44 px má auto neviditelnou zásahovou plochu `tapReach(cellDepth, gap, 44)` (klepnutí vedle auta vezme nejbližší auto, přímé klepnutí má přednost, nejvýš do poloviny sousedního políčka) a parkoviště pro ni nechá kolem mřížky místo.

**Tlačítka a štítky:** Zpět a Zamíchat jsou velká kulatá (`.tool-round`, průměr `button`) jen s ikonou, název je v `aria-label` spolu se zásobou a dárky, počty jsou na odznacích. Malé kulaté tlačítko `[data-tool="more"]` („Další“, `aria-expanded`) otevře panel `.tool-panel` s `[data-tool="space"]` (+1 místo s počty) a `[data-tool="schedule"]` (Rozpis). Panel zavře opětovné klepnutí, klepnutí jinam, Esc (fokus zpět na malé tlačítko) a volba Rozpisu; po +1 místo zůstane otevřený. Hlavní obrazovka nemá boční čekající trajekty, štítky „Přednost/Poté“, text volných míst ani obsazenost; barva a obsazenost aktivní lodi jsou jen pro čtečky (`.ferry-info.visually-hidden`, `.queue-free.visually-hidden`), příští trajekty a vysvětlení přednosti jsou v Rozpisu. Kód dvojice (`.pair`) a obě kapacity přílivové lodi (`.tide-caps`, platná `data-valid`) jsou malé vedle rampy na straně dál od druhého mola (`.ferry-marks`, `aria-hidden`, čtečky je mají v `.ferry-info`). Pořadí: když mají obě aktivní lodě stejnou barvu a obě volné místo (`leftHasPriority`), pravá je ztlumená (`.ship[data-later]`, `--ferry-later`) a její rampu zavírá pruhovaná zábrana (`.ramp-barrier`), dokud nezačne nakládat; bez čísel a štítků, u různobarevných lodí nic. Mají-li obě aktivní lodě týž kód dvojice, spojuje jejich rampy namalovaná čára na asfaltu nábřeží (`.pair-line`, `data-mechanic="pairs"`, `aria-hidden`), jinak a při odplutí je skrytá; nepřekryje auta, frontu ani tlačítka. Lekce dvojic pulzuje kódy i čáru.

**Výzva k otočení (verze 1.3):** `mountRotatePrompt(container, t, changed)` v `src/ui/game/rotatePrompt.ts` ukáže přes celou obrazovku modální `dialog.rotate-prompt` (ikona a `game.rotate.prompt`), dokud platí `ROTATE_QUERY` = `(pointer: coarse) and (orientation: landscape) and (max-height: 499.98px)`; zavře ho jen otočení (Esc ne). Volá ho `startLevelPlay` (`src/app/play.ts`): úroveň pod výzvou stojí jako pod oknem (`pause()`, `setInputLocked(true)`), `active` je `false`, takže shell pošle `gameplayStop`; po otočení hra pokračuje a shell pošle `gameplayStart`, pokud ji nekryje okno (ruční pauza). Desktop s myší výzvu nedostane a platí tam rozložení pro nízká okna.

**Sprity:** `src/game/render/sprites/<typ>-<up|down|left>-<barva>.webp` (např. `car-up-b.webp`) a trupy `ferry-<1..5>.webp` a `ferry-<1..5>-<barva>.webp` (trup natřený barvou nákladu) z archů Petra, rozřezané skriptem `npm run art:sprites` (`tools/art/sprites.ts`, postup v `docs/ASSETS.md`). `sprites.ts` je najde přes `import.meta.glob` a nabízí `vehicleSprite(type, direction, color)`, která pro směr `N`, `E`, `S`, `W` vrátí `{ url, mirrored }` (`N` = `up`, `S` = `down`, `W` = `left`, `E` = `left` zrcadlený, `mirrored: true`), `hullSprite(n)` s URL trupu trajektu 1–5 (vzhled trajektu ho určuje polem `hullSprite`, výchozí 1) a `paintedHullSprite(n, barva)` s trupem natřeným barvou lodi. Chybějící sprite vrátí `undefined`, volající kreslí zástupný tvar; nový arch nepotřebuje změnu kódu. Čisté názvy a vyhledávání jsou v `spriteNames.ts` (použije je i skript a testy). Hra (WP14) vozidla nikdy neotáčí: na mřížce kreslí sprite podle šipky (východ zrcadlený `left`), směrovka při otočení vymění sprite; jedoucí vozidlo si sprite nechá a ve frontě se ukáže čekající (velikost 1 `up` čelem k trajektům, dodávka `left` přes svá 2 místa). Vozidlo velikosti 2 vyplní obě svá pole. Zakryté auto je bílý sprite v šedé pod plachtou. Přes sprite se kreslí jen plachta a námraza ledu (v1.4). Trajekt je natřený sprite trupu vybaveného vzhledu v barvě lodi (bez něj nenatřený trup), asi 300 × 496, příď nahoře, otevřená záď dole (`HULL` v `layout.ts`: poměr, paluba mezi zábradlím, záď). Rampa je Petrův obrázek RAMP-3D (`--ramp-3d`) zavěšený od zádi dolů na hranu nábřeží; její šedá deska bere barvu lodi (`.ramp-plate`) a šipky se na ni kreslí v kódu. Paluba je vždy pevná mřížka 2 × 2 míst velikosti auta (`deckPlaces(capacity, sizes)` v `src/game/render/deck.ts` → `DeckPlace { column, row, rows, vehicle, open }`, unit testy; rozhodnutí „místa na palubách“ v `docs/decisions/LOG.md`): otevřeno je přesně `capacity` míst po sloupcích od přídě (levé u přídě, levé u zádi, pravé u přídě, pravé u zádi; rozhodnutí „pořadí otevřených míst na palubě“), zbylá jsou zavřená a nikdy se neobsadí ani neotevřou (`.deck-unit[data-closed]`, ztmavená `--deck-closed` a šrafovaná `--deck-closed-hatch`, bez ikony). Vozidlo velikosti 2 zabere obě místa jednoho otevřeného sloupce za sebou a kreslí se jako jeden sprite (`data-span="2"`); vozidla velikosti 2 dostanou otevřené sloupce první zleva, auta zbylá otevřená místa v tomtéž pořadí, za nimi následují volná otevřená místa. Každé místo má bílou namalovanou čáru (`--deck-line`, nejméně `--deck-line-min`, poměřená k `--deck-car`), otevřené prázdné místo bílou ikonu auta (`--deck-mark`). Naložené vozidlo stojí uprostřed svého místa jako sprite `up` svého typu v barvě lodi, široké `--deck-car`. Rampa, paluba i štítek jsou uvnitř `.ship-wrap` a odplouvají s lodí. Vzhled přes trup dodá jen vlaječka na přední stěně můstku mezi záchrannými kruhy, pod oříznutým vrcholem (`ferrySkinOverlaySvg`, barvy kabiny a pruhu s ornamentem); zlatá varianta má zlatou vlaječku a zlatý lem kolem trupu. Parkoviště je asfalt v perspektivě, nahoře širší (`ASPHALT`, `asphaltSpread`) a do dláždění rozmazaný, s vnější bílou čarou kolem mřížky a bílými čarami pruhů podél vozidel; prázdné pole je jen asfalt. Fronta P je řada velkých bílých rámečků míst s „P“ na dláždění pod nábřežím. Barvy jen z `tokens.css` (`--asphalt`, `--paint-line`).

**Spuštění:** obrazovku spouští jen shell (`src/app/play.ts`) přes mapu nebo úvod; dočasné routy `#/play` a `#/fixture` už neexistují. Fixtury `src/ui/game/fixtures.ts` zůstaly jen pro unit testy (`game.test.ts`); rozložení se v e2e ověřuje na skutečné poslední úrovni kampaně.

**Ovládání a přístupnost:** auta jsou tlačítka s popiskem (vozidlo, barva, směr, ×2, směrovka, led, „může vyjet“/„zablokované“, u plachty „Zakryté auto“). Mřížka je jedna zastávka Tabu (roving tabindex), šipky vybírají nejbližší auto v daném směru (shoda → nižší ID; u dodávky se počítají obě její pole, cíl musí mít pole dál v daném směru než všechna pole vybraného vozidla), Enter/mezerník vyjede, při zaměření se zvýrazní rampa, která by auto přijala. Stav pro testy: `section.game[data-phase="playing|won|lost"]`, `[data-busy]` během animace, `[data-paused]`.

## Shell (WP06)

**Vstupní bod:** `startApp(root, { content, platform, clock, browserLanguage, hooks }): Shell` v `src/app/app.ts`, volá ho `src/main.ts` po načtení obsahu (`loadGameContent`) a obrázku úvodu. Shell otevře `openMetaSession`, ukáže úvod a po něm okna příchodu (oznámení o nečitelném profilu, přihlašovací odměna, truhly, novinky), pak zavolá `platform.loadingFinished()`. Všechny obrazovky jsou `<dialog>` v zásobníku nad základem (úvod nebo úroveň): křížek i Esc zavřou okno, Domů vede na úvod, fokus se vrací na prvek, který okno otevřel. Okno nad úrovní ji pozastaví a zamkne vstup; `gameplayStart`/`gameplayStop` volá shell podle toho, jestli se úroveň opravdu hraje.

**Pořadí oken (revize 4. 12. 2026):** nikdy dvě okna přes sebe. Okna, která přicházejí sama (výsledek výhry i prohry, truhly, novinky, představení funkcí, okna příchodu na úvod, varování o neuloženém postupu), jdou přes `shell.runSteps(steps)`: krok začne, až skončí předchozí a není otevřené žádné okno (stránka jako mapa nebo Můj přístav okno není). Navigace (úvod, mapa, přeplavba, úroveň) nespuštěné kroky zahodí; nevyzvednuté truhly a novinky (`queueUnlocks`, `unlockStep`) pak počkají na úvod. Přímo přes okno se otevírají jen okna vyvolaná z něj: potvrzení (`confirm-*`), Nastavení z pauzy, nákup pomůcky a oznámení o nedostupném videu. Po výhře je vidět jen okno výsledku; po jeho zavření (Další, Zopakovat, Domů i křížek) následují truhly, odemčená vozidla a vzhledy, představení funkcí, razítko a nakonec zvolená cesta přes `leaveResult` (průběžná reklama, pak další úroveň, mapa, přeplavba nebo úvod).

**Platforma:** `src/main.ts` předá adaptér z `createPlatform` (WP07), viz „Integrace (WP08)“.

**Kam připojit reklamy (WP08):**
- Průběžná reklama: `shell.leaveResult(go)` v `src/app/app.ts`. Každý odchod z okna výhry nebo prohry (další úroveň, znovu, úrovně, úvod, křížek) jde tudy; WP08 tam doplní `shouldRequestInterstitial`, `session.interstitialRequested` a `platform.commercialBreak()` se zamčeným vstupem a pak zavolá `go()`.
- Video: `shell.requestVideo(placement, sourceId)` vrací `true` jen při `completed`; během žádosti je `root.inert`, chyba ukáže oznámení. Tlačítka videa se ukážou jen při `shell.videoAvailable()` (`rewardedAvailable() && !adsBlocked()`), takže s lokálním adaptérem nejsou vidět. Umístění: `continue` a `booster` (`src/app/play.ts`), `chest` a `login` (zdvojení odměny, `src/ui/rewards.ts`).
- `onAdPlayback`: shell při `started` zamkne vstup (`inert`), pozastaví úroveň a hlásí `gameplayStop`.

**Kam připojit zvuk (WP07/WP08):** `hooks` z `AppHooks` – `feedback(event)` dostává všechny události herní obrazovky (`ScreenFeedback`), `settingsChanged(settings)` při startu a po každé změně zvuku, hudby nebo vibrací v Nastavení, `sceneChanged('menu' | 'game')` pro hudbu menu a hry.

**Hodiny:** `appClock` v `src/app/clock.ts`. Ve vývojovém serveru a v testech (`import.meta.env.DEV` nebo `MODE === 'test'`) parametr `?now=<ISO čas>` zastaví hodiny na daném okamžiku; v produkčním buildu se ignoruje a platí systémový čas.

**Testovací profil:** před načtením stránky zapsat JSON profilu (`Profile` z `src/game/meta/types.ts`) do `localStorage` pod klíč `dockside-jam.profile.v1` a otevřít `/?now=<ISO čas>`. Hotové profily a navigace jsou v `e2e/shell-helpers.ts`: `newTestProfile()`, `playerProfile(won, changes)` (vyhrané úrovně 1–`won` prvního přístavu, všechna představení viděná, dnešní přihlašovací odměna vybraná), `wins(portId, from, to, stars)`, `openWith(page, profile)`, `openLevel(page, portId, n)`, `serveLevel(page, n, level)` (podstrčí úroveň, např. prohratelnou `LOSABLE_LEVEL`).

**Stav pro testy:** `main.home[data-state="ready"]`, okna `dialog.window[data-window="<název>"]` (`map`, `levels`, `harbour`, `logbook`, `daily`, `weekly`, `chest`, `login`, `unlock`, `voyage`, `win`, `loss`, `booster`, `pause`, `settings`, `notice`, `load-error`, `confirm-upgrade`, `confirm-skin`, `confirm-leave`, `confirm-restart`), křížek `.window-close`, Domů `.window-home`. Dočasné routy `#/play` a `#/fixture` už neexistují.

## Integrace (WP08)

**Start (`src/main.ts`):** načte obsah, `createPlatform({ language, search })` (adaptér podle `VITE_PLATFORM`), `createFeedback({ platform, settings })` a `startApp(...)` s háčky `settingsChanged` → `feedback.setSettings`, `feedback` → `feedback.game`, `cue` → `feedback.cue`, `sceneChanged('menu' | 'game')` → `playMusic('menu' | 'gameplay')`. Hudba se začne stahovat po zobrazení úvodu a události `load` (obrázky úvodu mají přednost) a jen když je zapnutá; po zapnutí v Nastavení se stáhne dodatečně.

**Shell (`src/app/app.ts`):**
- `startApp` volá `platform.init()` bez čekání; po jeho vyřešení `loadingFinished()` (dřív adaptér SDK nevolá, signál by se ztratil) a obnoví otevřená okna (přihlašovací odměna, truhla), aby ukázala tlačítko videa, pokud ho portál dovolí.
- `leaveResult(go)`: `shouldRequestInterstitial(profile, content)` → `session.interstitialRequested()` → `platform.commercialBreak()` se zamčeným vstupem (`root.inert`), pak `go()`. Výsledek s odměnami je vidět před reklamou; s `noAds`, před první výhrou úrovně `ads.interstitialFromLevel` a v pokusu se nežádá.
- Zámek vstupu: `root.inert` platí, dokud běží reklama (`onAdPlayback`) nebo je otevřená žádost o reklamu (průběžnou i odměňovanou). Protože Esc se k modálnímu oknu dostane i přes `inert`, `open()` po tu dobu ignoruje křížek, Esc i Domů všech oken.
- Otevřený Rozpis herní obrazovky je přerušení jako okno: `gameplayStop` a aktivní čas stojí.
- `gameplayStart`/`gameplayStop` podle toho, jestli se úroveň opravdu hraje (žádné okno, žádná reklama); duplicitní přechody slučuje shell i adaptér.
- `Shell.cue(cue)` a `Shell.track(name, fields)` pro obrazovky mimo hru.

**Odměňovaná videa:** `shell.requestVideo(placement, sourceId)` vrací `true` jen při `completed`. Pokračování a booster (`src/app/play.ts`) použijí pomůcku na obrazovce (meta se nevolá, BRIEF §3), truhla a přihlášení (`src/ui/rewards.ts`) `collectChest(sourceId, true)` / `claimLogin(true)` přes `applyGrant` s `sourceId` truhly nebo dne, takže druhé připsání nic nezmění. Přeskočení, chyba, `busy` a `unavailable` nic nepřipíšou; chyba ukáže okno `notice`.

**Zvukové chvíle mimo hru (`cue`):** otevření truhly a vybrání přihlašovací odměny `chestOpen`, razítko z výhry `stamp`, okno Nové (vozidlo, vzhled, razítko) a koupený vzhled `unlock`, vylepšení `upgrade`, změna série `streakUp`/`streakLost`, přeplavba `portChange`. Výhra a prohra jdou z herní obrazovky.

**Měření (`track`, BRIEF §13):**

| Událost | Kde | Pole |
|---|---|---|
| `level_start`, `level_retry`, `level_win`, `level_loss`, `level_exit` | `play.ts`, `app.ts` | `level` (`<portId>:<n>`), `attempt` (pořadí v relaci), `activeMs` (čas aktivního hraní bez oken a reklam), `queuePeak`, `boosters`, `stars`, `reason` |
| `schedule_open`, `tutorial_hint`, `booster_used` | `play.ts` | `level`, `hint`, `booster`, `payment` (`gift`/`stock`/`coins`/`video`) |
| `ad_request`, `ad_outcome`, `ad_reward` | `app.ts` | `kind` (`interstitial`/`rewarded`), `placement` (`between`/`continue`/`booster`/`chest`/`login`), `level`, `outcome` |
| `streak_changed`, `chest_created`, `daily_reward`, `weekly_progress`, `weekly_done`, `stamp_earned`, `vehicle_unlocked`, `skin_unlocked`, `port_unlocked` | `play.ts` (z `WinSummary`) | herní ID a množství |
| `chest_opened`, `login_reward`, `upgrade_bought`, `skin_unlocked`, `skin_equipped` | `rewards.ts`, `harbour.ts`, `logbook.ts` | herní ID, `doubled` |

`offer_granted` se v1 neposílá (nákupy jsou skryté, `applyOffer` nikdo nevolá).

**Diagnostika pro e2e:** ve vývojovém serveru a testovacím buildu `window.docksideDiagnostics` = `{ audio(): AudioState, platform: LocalDiagnostics | null }`; čtou je `audioState(page)` a `platformLog(page)` v `e2e/shell-helpers.ts`. Produkční build ho nemá.

**E2E podle BRIEF §15:** bod 3 `e2e/added-port.spec.ts` (kopie projektu s 25. přístavem jen jako složka a záznam v kampani, vlastní dev server na `E2E_PORT + 20`), bod 4 a 12 `e2e/campaign.spec.ts` (úroveň 480 na 320 × 568 a 568 × 320; dohrání podle `npm run levels:solution -- 480`), bod 4 rozložení také `e2e/game-screen.spec.ts`, bod 8 `e2e/ads.spec.ts`, bod 9 `e2e/audio.spec.ts`, bod 10 `e2e/navigation.spec.ts` (doplněk k `shell.spec.ts`). Přidaný přístav nese úrovně zkopírované z posledního přístavu, protože obsah vyžaduje všechny úrovně (`requireAllLevels`).

**Velikost a start (BRIEF §14):** `node e2e/measure.ts` postaví build pro Pages, spustí `vite preview` na `E2E_PORT + 30` a třikrát změří studený start v Chromiu (10 Mb/s, RTT 150 ms, CPU 4×, bez cache) do chvíle, kdy jde stisknout hlavní tlačítko; pak postaví `poki` a `crazygames` a ověří, že každý obsahuje jen svůj adaptér. Naměřeno 4. 12. 2026 (macOS, všech 480 úrovní z WP04):

| Měření | Výsledek | Limit |
|---|---|---|
| Úvod stažený do aktivního hlavního tlačítka, gzip, bez hudby a obrázků | 82,2 kB (4 soubory) | 750 kB |
| Build bez hudby a obrázků | 547,1 kB (gzip 223,5 kB) | 3 MB |
| Studený start do aktivního hlavního tlačítka (medián ze 3) | 0,99 s | 3 s |
| Build `poki` / `crazygames` | jen vlastní SDK, bez cizího a bez lokálního adaptéru | jen vlastní |

Měření běží na počítači s emulací sítě a CPU, ne na skutečném mobilu.
