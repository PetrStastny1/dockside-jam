# Papírový prototyp Dockside Jam

Při zkoušce vystřihni auta podle dat a udělej pro každé molo sloupec kartiček lodí. Mřížka začíná v levém horním rohu, nakresli 5 čekacích míst a karty současných a příštích lodí. Používej algoritmus v §3 a schéma v §5 zadání. L/P značí levé a pravé molo, Kódy R/B/Y/G/O/V/P/T/W/K označují barvy z tabulky §9. Písmeno v hranaté závorce u lodi je kód páru, nikoli barva. Písmena A, B, C… v trasách jsou postupně ID 0, 1, 2… v poli aut. Zápis např. `C/Y` označuje žluté auto C, `Y 1/2 → B/1` žlutou loď s jedním ze dvou míst obsazených a příští modrou loď s kapacitou 1. [Herní zadání](BRIEF.md)

## Data úrovní

Číslo vnějšího klíče je pořadí úrovně v kampani. Obsah hodnoty je samostatný dokument úrovně. První desítka je pevný základ. 21, 41, 61 a 81 učí nové prvky v první úrovni přístavu. 60, 80 a 100 jsou kandidáti na finále; 99 představuje běžnou úroveň s 9 barvami těsně před finále. Dodávka (velikost 2) zabírá na mřížce dvě pole: `[x, y]` je její čelo a záď leží hned za ním proti směru šipky. Proto mají 60 a 80 mřížku 5 × 4, v 80 nese směrovku jiné auto než dodávka a v úrovních 21, 60, 80, 99 a 100 jsou některá auta přesunutá tak, aby záď dodávky stála na volném poli.

