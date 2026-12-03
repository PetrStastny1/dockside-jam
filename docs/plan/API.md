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

**Kontrakt:** `src/game/meta/types.ts` (`Profile` = `dockside-jam.profile.v1`, `AttemptResult`, `WinSummary`, `Chest`, `Clock`, `BoosterUse`, `PurchaseOutcome`, `IntroId`). `Grant` je v `src/content/types.ts`. Modul je čistý: nesahá na DOM, `Date.now()` ani `localStorage`, obsah (`Content`) a čas dostává.

**Vstupní bod pro UI:** `openMetaSession({ content, store, clock })` v `session.ts`. Načte profil z `store` (`PlatformAdapter.store`), otevřený pokus z minula vyhodnotí jako opuštění a drží profil v paměti. Každá akce změní kopii profilu a uloží ji jako jednu transakci; akce, která vyhodí výjimku, profil nezmění. Vrací `{ result, saved }`; `saved: false` (a `session.saveFailed`) znamená, že změna je jen v paměti a UI má ukázat `shell.meta.saveFailed`. `session.loadProblem`: `'unreadable' | 'newer' | 'storageUnavailable' | null` (hra jede na novém profilu, text `shell.meta.loadFailed`).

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

## Herní obrazovka (WP05)
