# Rozhraní mezi balíčky

Kontrakty jsou v kódu, tady je jejich popis a vstupní body. Každý vlastník mění jen svou sekci; konflikty při merge řeší manažer sloučením.

## Obsah (WP01)

**Kontrakt:** `src/content/types.ts`. Data: `src/content/campaign.json`, `src/content/ports/<portId>/port.json`, `economy.json`, `bands.json`, `fleet.json`. Úrovně přibudou jako `src/content/ports/<portId>/levels/01.json … 20.json` (WP04).

**Vstupní body**

| Funkce | Kde | Co dělá |
|---|---|---|
| `loadGameContent(): Content` | `src/content/index.ts` | V prohlížeči najde přístavy a úrovně přes `import.meta.glob`, ověří všechna data a vrátí `Content`. Při chybě vyhodí `ContentError` se seznamem `problems`. |
| `loadContent(modules, { requireAllLevels })` | `src/content/load.ts` | Totéž nad předanými moduly (klíče jako z `import.meta.glob`, např. `./ports/rovinj/port.json`). Pro testy a fixtury (16. přístav). `requireAllLevels: true` vyžaduje u každého přístavu úroveň na každé pozici rytmu; zapne ho WP04 v `index.ts`. |
| `content.loadLevel(portId, n): Promise<Level>` | `Content` | Líně načte úroveň `n` (1-based v přístavu), ověří ji schématem i proti `port.json` (přesná paleta tieru, jen mechaniky přístavu). |
| `levelKey(portId, n)` | `load.ts` | Klíč úrovně v profilu a v `sourceId`: `<portId>:<n>`. |
| `campaignLevelNumber(content, portId, n)` | `load.ts` | Pořadové číslo v kampani `(index − 1) × levelsPerPort + n`. |
| `tierAt(bands, port, n)` | `load.ts` | Tier pozice podle rytmu z `bands.json`; výuka v přístavu bez `newMechanic` je oddech (kromě pásma s vlastním rytmem, Rovinj). |
| `validateLevel(level, label, { port }?)` | `src/content/validate.ts` | Schéma úrovně podle BRIEF §5, vrací seznam chyb. S kontextem i paleta a mechaniky. Pro generátor a `levels:verify`. |
| `validatePort`, `validateEconomy`, `validateBands`, `validateFleet`, `validateCampaign` | `validate.ts` | Schémata ostatních souborů. |

**Pravidla dat**

- `Content.ports` je v pořadí `campaign.json`, `index` počítá od 1. Počet úrovní přístavu je `content.levelsPerPort` (délka rytmu v `bands.json`), nikde v kódu není 20, 300 ani 900.
- `economy.json`: částky s příponou `F` (`coinsF`, `priceF`, `pricesF`) se násobí `F = 1 + portFactor.perPort × (index − 1)` a zaokrouhlují na `portFactor.roundTo`. `boosterPrices` se nenásobí. Placené nabídky `offers` mají `visible: false` a `price: null`.
- `bands.json`: `rhythm` (tier každé pozice), `bands.<p1|early|mid|late>.tiers.<tier>` s rozsahy `k`, `p`, `cars` (včetně hranic, chybějící hranice je otevřená) a `minSolutions`, `mechanicKinds` (k pro výběr druhů mechanik) a `mechanicCounts` (počet prvků mechaniky podle tieru).
- `fleet.json`: vzhledy trajektů mimo přístavy (výchozí, Kapitánský z přihlášení, skrytá Zlatá linka ze startovací nabídky). ID vzhledů jsou jedinečná napříč `fleet.json` a `ferrySkin` všech přístavů.
- Barvy aut a jejich symboly: `COLOR_IDS` v `types.ts`, CSS proměnné `--car-<id>` a `--car-<id>-symbol` v `src/styles/tokens.css`, názvy v i18n `content.colors.<id>`. Typy vozidel: `economy.vehicles`, názvy `content.vehicles.<id>`.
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

Lokální úložiště: `createLocalStore(storage = localStorage)` v `src/platform/localStore.ts`.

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
| `shuffle(game)`, `canShuffle(game)` | Zamíchat ve hře nebo při prohře `noExit`. Obsazená pole seřazená po řádcích, seed `(20261126 + levelNumber * 65537 + acceptedExits * 257 + appliedShuffles) >>> 0` (nula → 1), každý ze 64 pokusů je nový Fisher–Yates původního rozložení z pokračujícího proudu `xorshift32` (`j = next() % (i + 1)` od konce). Pokus se stejným rozložením se počítá. Bere první odlišné rozložení, které `solve` vyhraje při stávající kapacitě do 5 000 stavů. Úspěch: `{ ok: true, game, events, moves }`, `appliedShuffles + 1`, prázdná historie. Jinak `{ ok: false, reason: 'unavailable' | 'unsolvable' }` a volající ponechá původní hru. Worker a zrušení po 2 000 ms jsou na volajícím. |