```json
{
  "1": {"grid": [4, 2], "cars": [[1, 0, "W", "B", 1], [0, 0, "N", "B", 1], [0, 1, "W", "Y", 1], [3, 0, "E", "R", 1], [3, 1, "S", "G", 1], [2, 1, "S", "O", 1]], "berths": [[["B", 2], ["R", 1], ["G", 1]], [["Y", 1], ["O", 1]]]},
  "2": {"grid": [4, 2], "cars": [[0, 0, "W", "Y", 1], [1, 0, "W", "B", 1], [2, 1, "W", "R", 1], [1, 1, "N", "B", 1], [2, 0, "N", "Y", 1], [0, 1, "W", "B", 1], [3, 0, "N", "G", 1], [3, 1, "S", "O", 1]], "berths": [[["B", 2], ["Y", 2], ["G", 1]], [["B", 1], ["R", 1], ["O", 1]]]},
  "3": {"grid": [4, 3], "cars": [[1, 1, "E", "R", 1], [1, 2, "W", "G", 1], [2, 1, "E", "O", 1], [2, 0, "E", "R", 1], [0, 1, "E", "R", 1], [3, 1, "N", "B", 1], [0, 2, "N", "Y", 1], [3, 2, "W", "B", 1], [2, 2, "W", "B", 1]], "berths": [[["R", 1], ["B", 2], ["Y", 1]], [["B", 1], ["O", 1], ["R", 2], ["G", 1]]]},
  "4": {"grid": [4, 3], "cars": [[0, 1, "E", "G", 1], [1, 0, "W", "R", 1], [3, 1, "N", "G", 1], [1, 1, "E", "B", 1], [1, 2, "S", "G", 1], [2, 1, "N", "G", 1], [0, 0, "S", "Y", 1], [3, 0, "N", "O", 1], [2, 2, "W", "R", 1]], "berths": [[["O", 1], ["R", 1], ["Y", 1]], [["R", 1], ["G", 4], ["B", 1]]]},
  "5": {"grid": [4, 3], "cars": [[0, 0, "W", "O", 1], [2, 0, "E", "O", 1], [3, 1, "E", "Y", 1], [2, 2, "W", "G", 1], [3, 2, "W", "Y", 1], [1, 2, "N", "Y", 1], [0, 2, "N", "R", 1], [1, 0, "W", "G", 1], [0, 1, "W", "B", 1], [3, 0, "E", "R", 1], [1, 1, "W", "Y", 1]], "berths": [[["Y", 1], ["R", 1], ["Y", 1], ["Y", 1]], [["Y", 1], ["G", 2], ["R", 1], ["B", 1], ["O", 2]]]},
  "6": {"grid": [4, 3], "cars": [[0, 2, "E", "Y", 1], [3, 0, "S", "R", 1], [1, 0, "S", "O", 1], [0, 1, "N", "G", 1], [2, 2, "N", "Y", 1], [0, 0, "E", "G", 1], [2, 1, "W", "R", 1], [3, 2, "E", "B", 1], [3, 1, "E", "Y", 1]], "berths": [[["B", 1], ["Y", 2], ["R", 2]], [["Y", 1], ["G", 2], ["O", 1]]]},
  "7": {"grid": [4, 3], "cars": [[2, 2, "E", "B", 1], [2, 0, "W", "B", 1], [1, 2, "E", "B", 1], [0, 1, "E", "R", 1], [0, 2, "E", "Y", 1], [1, 1, "E", "O", 1], [3, 1, "S", "B", 1], [3, 0, "W", "G", 1], [1, 0, "S", "Y", 1], [2, 1, "E", "B", 1]], "berths": [[["Y", 2], ["B", 3], ["R", 1]], [["O", 1], ["G", 1], ["B", 2]]]},
  "8": {"grid": [4, 3], "cars": [[0, 1, "W", "B", 1], [1, 2, "E", "R", 1], [2, 2, "N", "O", 1], [3, 0, "W", "Y", 1], [0, 0, "S", "Y", 1], [2, 1, "W", "Y", 1], [3, 1, "W", "Y", 1], [1, 1, "W", "G", 1], [2, 0, "W", "Y", 1], [1, 0, "W", "B", 1], [3, 2, "N", "G", 1]], "berths": [[["G", 2], ["Y", 2], ["B", 2]], [["Y", 3], ["R", 1], ["O", 1]]]},
  "9": {"grid": [4, 3], "cars": [[1, 1, "E", "B", 1], [0, 0, "W", "G", 1], [3, 0, "E", "O", 1], [0, 2, "N", "Y", 1], [3, 1, "E", "O", 1], [0, 1, "E", "Y", 1], [1, 0, "S", "B", 1], [2, 2, "W", "R", 1], [2, 0, "E", "R", 1], [2, 1, "N", "B", 1], [3, 2, "E", "R", 1]], "berths": [[["R", 1], ["O", 2], ["R", 1]], [["R", 1], ["B", 3], ["G", 1], ["Y", 2]]]},
  "10": {"grid": [4, 3], "cars": [[2, 0, "W", "O", 1], [1, 2, "E", "G", 1], [1, 0, "W", "B", 1], [3, 0, "W", "G", 1], [3, 2, "E", "R", 1], [2, 1, "E", "O", 1], [0, 2, "E", "Y", 1], [1, 1, "E", "O", 1], [3, 1, "S", "R", 1], [0, 0, "N", "R", 1], [2, 2, "S", "R", 1], [0, 1, "W", "R", 1]], "berths": [[["O", 3], ["B", 1], ["R", 2]], [["G", 2], ["R", 3], ["Y", 1]]]},
  "21": {"grid": [4, 2], "cars": [[0, 0, "W", "R", 2], [2, 0, "W", "Y", 1], [3, 0, "W", "O", 1], [3, 1, "E", "B", 1], [2, 1, "E", "G", 1], [1, 1, "E", "V", 1]], "berths": [[["R", 2], ["Y", 1], ["O", 1]], [["B", 1], ["G", 1], ["V", 1]]]},
  "41": {"grid": [5, 2], "cars": [[0, 1, "W", "R", 1], [2, 0, "W", "Y", 1], [3, 0, "N", "O", 1], [4, 0, "N", "P", 1], [4, 1, "E", "B", 1], [3, 1, "E", "G", 1], [2, 1, "E", "V", 1]], "berths": [[["R", 1], ["Y", 1], ["O", 1], ["P", 1]], [["B", 1], ["G", 1], ["V", 1]]], "gates": [[1, 0, 0, 1]]},
  "60": {"grid": [5, 4], "cars": [[3, 2, "N", "G", 1], [1, 2, "N", "B", 1], [2, 0, "E", "V", 2], [3, 1, "W", "O", 1], [2, 2, "S", "B", 1], [3, 0, "N", "P", 1], [0, 2, "E", "O", 1], [0, 1, "W", "B", 1], [1, 1, "W", "R", 1], [0, 3, "W", "P", 1], [4, 0, "N", "R", 2], [1, 3, "W", "Y", 1], [2, 3, "W", "G", 1], [3, 3, "W", "G", 1], [0, 0, "W", "B", 1]], "berths": [[["R", 3], ["Y", 1], ["B", 1], ["V", 2]], [["B", 3], ["P", 2], ["O", 2], ["G", 3]]], "gates": [[2, 1, 1, 1]]},
  "61": {"grid": [6, 2], "cars": [[0, 0, "W", "R", 1], [1, 0, "E", "Y", 1], [2, 0, "W", "O", 1], [3, 0, "W", "P", 1], [5, 1, "E", "B", 1], [4, 1, "E", "G", 1], [3, 1, "E", "V", 1], [2, 1, "E", "T", 1]], "berths": [[["R", 1], ["Y", 1], ["O", 1], ["P", 1]], [["B", 1], ["G", 1], ["V", 1], ["T", 1]]], "switches": {"1": 0}},
  "80": {"grid": [5, 4], "cars": [[4, 2, "S", "O", 2], [1, 0, "W", "B", 1], [2, 2, "E", "R", 1], [3, 1, "E", "R", 1], [0, 0, "E", "Y", 1], [3, 3, "E", "R", 1], [2, 1, "E", "T", 1], [2, 3, "S", "R", 1], [1, 1, "E", "R", 1], [2, 0, "W", "V", 1], [0, 2, "W", "R", 1], [0, 3, "E", "R", 1], [1, 2, "W", "G", 1], [0, 1, "E", "P", 1], [3, 0, "W", "Y", 2]], "berths": [[["T", 1], ["P", 1], ["R", 4], ["Y", 2], ["O", 2], ["V", 1]], [["R", 3], ["Y", 1], ["B", 1], ["G", 1]]], "gates": [[1, 3, 1, 1]], "switches": {"4": 1, "13": 0}},
  "81": {"grid": [5, 2], "cars": [[0, 0, "W", "R", 1], [1, 0, "W", "Y", 1], [2, 0, "W", "O", 1], [3, 0, "W", "P", 1], [4, 0, "W", "W", 1], [4, 1, "E", "B", 1], [3, 1, "E", "G", 1], [2, 1, "E", "V", 1], [1, 1, "E", "T", 1]], "berths": [[["R", 1, "Q"], ["Y", 1], ["O", 1], ["P", 1], ["W", 1]], [["B", 1, "Q"], ["G", 1], ["V", 1], ["T", 1]]]},
  "99": {"grid": [5, 4], "cars": [[0, 3, "E", "P", 1], [1, 3, "E", "R", 1], [4, 2, "E", "V", 1], [2, 0, "E", "R", 1], [0, 2, "S", "Y", 1], [4, 0, "W", "R", 1], [2, 3, "E", "T", 1], [3, 1, "S", "O", 2], [1, 2, "S", "G", 1], [0, 1, "W", "R", 2], [4, 3, "S", "W", 1], [4, 1, "W", "P", 1], [0, 0, "E", "R", 1], [3, 2, "W", "R", 1], [1, 0, "S", "B", 1], [2, 1, "E", "Y", 1]], "berths": [[["Y", 1], ["P", 2], ["V", 1], ["G", 1], ["O", 2, "P"], ["R", 4]], [["T", 1], ["W", 1], ["R", 3], ["B", 1, "P"], ["Y", 1]]], "gates": [[2, 2, 0, 1]], "switches": {"5": 1, "11": 1}},
  "100": {"grid": [5, 4], "cars": [[0, 3, "E", "Y", 1], [1, 3, "E", "V", 1], [4, 2, "E", "P", 1], [2, 0, "E", "T", 1], [0, 2, "W", "Y", 1], [4, 0, "W", "V", 1], [2, 3, "E", "K", 1], [3, 1, "S", "G", 2], [3, 3, "E", "B", 1], [0, 1, "W", "R", 2], [4, 3, "S", "V", 1], [4, 1, "W", "Y", 1], [0, 0, "E", "R", 1], [3, 2, "W", "R", 1], [1, 0, "S", "O", 1], [1, 2, "W", "W", 1]], "berths": [[["Y", 2], ["Y", 1], ["P", 1], ["B", 1], ["G", 2, "P"], ["R", 3], ["R", 1]], [["K", 1], ["V", 3], ["T", 1], ["O", 1, "P"], ["W", 1]]], "gates": [[2, 2, 0, 1]], "switches": {"5": 1, "11": 1}}
}
```

