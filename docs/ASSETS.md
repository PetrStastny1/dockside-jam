# Zdroje a licence

Cizí grafiku a zvuk lze používat jen s licencí CC0 nebo s doloženým komerčním právem (BRIEF §14). Sem se zapisuje původ každého souboru.

## Hudba

| Soubor v buildu | Zdroj | Autor | Licence | Poznámka |
|---|---|---|---|---|
| `public/music/menu-loop.mp3` | Suno, skladba „Dockside Jam - Menu“ (82 s) | Petr (zadáno v Suno) | Placený plán Suno s komerčním použitím, stažení 28. 11. 2026 | Smyčka 73 s: závěr skoro celý, posledních 8 s prolnuto se začátkem. Hraje v úvodu, na mapě, v přístavu, deníku a úkolech. |
| `public/music/gameplay-loop.mp3` | Suno, skladba „Dockside Jam - Gameplay“ (132 s) | Petr (zadáno v Suno) | Placený plán Suno s komerčním použitím, stažení 28. 11. 2026 | Smyčka 122 s, stejný střih. Hraje ve hře, v pauze a na výsledku. |

Originály (`Dockside Jam - Menu.mp3`, `Dockside Jam - Gameplay.mp3`) zůstávají mimo projekt, ve složce `~/Documents/Projekty/hry/dockside-jam-hudba/`, jen pro případné nové střihy. Podmínku komerčního použití (placený plán v době vzniku skladeb) potvrzuje Petr.

Zvukové efekty nejsou soubory: vznikají syntézou Web Audio v kódu (`src/game/feedback/synth.ts`).

## Obrázky

| Podklad | Kde v repozitáři | Autor a způsob vzniku | Licence a použití |
|---|---|---|---|
| Kulisy 24 přístavů (na výšku a na šířku) | `src/content/ports/<portId>/bg-portrait.webp`, `bg-landscape.webp` | Petr, vygenerováno v ChatGPT podle promptů v `docs/art/PROMPTY.md` a reference `docs/game/reference/pristav-uroven.png` | Vlastní podklady Petra pro hru Dockside Jam / Přístav, včetně komerčního použití na herních portálech |
| Úvodní obrazovka (na výšku a na šířku) | `src/content/ui/intro-portrait.webp`, `intro-landscape.webp` | Petr, ChatGPT podle `docs/art/PROMPTY.md` (INTRO-P, INTRO-L) | Jako výše |
| Mapa trasy (na výšku a na šířku) | `src/content/ui/map-portrait.webp`, `map-landscape.webp` | Petr, ChatGPT podle `docs/art/PROMPTY.md` (MAP-P, MAP-L) | Jako výše |

Originály PNG (1024 × 1536 a 1536 × 1024) jsou mimo repozitář v `~/Documents/Projekty/hry/dockside-jam-obrazky/hotove/` jako `<KÓD>-P.png` a `<KÓD>-L.png`. Převod na WebP (nejvýš 350 kB, rozměr zachován) dělá `node tools/art/convert.ts`; přiřazení kódů k přístavům je v `tools/art/pictures.json`.

## Sprity herní obrazovky

| Podklad | Kde v repozitáři | Autor a způsob vzniku | Licence a použití |
|---|---|---|---|
| Archy vozidel `<TYP>-<UP\|DOWN\|LEFT>.png` (`CAR`, `VAN`, `CARAVAN`, `BUS`, `TRUCK`) a arch trupů `FERRY.png` | `src/game/render/sprites/<typ>-<up\|down\|left>-<barva>.webp` (malými písmeny, např. `car-up-b.webp`), `ferry-<1..5>.webp` | Petr, kreslené archy ve stylu předlohy `docs/game/reference/pristav-uroven.png` | Vlastní podklady Petra pro hru Dockside Jam, včetně komerčního použití na herních portálech |

Originály PNG jsou mimo repozitář v `~/Documents/Projekty/hry/dockside-jam-obrazky/sprity/`: průhledné pozadí, vozidla předkem nahoru (`UP`), dolů (`DOWN`) a doleva (`LEFT`); směr doprava hra kreslí zrcadlením `LEFT`. Na archu vozidel je 10 barev v pořadí R, B, Y, G, O, V, P, T, W, K (BRIEF §9), na `FERRY.png` 5 trupů: 1 bílý s modrým pruhem, 2 bílý s červeným, 3 modrý, 4 žlutý, 5 zelený. Rozložení na archu není pevné, jen počet a pořadí po řádcích zleva doprava.

**Dodání nového archu:** ulož PNG do složky výše pod správným názvem a spusť `npm run art:sprites` (volitelně s cestou ke složce). Skript (`tools/art/sprites.ts`, `slice.ts`) najde sprity podle průhlednosti jako souvislé oblasti, nepatrné odštěpky připojí nebo zahodí, ověří přesně 10 vozidel (5 trupů u `FERRY`) a jinak skončí chybou s názvem archu a počtem. Pak sprity ořízne, zmenší (vozidla na delší stranu nejvýš 256 px a 20 kB, trupy 512 px a 60 kB, `tools/art/sprites.json`) a uloží jako WebP s průhledností. Hra si je najde podle názvu souboru přes `import.meta.glob`, kód se nemění; chybějící sprite vrátí hra jako „nic“ a volající kreslí zástupný tvar. Test `tools/art/sprites.test.ts` ověří úplnost (5 druhů × 3 směry × 10 barev + 5 trupů) a rozpočet.

Stav 7. 12. 2026: všech 15 archů rozřezáno, 155 spritů (150 vozidel, 5 trupů), celkem 2053 kB. Hra (WP14) kreslí trajekty spritem trupu podle `hullSprite` (1–5) ve vzhledu, rampu a palubu přes něj, vozidla sprity podle směru; asfalt parkoviště a čekací řady je CSS (`tokens.css`). Sprity používá i scéna úvodní obrazovky.
