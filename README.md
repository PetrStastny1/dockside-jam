# Dockside Jam

HTML5 logická hra: uvolňuj barevná auta po šipkách na dva trajekty s pevnými jízdními řády, ať se mezi odjezdy nezaplní pět čekacích míst, a pluj přes 15 evropských přístavů. Zadání je v [docs/game/BRIEF.md](docs/game/BRIEF.md), plán stavby v [docs/plan/PLAN.md](docs/plan/PLAN.md), rozhraní mezi částmi v [docs/plan/API.md](docs/plan/API.md) a rozhodnutí v [docs/decisions/](docs/decisions/).

## Spuštění od nuly

Potřebuješ Node.js podle `.nvmrc` (26.14.0; testy fungují i s 22.18+) a npm.

```bash
nvm use                # nebo jiná instalace Node podle .nvmrc
npm ci
npm run dev            # http://localhost:5173
```

## Kontroly

```bash
npm run lint
npm run typecheck
npm test               # unit testy a validace obsahu (node --test)
npm run build          # build pro GitHub Pages (base /dockside-jam/)
npm run build:poki     # portálové buildy s relativní cestou
npm run build:crazygames
npx playwright install chromium
E2E_PORT=43401 npm run test:e2e
```

Snímky všech hlavních obrazovek pro kontrolu vzhledu (6 obrazovek × 5 rozlišení, česky, do `docs/design/release/`) pořídí `SCREENS=1 E2E_PORT=43401 npx playwright test e2e/release-screens.spec.ts`; bez `SCREENS` se spec přeskočí.

Playwright si sám spustí dev server na `E2E_PORT`. Firefox smoke (`e2e/firefox-smoke.spec.ts`) se přidá proměnnou `E2E_FIREFOX=1`, kterou nastavuje CI: `npx playwright install firefox && E2E_FIREFOX=1 npm run test:e2e`. Na macOS 27 se Playwright Firefox lokálně nespustí („Could not find profile folder“); ověř ho v CI nebo v linuxovém kontejneru:

```bash
docker run --rm -v "$PWD":/src:ro -e CI=true -e E2E_FIREFOX=1 mcr.microsoft.com/playwright:v1.65.2-noble bash -c \
  'mkdir /app && cd /src && tar --exclude=node_modules --exclude=test-results --exclude=dist -cf - . | (cd /app && tar xf -) && cd /app && npm ci && npm run test:e2e'
```

## Proměnné prostředí

Vzor je v `.env.example`, žádná není povinná.

| Proměnná | Význam |
|---|---|
| `E2E_PORT` | Port dev serveru pro Playwright, výchozí 43401. Každý souběžný běh potřebuje vlastní. |
| `E2E_FIREFOX` | `1` přidá do e2e projekt Firefox se smoke testem. |
| `VITE_PLATFORM` | Cílová platforma buildu: `local` (výchozí, GitHub Pages), `poki`, `crazygames`. Nastavují ji skripty `build:*`. |

## Obsah hry

Kampaň je čistě datová (`src/content/`): pořadí přístavů v `campaign.json`, každý přístav ve složce `ports/<portId>/` s `port.json` a úrovněmi `levels/01.json … 20.json`, čísla ekonomiky v `economy.json`, pásma obtížnosti v `bands.json` a vzhledy trajektů mimo přístavy ve `fleet.json`. Nový přístav = nová složka a záznam na konec `campaign.json`, bez změny kódu. Test `src/content/content.test.ts` ověří schéma všech souborů.

**Obrázky.** Kulisy přístavů (`ports/<portId>/bg-portrait.webp`, `bg-landscape.webp`), úvod a mapa (`src/content/ui/`) vznikají z PNG od Petra (`docs/art/PROMPTY.md`, původ v `docs/ASSETS.md`). Po dodání nových nebo opravených obrázků:

```bash
npx playwright install chromium   # jednou, pokud ještě není
node tools/art/convert.ts ~/Documents/Projekty/hry/dockside-jam-obrazky/hotove
npm test                          # tools/art/pictures.test.ts: rozměr, nejvýš 350 kB, každý přístav má obě kulisy
```

Skript čte `<KÓD>-P.png` a `<KÓD>-L.png` podle `tools/art/pictures.json` (kód → přístav, `INTRO`, `MAP`), odmítne obrázek jiného rozměru a WebP kóduje v Chromiu z Playwrightu (ffmpeg bez libwebp, žádná další závislost). Nový přístav potřebuje řádek v `pictures.json`. Souřadnice přístavů na mapě (`mapPos`) se po výměně mapy odečtou z obrázku znovu.

## Nasazení

Push do `main` nebo do `release/**` spustí workflow `Deploy to GitHub Pages` (`.github/workflows/pages.yml`) a hra je na https://petrstastny1.github.io/dockside-jam/. CI (`.github/workflows/ci.yml`) na pull requestu a pushi do `main` a `release/**` spouští lint, typecheck, test, tři buildy, e2e (Chromium a Firefox smoke), audit závislostí, kontrolu tajných údajů a semgrep. Nahrání na CrazyGames a Poki dělá Petr.
