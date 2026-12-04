# Vykreslování Dockside Jam

**Rozhodnutí.** TypeScript, Vite a HTML DOM/CSS. Hrací mřížka, auta, rampy a čekací místa jsou samostatné prvky. Pozice vyrůstají z mřížky, pohyb z transformací. Pozadí přístavu je jeden statický obrázek, ve zkušební verzi stačí zástupná kulisa.

**Důvod.** Tah má konečnou animaci po předem známé dráze. Základní HTML tlačítka dávají přístupné ovládání, velké cíle a popisky pro klávesnici i čtečky. Hra nepotřebuje fyzikální simulaci ani herní engine. Herní stav a řešič sdílejí čistá pravidla bez DOM.

# Verze a nástroje (4. 12. 2026, WP01)

Projekt je založený oficiálním generátorem `create-vite@9.4.0` se šablonou `vanilla-ts`. Z výstupu generátoru zůstal `package.json`, `tsconfig.json` (doplněné `strict` a `resolveJsonModule`) a `index.html`; ukázkové soubory (`counter.ts`, obrázky) nejsou potřeba. Konfigurace, CI a struktura vychází z Postcard Trail.

| Co | Verze | Proč |
|---|---|---|
| Node.js | 26.14.0 (`.nvmrc`) | Aktuální Active LTS „Lithium“ podle nodejs.org. `node --test` spouští `.ts` testy přímo (odstranění typů), lokálně funguje i Node 22.18+. |
| Vite | ^8.4.1 | Nejnovější stabilní major 8 s opravnými verzemi. Statický build, `import.meta.glob` pro data přístavů. |
| TypeScript | ~7.0.2 | Verze, kterou generuje `create-vite`; opravná verze 7.0.2 je venku. |
| oxlint | ^1.96.0 | Rychlý linter bez konfigurace, stejný jako v Postcard Trail. Spouští se s `--deny-warnings`. |
| @playwright/test | ^1.65.2 | E2E testy, Chromium lokálně, Chromium a Firefox v CI. |
| @types/node | ^26.6.11 | Typy pro testy a konfiguraci, odpovídají Node 26. |

Žádné runtime závislosti. Validace obsahu je vlastní kód v `src/content/validate.ts` (schéma je malé a pevné, knihovna by přidala závislost i velikost buildu).

Testy: `node --test` nad `src/**/*.test.ts` a `tools/**/*.test.ts`, e2e Playwright v `e2e/` s `webServer` na portu `E2E_PORT` (výchozí 43401). JSON se importuje s `with { type: 'json' }`, aby stejný modul šel načíst v Node testech i ve Vite.
