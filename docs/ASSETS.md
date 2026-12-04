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
| Archy vozidel (`CAR`, `VAN`, `CARAVAN`, `BUS`, `TRUCK`), později `FERRY`, `RAMP`, `SLOT` | `src/game/render/sprites/<druh>-<barva>.webp` (malými písmeny, např. `car-b.webp`) | Petr, kreslené archy ve stylu předlohy `docs/game/reference/pristav-uroven.png` | Vlastní podklady Petra pro hru Dockside Jam, včetně komerčního použití na herních portálech |

Originály PNG jsou mimo repozitář v `~/Documents/Projekty/hry/dockside-jam-obrazky/sprity/<DRUH>.png`: průhledné pozadí, 10 barev v mřížce 5 × 2 v pořadí R, B, Y, G, O, V, P, T, W, K (BRIEF §9), vozidla a lodě přední částí nahoru. Rozměr archu není pevný, jen mřížka.

**Dodání nového archu:** ulož PNG do složky výše pod názvem druhu a spusť `npm run art:sprites` (volitelně s cestou ke složce). Skript (`tools/art/sprites.ts`) v každé buňce najde podle průhlednosti obrys spritu, ořízne ho s malým okrajem, zmenší tak, aby delší strana měla nejvýš 320 px, a uloží jako WebP s průhledností v nejvyšší kvalitě do 40 kB (`tools/art/sprites.json`). Prázdnou buňku nebo sprite přesahující do sousední buňky ohlásí a arch neuloží. Hra si sprity najde podle názvu souboru, kód se nemění; dokud druh nebo barva chybí, kreslí se dosavadní tvar. Test `tools/art/sprites.test.ts` ověří, že každý dodaný druh má všech 10 barev v rozpočtu.

Stav 4. 12. 2026: rozřezané `CAR`, `VAN`, `CARAVAN`, `BUS`, `TRUCK` (50 spritů, celkem 885 kB). `FERRY`, `RAMP` a `SLOT` zatím nejsou; trajekty, rampy a čekací místa kreslí hra zástupnými tvary. Čekací místo bere bílou variantu archu `SLOT` (místa barvu nemají). Arch `FERRY` má být v barvách lodí bez vzhledu; vzhled trajektu kreslí hra přes sprite vlaječkou na přídi, takže příď nad kabinou nemá mít nic, co by vlaječka zakryla.
