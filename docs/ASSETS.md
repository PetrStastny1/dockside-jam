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
