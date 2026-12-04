# Původ podkladů

| Podklad | Kde v repozitáři | Autor a způsob vzniku | Licence a použití |
|---|---|---|---|
| Kulisy 24 přístavů (na výšku a na šířku) | `src/content/ports/<portId>/bg-portrait.webp`, `bg-landscape.webp` | Petr, vygenerováno v ChatGPT podle promptů v `docs/art/PROMPTY.md` a reference `docs/game/reference/pristav-uroven.png` | Vlastní podklady Petra pro hru Dockside Jam / Přístav, včetně komerčního použití na herních portálech |
| Úvodní obrazovka (na výšku a na šířku) | `src/content/ui/intro-portrait.webp`, `intro-landscape.webp` | Petr, ChatGPT podle `docs/art/PROMPTY.md` (INTRO-P, INTRO-L) | Jako výše |
| Mapa trasy (na výšku a na šířku) | `src/content/ui/map-portrait.webp`, `map-landscape.webp` | Petr, ChatGPT podle `docs/art/PROMPTY.md` (MAP-P, MAP-L) | Jako výše |

Originály PNG (1024 × 1536 a 1536 × 1024) jsou mimo repozitář v `~/Documents/Projekty/hry/dockside-jam-obrazky/hotove/` jako `<KÓD>-P.png` a `<KÓD>-L.png`. Převod na WebP (nejvýš 350 kB, rozměr zachován) dělá `node tools/art/convert.ts`; přiřazení kódů k přístavům je v `tools/art/pictures.json`.
