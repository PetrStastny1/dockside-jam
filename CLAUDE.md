# Dockside Jam · Přístav

Obecná pravidla jsou v globálním `~/.claude/rules/agent-kit.md`. Tady je jen to, co platí pro tento projekt. Když se pravidla liší, platí tento soubor.

## O projektu

- Klient: Petr (vlastní webová hra pro CrazyGames a Poki, testovací náhled na GitHub Pages).
- Co aplikace dělá: logická HTML5 hra. Hráč uvolňuje barevná auta z parkoviště po šipkách na dva trajekty s pevnými jízdními řády a hlídá, aby se nezaplnilo 5 čekacích míst. Kampaň vede přes 24 evropských přístavů po 20 úrovních, k tomu meta vrstva (série, truhly, úkoly, sbírky, vylepšení přístavu) a reklamy přes adaptér portálu.
- Uživatelé: hráči krátkých logických sezení (2–10 minut), mobil, tablet i desktop, na výšku i na šířku, angličtina a čeština.
- Zdroj pravdy o hře: `docs/game/BRIEF.md`. Plán stavby, balíčky a hranice: `docs/plan/PLAN.md`. Rozhraní mezi balíčky: `docs/plan/API.md`. Rozhodnutí: `docs/decisions/`.

## Stack

Podrobně v `docs/decisions/0001-stack.md`.

- TypeScript + Vite, HTML DOM/CSS bez herního enginu, statický build bez backendu a databáze.
- Testy: `node --test` nad `.ts`, e2e Playwright.
- Node: verze v `.nvmrc`

## Příkazy

```bash
npm ci                   # instalace
npm run dev              # vývoj
npm run lint             # oxlint --deny-warnings
npm run typecheck
npm test                 # node --test src/**/*.test.ts tools/**/*.test.ts
npm run build            # build pro GitHub Pages (base /dockside-jam/)
npm run build:poki       # portálové buildy (VITE_PLATFORM, relativní base)
npm run build:crazygames
E2E_PORT=43401 npm run test:e2e
```

Každý worktree a každý souběžný běh e2e má vlastní `E2E_PORT`. Firefox smoke běží jen s `E2E_FIREFOX=1` (CI).

## Struktura

- `src/content/`: data kampaně (`campaign.json`, `ports/<portId>/port.json`, později `levels/NN.json`, `economy.json`, `bands.json`, `fleet.json`), načítání přes `import.meta.glob` (`index.ts`, `load.ts`) a validace schémat (`validate.ts`).
- `src/game/logic/`: čistá deterministická pravidla tahu, kaskád, výhry a prohry, pomůcek a řešič pro běh hry (WP02).
- `src/game/meta/`: profil `dockside-jam.profile.v1`, `applyGrant`, ekonomika, série, truhly, úkoly, sbírky, vylepšení (WP03).
- `src/game/render/`, `src/ui/game/`: herní obrazovka (WP05). `src/ui/` mimo `game/` a `src/app/`: ostatní obrazovky a navigace (WP06).
- `src/game/feedback/`: zvuk, hudba a vibrace (WP07).
- `src/platform/`: adaptéry lokální, Poki a CrazyGames (WP07). Volání SDK jen tady.
- `src/i18n/`: `en.json`, `cs.json` a funkce pro texty.
- `src/styles/tokens.css`: jediný zdroj barev, písma, mezer a časů pohybu.
- `tools/`: řešič, generátor a report úrovní (WP04), simulace ekonomiky (WP03).
- `e2e/`: Playwright testy.

## Kontrakty a kdo je mění

| Soubor | Vlastník |
|---|---|
| `src/content/types.ts` | WP01 |
| `src/platform/types.ts` | WP01 |
| `src/game/logic/types.ts` | WP02 |
| `src/game/meta/types.ts` | WP03 |
| `docs/plan/API.md` | každý vlastník jen svou sekci |

- `src/i18n/en.json` a `cs.json`: každý balíček přidává klíče jen do svého jmenného prostoru (`common`, `content` WP01; `game` WP02 a WP05; `shell` WP03 a WP06; `platform` WP07). Oba soubory musí mít stejné klíče.
- Sdílenou konfiguraci (`package.json`, `.github/`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json`) mění jen WP01. WP04 smí přidat skripty `levels:*` a krok `levels:verify` do CI, WP07 a WP08 skript nebo krok buildu, pokud ho výslovně potřebují (uvést ve zprávě).
- Když kontrakt nestačí, balíček se zastaví a vrátí manažerovi, co chybí. Kontrakt sám nemění.

## Referenční moduly

- `src/content/load.ts`: načtení dat z modulů `import.meta.glob`, přidání přístavu bez změny kódu, chyby sebrané do jedné výjimky.
- `src/content/validate.ts`: validace na hranici aplikace, srozumitelné chyby s cestou k hodnotě, uvnitř už se datům věří.
- `src/content/content.test.ts`: testy přes skutečná data na disku a fixtury, přesné očekávané chyby.
- `src/i18n/index.ts`: typované klíče textů, volba jazyka bez přístupu k `navigator` uvnitř funkce.

## Doménová pravidla

- Žádná čísla ekonomiky, názvy přístavů, ceny ani počet úrovní či hvězd v kódu. Čísla jsou v `economy.json` a `bands.json`, přístavy v `campaign.json` a `port.json`, počet úrovní přístavu je délka rytmu v `bands.json`, součty se počítají z kampaně.
- `campaign.json` se jen prodlužuje na konci, existující přístavy se nepřesouvají ani nemažou (pořadová čísla úrovní a seedy jsou stálé). Jedinou výjimkou bylo jednorázové přeuspořádání kampaně před prvním vydáním na Petrův pokyn 4. 12. 2026. Profil indexuje přístavy podle `id`.
- Logika (`src/game/logic`, `src/game/meta`, `tools`) nesahá na DOM, `Date.now()`, `Math.random()` ani úložiště. Čas přichází z jediného nastavitelného zdroje, náhoda jen ze seedovaného xorshift32, ID se předávají.
- Kód zná jen sadu mechanik `vans`, `gates`, `switches`, `pairs`, `tarp`, `ice`, `tide`, `oneway`; která mechanika je v přístavu, určuje `port.json`.
- Každá odměna jde přes `applyGrant` s jedinečným `sourceId`, druhé připsání nic nezmění.
- Hra volá jen rozhraní `src/platform/types.ts`, nikdy SDK přímo. Odměnu za video dává jen výsledek `completed`, a to jednou.
- Texty hráči jen z `src/i18n` nebo z `LocalizedText` v datech, nikdy natvrdo v kódu. Názvy přístavů, vylepšení a vzhledů jsou v datech.
- Barvy, písmo, mezery a časy animací jen z `src/styles/tokens.css`. Hra má vlastní přístavní styl podle BRIEF §9, ne výchozí styl Apple. Cíle nejméně 44 × 44 CSS px, při `prefers-reduced-motion` okamžitá změna nebo přechod do 100 ms.

## Prostředí a testovací data

- Databáze ani uživatelé nejsou. Postup hráče je jen v `localStorage`.
- Testovací náhled: GitHub Pages `https://petrstastny1.github.io/dockside-jam/` (push do `main` a `release/**`).
- Produkce: nahrání na CrazyGames a Poki dělá Petr. Agent na ni nesahá.

## Opakované připomínky z review

Sem zapisuj pravidla, která reviewer vytkl víc než jednou:

- 
