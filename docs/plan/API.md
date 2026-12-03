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

## Meta (WP03)

## Herní obrazovka (WP05)