**Dotazy pro obrazovku** (`game.ts`): `legalExits(game)` (vzestupně podle ID, po konci pokusu prázdné), `exitBlocker(game, carId)` (první překážka bez ohledu na stav pokusu, `null` = volno), `arrowOf` (směr šipky po otočení), `iceLeft`, `gateOpen(game, gateIndex)`, `isCovered` (plachta ještě neodhalená), `queueOccupancy` (`used`, `capacity`, `free`), `berthView(game, berth)` (aktivní loď, její kapacita určená při připlutí, obsazenost, `waitingForPartner`, zbytek rozpisu), `leftHasPriority` (značky „Přednost“/„Poté“), `rampFor(game, carId)` (molo, které by auto teď přijalo, levé první), `tideState` (fáze, odjezdy, `untilChange`, bez přílivu `null`). Pole `game.acceptedExits` a `game.peakOccupancy` (nejvyšší obsazenost fronty po ustálení tahu, pro hvězdy) čte meta.

**Události** (`GameEvent`, v pořadí animace): `exit` (pole, směr, `path` k okraji, `edge` za okrajem, `slot` = první jednotka ve frontě) → opakovaně `board` (`slot` ve frontě, molo, loď, `deckSlot`) a `depart` (jedna loď nebo dvojice s `pair`) a po každém odjezdu `gate`, `turn`, `thaw`/`iceCrack`, `tide` (změna fáze), pak `arrive` (kapacita platná do odjezdu, `tide: 'high' | 'low' | null`) nebo `scheduleComplete` pro každé odplulé molo; nakonec `reveal` odkrytých plachet a `win` nebo `lose` s důvodem. `undo` a `shuffle` vracejí jen případné `reveal`.

**Stav a prohra** (`GameStatus`): `playing`, `won`, `lost` s `reason`. `queueFull`, když mřížka není prázdná a fronta je plná, nebo auto s volnou cestou se do zbylých míst nevejde (dodávka při 1 volném místě); má přednost před `noExit`. `noExit` při prázdné mřížce s neodplutými loděmi nebo frontou a při chybějícím legálním výjezdu. Odmítnutí výjezdu (`ExitRejection`): `notPlaying`, `notOnGrid`, `ice` (`remaining`), `car`, `gate`, `oneway` (první na cestě), `queue` (`free`, `needed`); kontroluje se v tomto pořadí.

**Pravidla pro řešiče a nástroje (`rules.ts`, `solver.ts`)** – jediné místo pravidel tahu, WP04 nad nimi počítá metriky bez duplikace:

| Funkce | Co dělá |
|---|---|
| `compileRules(level)`, `startBoard(rules, level)` | Statická pravidla úrovně a počáteční deska (`queueCapacity` 5). |
| `legalExits(rules, board)`, `exitObstacle(rules, board, carId)` | Legální výjezdy vzestupně; první překážka. |
| `applyExit(rules, board, carId, emit?)` | Kroky 1–3 pro legální výjezd, vrací ustálenou desku; `emit` dostává události (řešič ho vynechá). |
| `outcome(rules, board)` | Krok 4 nad ustálenou deskou. |
| `stateKey(rules, board)` | Klíč stavu podle BRIEF §5: auta na mřížce, pořadí fronty, indexy rozpisů, obsazené jednotky palub, u `tide` kapacity aktivních lodí. Platí v rámci jednoho rozložení. |
| `solve(rules, board, maxStates)` | Řešitelnost bez pomůcek: `win` s prvním výherním pořadím ID v lexikografickém pořadí, `none`, nebo `limit` po vyčerpání stavů; `visited` = rozbalené stavy. |
| `xorshift32(seed)`, `fisherYates(items, next)` (`random.ts`) | Sdílená náhoda pro Zamíchat a generátor. |

Ověření: vyčerpávající průchod nad `applyExit`/`stateKey` dává u pevných úrovní z `PROTOTYPE.md` přesně tabulku „Ověření řešičem“ (počet řešení, P, K, navštívené stavy, minimum maxima fronty) i srovnání kapacit 4/5/6 (`prototype.test.ts`).

## Meta (WP03)

## Herní obrazovka (WP05)