## Ověření řešičem

Jednorázový dočasný skript prošel všechny dosažitelné stavy bez pomůcek. Každá hrana odstraní jedno auto z mřížky, takže hledání vždy končí. Před vyhodnocením příštích tahů skript iteroval nalodění a odjezdy do ustálení. Stavy se stejnou mřížkou, pořadím fronty, indexy lodí a obsazeností palub se dopočítaly jednou. Počet řešení zahrnuje všechna odlišná pořadí ID, i pokud později splynou do téhož stavu. P je přesný zlomek s procentem zaokrouhleným pro zobrazení. K je nejmenší počet rizikových stavů na výherní cestě. Minimum maxima fronty mezi výhrami je práh pro třetí hvězdu.

| Úroveň | Barev | Lodí L/P | Minimum tahů | Výherní pořadí | P | K | Navštívené stavy | Minimum maxima fronty |
|---|---:|:---:|---:|---:|---:|---:|---:|---:|
| 1 | 5 | 3/2 | 6 | 360 | 100.000 % (1) | 0 | 69 | 0 |
| 2 | 5 | 3/3 | 8 | 1344 | 100.000 % (1) | 0 | 214 | 1 |
| 3 | 5 | 3/4 | 9 | 8 | 50.000 % (1/2) | 1 | 24 | 1 |
| 4 | 5 | 3/3 | 9 | 5 | 25.000 % (1/4) | 2 | 82 | 1 |
| 5 | 5 | 4/5 | 11 | 1821 | 15.423 % (19189/124416) | 3 | 660 | 2 |
| 6 | 5 | 3/3 | 9 | 4 | 50.000 % (1/2) | 1 | 28 | 2 |
| 7 | 5 | 3/3 | 10 | 90 | 33.681 % (97/288) | 1 | 94 | 4 |
| 8 | 5 | 3/3 | 11 | 35 | 22.396 % (43/192) | 2 | 46 | 4 |
| 9 | 5 | 3/4 | 11 | 238 | 19.444 % (7/36) | 3 | 122 | 0 |
| 10 | 5 | 3/3 | 12 | 2240 | 1.132 % (3757/331776) | 7 | 1501 | 4 |
| 21 | 6 | 3/3 | 6 | 20 | 100.000 % (1) | 0 | 16 | 0 |
| 41 | 7 | 4/3 | 7 | 420 | 100.000 % (1) | 0 | 56 | 0 |
| 60 | 7 | 4/4 | 15 | 8820 | 1.374 % (1153980359/83980800000) | 4 | 547 | 3 |
| 61 | 8 | 4/4 | 8 | 70 | 100.000 % (1) | 0 | 25 | 0 |
| 80 | 8 | 6/4 | 15 | 32004 | 0.402 % (30043633/7464960000) | 5 | 899 | 4 |
| 81 | 9 | 5/4 | 9 | 126 | 100.000 % (1) | 0 | 30 | 0 |
| 99 | 9 | 6/5 | 16 | 29849 | 3.789 % (7071641509/186624000000) | 2 | 906 | 2 |
| 100 | 10 | 7/5 | 16 | 4620 | 0.704 % (35057969/4976640000) | 9 | 635 | 4 |

