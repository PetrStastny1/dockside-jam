# Zdroje a licence

Cizí grafiku a zvuk lze používat jen s licencí CC0 nebo s doloženým komerčním právem (BRIEF §14). Sem se zapisuje původ každého souboru.

## Hudba

| Soubor v buildu | Zdroj | Autor | Licence | Poznámka |
|---|---|---|---|---|
| `public/music/menu-loop.mp3` | Suno, skladba „Dockside Jam - Menu“ (82 s) | Petr (zadáno v Suno) | Placený plán Suno s komerčním použitím, stažení 28. 11. 2026 | Smyčka 73 s: závěr skoro celý, posledních 8 s prolnuto se začátkem. Hraje v úvodu, na mapě, v přístavu, deníku a úkolech. |
| `public/music/gameplay-loop.mp3` | Suno, skladba „Dockside Jam - Gameplay“ (132 s) | Petr (zadáno v Suno) | Placený plán Suno s komerčním použitím, stažení 28. 11. 2026 | Smyčka 122 s, stejný střih. Hraje ve hře, v pauze a na výsledku. |

Originály (`Dockside Jam - Menu.mp3`, `Dockside Jam - Gameplay.mp3`) zůstávají mimo projekt, ve složce `~/Documents/Projekty/hry/dockside-jam-hudba/`, jen pro případné nové střihy. Podmínku komerčního použití (placený plán v době vzniku skladeb) potvrzuje Petr.

Zvukové efekty nejsou soubory: vznikají syntézou Web Audio v kódu (`src/game/feedback/synth.ts`).