## Průchod výherních cest 1–5

Tabulka popisuje stav před příslušným klepnutím. Sloupec „s výhrou“ uvádí legální tahy, po nichž zbývá alespoň jedno řešení. Sloupec „chyba“ ukazuje legální tahy, které řešení ztratí, i když se prohra může projevit až později. Ostatní auta jsou v daném okamžiku zablokovaná, už mimo mřížku nebo se nevejdou do fronty. Při papírové zkoušce lze tuto znalost skrýt a rozhodovat jen podle mřížky, fronty a jízdních řádů.

### Úroveň 1

| Tah | Mola: aktuální → příští | Čekají | Legální s výhrou | Legální chyba | Vybraný tah a důvod |
|---:|---|---|---|---|---|
| 1 | L B 0/2 → R/1; P Y 0/1 → O/1 | — | B, C, D, E, F | — | B · přispěje k odjezdu, nakládka (levá) |
| 2 | L B 1/2 → R/1; P Y 0/1 → O/1 | — | A, C, D, E, F | — | A · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 3 | L R 0/1 → G/1; P Y 0/1 → O/1 | — | C, D, E, F | — | C · přivolá příští loď nebo dokončí molo, odjezd (pravá) |
| 4 | L R 0/1 → G/1; P O 0/1 → — | — | D, E, F | — | D · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 5 | L G 0/1 → —; P O 0/1 → — | — | E, F | — | E · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 6 | L —; P O 0/1 → — | — | F | — | F · jediný průjezd, odjezd (pravá) |

### Úroveň 2

| Tah | Mola: aktuální → příští | Čekají | Legální s výhrou | Legální chyba | Vybraný tah a důvod |
|---:|---|---|---|---|---|
| 1 | L B 0/2 → Y/2; P B 0/1 → R/1 | — | A, E, F, G, H | — | A · uvolní místo na mřížce, auto čeká |
| 2 | L B 0/2 → Y/2; P B 0/1 → R/1 | A/Y | B, E, F, G, H | — | B · přispěje k odjezdu, nakládka (levá) |
| 3 | L B 1/2 → Y/2; P B 0/1 → R/1 | A/Y | D, E, F, G, H | — | D · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 4 | L Y 1/2 → G/1; P B 0/1 → R/1 | — | E, F, G, H | — | E · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 5 | L G 0/1 → —; P B 0/1 → R/1 | — | F, G, H | — | F · přivolá příští loď nebo dokončí molo, odjezd (pravá) |
| 6 | L G 0/1 → —; P R 0/1 → O/1 | — | C, G, H | — | C · přivolá příští loď nebo dokončí molo, odjezd (pravá) |
| 7 | L G 0/1 → —; P O 0/1 → — | — | G, H | — | G · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 8 | L —; P O 0/1 → — | — | H | — | H · jediný průjezd, odjezd (pravá) |

### Úroveň 3

| Tah | Mola: aktuální → příští | Čekají | Legální s výhrou | Legální chyba | Vybraný tah a důvod |
|---:|---|---|---|---|---|
| 1 | L R 0/1 → B/2; P B 0/1 → O/1 | — | F | D | F · jediná cesta k výhře, odjezd (pravá) |
| 2 | L R 0/1 → B/2; P O 0/1 → R/2 | — | C, D | — | C · přivolá příští loď nebo dokončí molo, odjezd (pravá) |
| 3 | L R 0/1 → B/2; P R 0/2 → G/1 | — | A, D | — | A · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 4 | L B 0/2 → Y/1; P R 0/2 → G/1 | — | D, E | — | D · přispěje k odjezdu, nakládka (pravá) |
| 5 | L B 0/2 → Y/1; P R 1/2 → G/1 | — | E | — | E · jediný průjezd, odjezd (pravá) |
| 6 | L B 0/2 → Y/1; P G 0/1 → — | — | G | — | G · jediný průjezd, auto čeká |
| 7 | L B 0/2 → Y/1; P G 0/1 → — | G/Y | B | — | B · jediný průjezd, odjezd (pravá) |
| 8 | L B 0/2 → Y/1; P — | G/Y | I | — | I · jediný průjezd, nakládka (levá) |
| 9 | L B 1/2 → Y/1; P — | G/Y | H | — | H · jediný průjezd, odjezd (levá) |

V tahu 1 vyšle F nejdřív loď z opačného mola než D. Volba D ztratí všechna řešení, i když je průjezdná a vyvolá odjezd.

Příklad skutečné prohry. D, F, C, A, E, G, B. Po posledním tahu je fronta C/O A/R E/R G/Y B/G, na mřížce H, I. Mola L B 1/2; P B 0/1. Výsledek: plná fronta.

### Úroveň 4

| Tah | Mola: aktuální → příští | Čekají | Legální s výhrou | Legální chyba | Vybraný tah a důvod |
|---:|---|---|---|---|---|
| 1 | L O 0/1 → R/1; P R 0/1 → G/4 | — | E, F | H | E · zachová řešení, auto čeká |
| 2 | L O 0/1 → R/1; P R 0/1 → G/4 | E/G | F, I | H | I · zachová řešení, odjezd (pravá) |
| 3 | L O 0/1 → R/1; P G 1/4 → B/1 | — | F, H | — | F · přispěje k odjezdu, nakládka (pravá) |
| 4 | L O 0/1 → R/1; P G 2/4 → B/1 | — | H | — | H · jediný průjezd, odjezd (levá) |
| 5 | L R 0/1 → Y/1; P G 2/4 → B/1 | — | C | — | C · jediný průjezd, nakládka (pravá) |
| 6 | L R 0/1 → Y/1; P G 3/4 → B/1 | — | D | — | D · jediný průjezd, auto čeká |
| 7 | L R 0/1 → Y/1; P G 3/4 → B/1 | D/B | A | — | A · jediný průjezd, odjezd (pravá) |
| 8 | L R 0/1 → Y/1; P — | — | G | — | G · jediný průjezd, auto čeká |
| 9 | L R 0/1 → Y/1; P — | G/Y | B | — | B · jediný průjezd, odjezd (levá) |

V tahu 2 vyšle I nejdřív loď z opačného mola než H. Volba H ztratí všechna řešení, i když je průjezdná a vyvolá odjezd.

Příklad skutečné prohry. H, C, E, F, D, A. Po posledním tahu je fronta C/G E/G F/G D/B A/G, na mřížce B, G, I. Mola L R 0/1; P R 0/1. Výsledek: plná fronta.

### Úroveň 5

| Tah | Mola: aktuální → příští | Čekají | Legální s výhrou | Legální chyba | Vybraný tah a důvod |
|---:|---|---|---|---|---|
| 1 | L Y 0/1 → R/1; P Y 0/1 → G/2 | — | A, C, I | J | C · zachová řešení, odjezd (levá) |
| 2 | L R 0/1 → Y/1; P Y 0/1 → G/2 | — | A, I | J | I · zachová řešení, auto čeká |
| 3 | L R 0/1 → Y/1; P Y 0/1 → G/2 | I/B | A, K | J | K · zachová řešení, odjezd (pravá) |
| 4 | L R 0/1 → Y/1; P G 0/2 → R/1 | I/B | A, J | — | A · uvolní místo na mřížce, auto čeká |
| 5 | L R 0/1 → Y/1; P G 0/2 → R/1 | I/B A/O | G, H, J | — | G · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 6 | L Y 0/1 → Y/1; P G 0/2 → R/1 | I/B A/O | H, J | — | H · přispěje k odjezdu, nakládka (pravá) |
| 7 | L Y 0/1 → Y/1; P G 1/2 → R/1 | I/B A/O | F, J | — | F · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 8 | L Y 0/1 → —; P G 1/2 → R/1 | I/B A/O | D, J | — | D · přivolá příští loď nebo dokončí molo, odjezd (pravá) |
| 9 | L Y 0/1 → —; P R 0/1 → B/1 | I/B A/O | E, J | — | E · přivolá příští loď nebo dokončí molo, odjezd (levá) |
| 10 | L —; P R 0/1 → B/1 | I/B A/O | J | — | J · jediný průjezd, odjezd (pravá) |
| 11 | L —; P O 1/2 → — | — | B | — | B · jediný průjezd, odjezd (pravá) |

V tahu 3 vyšle K nejdřív loď z opačného mola než J. Volba J ztratí všechna řešení, i když je průjezdná a vyvolá odjezd.

Příklad skutečné prohry. J, A, B, C, H, I, G. Po posledním tahu je fronta A/O B/O H/G I/B G/R, na mřížce D, E, F, K. Mola L Y 0/1; P Y 0/1. Výsledek: plná fronta.

### Proč rozhoduje první odjezd

- **3.** Když nejdřív odpluje levá loď díky D, aktivuje levou modrou. Ta převezme F před pravou modrou. Auta H a I se odblokují až po průjezdech, které v obou modrých rozpisech nemají místo, takže se fronta zaplní.
- **4.** Předčasné vyjetí oranžového H přivolá levou červenou. Ta převezme červené I místo pravé. Zelená loď vpravo ještě nemůže připlout a zelená auta zaplní volná místa.
- **5.** Pokud v tahu 3 vyjede J, na levém molu se objeví nová žlutá a vezme při shodě první dostupnou žlutou. K má v ukázkovém řešení jet nejdřív, aby vypravilo pravou žlutou a uvolnilo cestu přes zelenou a červenou k modrému a oranžovému trajektu.

## Pozdější úrovně

Kromě úrovně 5 obsahuje prototyp tři pozdější vrcholy, čtyři výukové úrovně a běžný Hamburk s devíti barvami. Přejezd má po každém odjezdu u svého mola znovu změnit stav, šipka otočného auta se otočí i po opakovaném odjezdu a plná párová loď musí opravdu čekat, pokud partner ještě není plný. Následující tahy dají ověřit pořadí na papíře. Proherní trasy končí v prvním vzniklém koncovém stavu.

| Úroveň | Ukázková výhra | Ukázková prohra |
|---|---|---|
| 21 | A, B, C, D, E, F | — |
| 41 | A, B, C, D, E, F, G | — |
| 60 | F, H, I, K, C, B, O, D, A, J, L, M, E, G, N | F, J, K, C, L |
| 61 | A, B, C, D, E, F, G, H | — |
| 80 | A, D, F, G, H, K, L, N, C, E, B, I, J, M, O | A, C, D, F, H, K, L |
| 81 | A, B, C, D, E, F, G, H, I | — |
| 99 | C, J, K, G, B, A, E, I, N, L, F, H, D, O, M, P | C, K, G, B, A, F, I, J |
| 100 | C, E, K, I, G, B, A, F, P, N, L, H, D, J, O, M | C, J, K, I |

V úrovni 21 výjezd auta A používá dvě čekací a palubní jednotky. V úrovni 41 je žluté B dostupné až po odjezdu z levého mola, který otevře závoru. V úrovni 61 odjezd po A otočí zprvu zablokované B. V úrovni 81 lze zahrát A–E, nechat čtyři auta čekat a pomocí F naplnit obě označené lodě; jejich společný odjezd rozběhne kaskádu ještě v pátém slotu.

## Srovnání kapacity při více barvách

Na stejných úrovních jsme vyčerpávajícím způsobem prošli graf pro kapacity 4, 5 a 6. Velikost auta se vždy musí vejít před naloděním. Hodnoty P jsou zaokrouhlené. Pomlčka u K označuje úroveň bez výhry.

| Úroveň · barev | Kapacita | Výherní pořadí | P | K |
|---|---:|---:|---:|---:|
| 60 · 7 | 4 | 1518 | 0.106 % | 8 |
| 60 · 7 | 5 | 8820 | 1.374 % | 4 |
| 60 · 7 | 6 | 19516 | 2.986 % | 4 |
| 80 · 8 | 4 | 0 | 0.000 % | — |
| 80 · 8 | 5 | 32004 | 0.402 % | 5 |
| 80 · 8 | 6 | 130072 | 4.525 % | 0 |
| 81 · 9 | 4 | 125 | 96.875 % | 0 |
| 81 · 9 | 5 | 126 | 100.000 % | 0 |
| 81 · 9 | 6 | 126 | 100.000 % | 0 |
| 99 · 9 | 4 | 10562 | 1.475 % | 3 |
| 99 · 9 | 5 | 29849 | 3.789 % | 2 |
| 99 · 9 | 6 | 38631 | 4.856 % | 1 |
| 100 · 10 | 4 | 0 | 0.000 % | — |
| 100 · 10 | 5 | 4620 | 0.704 % | 9 |
| 100 · 10 | 6 | 18144 | 0.287 % | 0 |

Pět míst zachovává výherní i proherní rozhodnutí ve všech pozdějších testovaných obtížnějších úrovních. Se čtyřmi místy jsou 80 a 100 neřešitelné a v hamburské výuce 81 už existuje proherní pořadí. S šesti místy mají úrovně 80 a 100 alespoň jednu výherní cestu bez rizikových stavů a úroveň 99 jen jeden rizikový stav. V úrovni 100 může s větší frontou klesnout P i při rostoucím počtu řešení, protože náhodný hráč dostane další legální tahy. Proto zůstává standard 5 a šesté místo je pouze pomůcka.

## Jak zopakovat kontrolu při stavbě

1. Převeď datový blok do samostatných souborů JSON a zkontroluj schéma a kapacity podle §5 zadání.
2. Ze základního stavu pro každý legální výjezd zavolej čistý přechod úrovně. Pro výhru vrať počet 1 a pravděpodobnost 1, pro prohru nulu. V průchozím stavu přičti všechna řešení, zprůměruj pravděpodobnosti dětí a nejlepší výherní cestě přičti jeden rizikový stav, pokud některé dítě nemá řešení.
3. Vedle těchto hodnot ulož z každého stavu nejlepší maximum obsazenosti v některém výherním pokračování. Je to větší z momentálního obsazení a nejmenší hodnoty výherních dětí.
4. Přehrávej uvedená pořadí přes stejný vstup jako hru a porovnej nulové i nenulové výsledky. V kampani přijmi jen vyhovující úrovně s ověřeným řešením bez pomůcek.

## Ekonomika

Simulace z 3. 12. 2026 ověřuje §7 BRIEF: kolik úrovní uplyne mezi nákupy a jestli zůstatek nepřerůstá ceny. Model: rytmus tierů 20 pozic, F = 1 + 0,08 × (přístav − 1), mince za úroveň podle tieru, hvězdná truhla každých 25 hvězd, přístavní truhla každých 10 úrovní, 3 denní úkoly splněné po 3., 6. a 9. úrovni dne, přihlašovací cyklus, týdenní truhla po 30 výhrách. Hráč kupuje vylepšení hned, jak splní práh výher a má mince, po šestém vylepšení vzhled trajektu a po něm zlatý vzhled. Zdvojení za video a zlatá razítka se nepočítají.

Spuštění: `python3 sim.py 100,130,160,190,220,260 250 600` (ceny vylepšení, cena vzhledu a zlatého vzhledu před F). Pro hráče se 3 hvězdami, který dostane vzhled zdarma za 45 hvězd, je druhý argument 0.

| Profil | Nákupů | Průměrná / nejdelší mezera | Zůstatek konec přístavu 1 / 5 / 10 / 15 | Nejvyšší zůstatek |
|---|---:|---|---|---:|
| Běžný (12 úrovní/den, 2★, pomůcka 40 mincí na 4 úrovně) | 94 | 3,18 / 6 | 115 / 130 / 410 / 410 | 1 015 |
| 1★, bez pomůcek | 94 | 3,19 / 6 | 165 / 90 / 260 / 340 | 1 140 |
| 1★, pomůcka každé 2 úrovně | 78 | 3,85 / 7 | 175 / 30 / 110 / 230 | 910 |
| 3★, 6 úrovní/den, bez pomůcek, vzhled za hvězdy | 117 | 2,54 / 5 | 10 / 175 / 35 / 955 | 2 350 |

Vývoj: první návrh s cenami 50–150 a vzhledem 150 nechal běžnému hráči na konci 9 365 mincí. Ceny vylepšení proto vzrostly na 100–260 × F a vzhled na 250 × F. Hráč se 3 hvězdami pak stále hromadil až 6 575 mincí, proto přibyly zlaté vzhledy za 600 × F (kontrola game-critic). Při stavbě se simulace přepíše do `tools/economy-sim.ts` nad skutečným `economy.json` (AC 7 v BRIEF).

```python
import math, statistics as st
TIERS="R R N N H R R N N H R R N N H R N N N F".split()
WIN={"R":20,"N":25,"H":40,"F":60}
import sys; GOLD=float(sys.argv[3]) if len(sys.argv)>3 else 0; UPG=[int(x) for x in sys.argv[1].split(",")]; UPG_WINS=[2,5,8,11,14,17]
def f(p): return 1+0.08*(p-1)
def r5(x): return int(5*round(x/5))
def sim(levels_per_day=12, stars=2, booster_every=4, booster_cost=40, buy_skin=True, label=""):
    coins=0; day=0; lvl_today=0; total_stars=0; star_chests=0; login_day=0
    purchases=[]; gaps=[]; last_buy=0; n=0; balances=[]
    weekly_done=set(); weekly_prog=0
    login=[30,0,50,0,80,0,150]
    for p in range(1,16):
        F=f(p); costs=[r5(c*F) for c in UPG]; bought=0; skin=False; gold=False
        for i,t in enumerate(TIERS,1):
            if lvl_today==0:  # new day
                coins+=r5(login[login_day%7]*F); login_day+=1
            n+=1; lvl_today+=1
            coins+=r5(WIN[t]*F)+r5(5*(stars-1)*F)
            total_stars+=stars
            while total_stars>=25*(star_chests+1): star_chests+=1; coins+=r5(50*F)
            if n%10==0: coins+=r5(100*F)
            if lvl_today==3: coins+=r5(25*F)
            if lvl_today==6: coins+=r5(40*F)
            if lvl_today==9: coins+=r5(60*F)
            if booster_every and n%booster_every==0: coins-=booster_cost
            wk=day//7
            weekly_prog+=1
            if weekly_prog>=30 and wk not in weekly_done: weekly_done.add(wk); coins+=r5(300*F); weekly_prog=0
            while bought<6 and i>=UPG_WINS[bought] and coins>=costs[bought]:
                coins-=costs[bought]; bought+=1; purchases.append(n); gaps.append(n-last_buy); last_buy=n
            if buy_skin and bought==6 and not skin and coins>=r5(float(sys.argv[2])*F):
                coins-=r5(float(sys.argv[2])*F); skin=True; purchases.append(n); gaps.append(n-last_buy); last_buy=n
            if GOLD and skin and not gold and coins>=r5(GOLD*F):
                coins-=r5(GOLD*F); gold=True; purchases.append(n); gaps.append(n-last_buy); last_buy=n
            balances.append(coins)
            if lvl_today>=levels_per_day: lvl_today=0; day+=1
        print(f"{label} port {p:2d}: f={F:.2f} upg_sum={sum(costs)} bought={bought}/6 skin={skin} gold={gold} balance={coins}")
    print(label,"purchases:",len(purchases),"mean gap",round(st.mean(gaps),2),"max gap",max(gaps),"end balance",coins,"max balance",max(balances), "days",day)
for cfg in [dict(label="TYP",stars=2,booster_every=4),dict(label="1STAR",stars=1,booster_every=0),dict(label="3STAR-nobst",stars=3,booster_every=0,levels_per_day=6),dict(label="HEAVYBOOST",stars=1,booster_every=2)]:
    sim(**cfg); print()
```
