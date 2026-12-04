# Úrovně kampaně

Vytváří `npm run levels:verify` z uložených úrovní. P je přesná pravděpodobnost výhry při náhodné volbě legálních výjezdů, K nejmenší počet rizikových stavů na výherní cestě, cílová obsazenost nejmenší dosažitelné maximum fronty (práh třetí hvězdy). Ústupky podle BRIEF §5: 1 další kandidáti, 2 o barvu méně, 3 meze P širší o 0,05, 4 o druh mechaniky méně.

- Úrovní: 480, certifikováno: 480
- S ústupky: 168
- Nejvíc stavů řešiče: 156514

## Průběh P podle čísla úrovně

Sloupec na úroveň, logaritmicky od P 0.001 (▁) do 1 (█). Pod sloupci je tier: V výuka, O oddech, B běžná, T těžká, F finále.

```text
  1–20  rovinj      ███▇▆█▇▇▇▃▇▇██▃██▇█▃
                    VVBBTOOBBTOOBBTOBBBF
 21–40  split       ██▇▇▃██▇▆▄██▆▆▂█▆▅▆▁
                    VOBBTOOBBTOOBBTOBBBF
 41–60  kotor       █▇▆▅▃▇▇▆▆▃██▆▇▂█▆▅▆▁
                    VOBBTOOBBTOOBBTOBBBF
 61–80  venice      ██▅▄▅▇▇▆▆▃▇▇▅▅▃▇▄▆▆▁
                    VOBBTOOBBTOOBBTOBBBF
 81–100 athinios    █▇▅▄▂▇▇▆▄▁▇▇▄▄▄▇▄▅▇▁
                    VOBBTOOBBTOOBBTOBBBF
101–120 istanbul    ▇█▆▄▁▇▇▄▅▁▇▇▆▅▁█▅▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
121–140 geiranger   ▇▇▅▅▁▇█▅▄▃█▇▅▅▂▇▅▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
141–160 hamburg     ▇▇▅▆▁██▆▅▁▇▇▅▆▁▇▅▇▅▁
                    OOBBTOOBBTOOBBTOBBBF
161–180 copenhagen  █▇▇▆▂▇█▅▄▃▇█▆▅▁▇▅▆▆▁
                    VOBBTOOBBTOOBBTOBBBF
181–200 stockholm   ▇▇▅▅▂▇▇▄▅▁▇▇▅▅▄▇▅▅▆▁
                    OOBBTOOBBTOOBBTOBBBF
201–220 helsinki    ▇█▅▅▃█▇▅▄▁█▇▄▄▁█▅▄▃▁
                    OOBBTOOBBTOOBBTOBBBF
221–240 tallinn     █▇▆▄▁█▇▆█▁▇▇▄▄▂█▆▅▄▁
                    VOBBTOOBBTOOBBTOBBBF
241–260 gdansk      ▇▇▄▆▃▇█▅▅▁▇█▅▄▁█▆▆▄▁
                    OOBBTOOBBTOOBBTOBBBF
261–280 amsterdam   █▇▅▅▁▇▇▄▅▂▇▇▄▅▄▇▅▄▆▁
                    VOBBTOOBBTOOBBTOBBBF
281–300 dover       ▇▇▄▅▂█▇▆▅▅▇▇▅▆▃▇▅▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
301–320 dublin      ▇▇▄▅▁▇▇▆▄▁▇█▅▇▂▇▅▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
321–340 honfleur    ▇▇▅▄▃▇▇▄▅▂▇▇▆▅▁▇▅▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
341–360 porto       ▇█▄▅▂▇▇▅▆▁▇▇▄▅▂▇▅▆▅▁
                    OOBBTOOBBTOOBBTOBBBF
361–380 lisbon      ▇▇▆▅▂▇█▅▅▂▇▇▄▄▂▇▄▆▆▁
                    OOBBTOOBBTOOBBTOBBBF
381–400 gibraltar   ▇▇▅▅▁▇█▄▅▂▇█▄▅▃▇▆▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
401–420 barcelona   █▆▅▆▁▆▇▆▅▁█▇▅▄▁▇▄▅▆▁
                    VOBBTOOBBTOOBBTOBBBF
421–440 marseille   ▇▇▅▄▁▇▇▄▆▁▇▇▅▅▂█▄▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
441–460 naples      ▇▇▄▄▄▇▇▄▄▄█▇▅▄▁▇▄▆▆▁
                    OOBBTOOBBTOOBBTOBBBF
461–480 valletta    ▇▇▅▄▁▇▇▄▄▁▇▇▅▄▁▇▄▄▄▁
                    OOBBTOOBBTOOBBTOBBBF
```

## Úrovně s ústupky

| # | Přístav | Úroveň | Tier | Ústupky |
|---:|---|---:|---|---|
| 18 | rovinj | 18 | běžná | 1 |
| 59 | kotor | 19 | běžná | 1 |
| 65 | venice | 5 | těžká | 1 |
| 69 | venice | 9 | běžná | 1 |
| 74 | venice | 14 | běžná | 1, 2 |
| 82 | athinios | 2 | oddech | 1 |
| 83 | athinios | 3 | běžná | 1 |
| 85 | athinios | 5 | těžká | 1, 3, 3, 4 |
| 88 | athinios | 8 | běžná | 1 |
| 89 | athinios | 9 | běžná | 1 |
| 90 | athinios | 10 | těžká | 1, 3 |
| 91 | athinios | 11 | oddech | 1 |
| 92 | athinios | 12 | oddech | 1 |
| 93 | athinios | 13 | běžná | 1 |
| 94 | athinios | 14 | běžná | 1, 2 |
| 95 | athinios | 15 | těžká | 1, 3, 3, 4 |
| 96 | athinios | 16 | oddech | 1 |
| 102 | istanbul | 2 | oddech | 1 |
| 103 | istanbul | 3 | běžná | 1, 2 |
| 104 | istanbul | 4 | běžná | 1 |
| 105 | istanbul | 5 | těžká | 1, 3, 3, 4 |
| 107 | istanbul | 7 | oddech | 1 |
| 109 | istanbul | 9 | běžná | 1, 2 |
| 110 | istanbul | 10 | těžká | 1, 3 |
| 111 | istanbul | 11 | oddech | 1 |
| 112 | istanbul | 12 | oddech | 1 |
| 114 | istanbul | 14 | běžná | 1 |
| 115 | istanbul | 15 | těžká | 1, 3, 3, 4 |
| 116 | istanbul | 16 | oddech | 1 |
| 117 | istanbul | 17 | běžná | 1 |
| 118 | istanbul | 18 | běžná | 1, 2 |
| 119 | istanbul | 19 | běžná | 1 |
| 124 | geiranger | 4 | běžná | 1, 2 |
| 125 | geiranger | 5 | těžká | 1, 3 |
| 126 | geiranger | 6 | oddech | 1 |
| 127 | geiranger | 7 | oddech | 1 |
| 128 | geiranger | 8 | běžná | 1, 2 |
| 129 | geiranger | 9 | běžná | 1, 2 |
| 130 | geiranger | 10 | těžká | 1 |
| 133 | geiranger | 13 | běžná | 1 |
| 137 | geiranger | 17 | běžná | 1 |
| 141 | hamburg | 1 | oddech | 1 |
| 145 | hamburg | 5 | těžká | 1, 3 |
| 146 | hamburg | 6 | oddech | 1 |
| 148 | hamburg | 8 | běžná | 1, 2 |
| 149 | hamburg | 9 | běžná | 1, 2 |
| 150 | hamburg | 10 | těžká | 1 |
| 151 | hamburg | 11 | oddech | 1 |
| 152 | hamburg | 12 | oddech | 1 |
| 153 | hamburg | 13 | běžná | 1, 2 |
| 154 | hamburg | 14 | běžná | 1, 2 |
| 155 | hamburg | 15 | těžká | 1, 3, 3, 4 |
| 158 | hamburg | 18 | běžná | 1, 2 |
| 159 | hamburg | 19 | běžná | 1 |
| 162 | copenhagen | 2 | oddech | 1 |
| 168 | copenhagen | 8 | běžná | 1 |
| 169 | copenhagen | 9 | běžná | 1 |
| 174 | copenhagen | 14 | běžná | 1 |
| 175 | copenhagen | 15 | těžká | 1 |
| 177 | copenhagen | 17 | běžná | 1 |
| 184 | stockholm | 4 | běžná | 1 |
| 188 | stockholm | 8 | běžná | 1 |
| 189 | stockholm | 9 | běžná | 1 |
| 190 | stockholm | 10 | těžká | 1, 3 |
| 193 | stockholm | 13 | běžná | 1 |
| 194 | stockholm | 14 | běžná | 1 |
| 195 | stockholm | 15 | těžká | 1 |
| 197 | stockholm | 17 | běžná | 1 |
| 198 | stockholm | 18 | běžná | 1 |
| 199 | stockholm | 19 | běžná | 1 |
| 202 | helsinki | 2 | oddech | 1 |
| 203 | helsinki | 3 | běžná | 1 |
| 204 | helsinki | 4 | běžná | 1 |
| 205 | helsinki | 5 | těžká | 1, 3, 3, 4 |
| 206 | helsinki | 6 | oddech | 1, 2 |
| 207 | helsinki | 7 | oddech | 1 |
| 208 | helsinki | 8 | běžná | 1 |
| 209 | helsinki | 9 | běžná | 1, 2 |
| 210 | helsinki | 10 | těžká | 1 |
| 211 | helsinki | 11 | oddech | 1 |
| 213 | helsinki | 13 | běžná | 1, 2 |
| 215 | helsinki | 15 | těžká | 1, 3 |
| 216 | helsinki | 16 | oddech | 1 |
| 217 | helsinki | 17 | běžná | 1 |
| 218 | helsinki | 18 | běžná | 1 |
| 219 | helsinki | 19 | běžná | 1, 2, 3 |
| 223 | tallinn | 3 | běžná | 1, 2 |
| 224 | tallinn | 4 | běžná | 1, 2 |
| 225 | tallinn | 5 | těžká | 1, 3, 3, 4 |
| 228 | tallinn | 8 | běžná | 1 |
| 230 | tallinn | 10 | těžká | 1, 3 |
| 233 | tallinn | 13 | běžná | 1 |
| 235 | tallinn | 15 | těžká | 1 |
| 237 | tallinn | 17 | běžná | 1 |
| 238 | tallinn | 18 | běžná | 1, 2 |
| 239 | tallinn | 19 | běžná | 1 |
| 242 | gdansk | 2 | oddech | 1 |
| 247 | gdansk | 7 | oddech | 1 |
| 251 | gdansk | 11 | oddech | 1 |
| 252 | gdansk | 12 | oddech | 1 |
| 261 | amsterdam | 1 | výuka | 1, 3 |
| 265 | amsterdam | 5 | těžká | 1 |
| 267 | amsterdam | 7 | oddech | 1 |
| 270 | amsterdam | 10 | těžká | 1, 3, 3, 4 |
| 272 | amsterdam | 12 | oddech | 1, 2 |
| 281 | dover | 1 | oddech | 1 |
| 282 | dover | 2 | oddech | 1 |
| 285 | dover | 5 | těžká | 1, 3, 3, 4 |
| 290 | dover | 10 | těžká | 1 |
| 295 | dover | 15 | těžká | 1, 3, 3, 4 |
| 300 | dover | 20 | finále | 1 |
| 301 | dublin | 1 | oddech | 1 |
| 302 | dublin | 2 | oddech | 1 |
| 305 | dublin | 5 | těžká | 1 |
| 306 | dublin | 6 | oddech | 1 |
| 310 | dublin | 10 | těžká | 1, 3, 3, 4 |
| 315 | dublin | 15 | těžká | 1, 3, 3, 4 |
| 321 | honfleur | 1 | oddech | 1 |
| 327 | honfleur | 7 | oddech | 1 |
| 331 | honfleur | 11 | oddech | 1, 2 |
| 341 | porto | 1 | oddech | 1 |
| 345 | porto | 5 | těžká | 1 |
| 351 | porto | 11 | oddech | 1 |
| 352 | porto | 12 | oddech | 1 |
| 365 | lisbon | 5 | těžká | 1 |
| 366 | lisbon | 6 | oddech | 1 |
| 367 | lisbon | 7 | oddech | 1, 2 |
| 375 | lisbon | 15 | těžká | 1 |
| 385 | gibraltar | 5 | těžká | 1 |
| 386 | gibraltar | 6 | oddech | 1 |
| 390 | gibraltar | 10 | těžká | 1 |
| 395 | gibraltar | 15 | těžká | 1 |
| 396 | gibraltar | 16 | oddech | 1 |
| 402 | barcelona | 2 | oddech | 1, 2, 3, 3 |
| 403 | barcelona | 3 | běžná | 1 |
| 404 | barcelona | 4 | běžná | 1 |
| 406 | barcelona | 6 | oddech | 1, 2, 3, 3 |
| 407 | barcelona | 7 | oddech | 1 |
| 409 | barcelona | 9 | běžná | 1 |
| 410 | barcelona | 10 | těžká | 1, 3, 3, 4 |
| 411 | barcelona | 11 | oddech | 1 |
| 412 | barcelona | 12 | oddech | 1 |
| 414 | barcelona | 14 | běžná | 1 |
| 415 | barcelona | 15 | těžká | 1 |
| 416 | barcelona | 16 | oddech | 1, 2 |
| 417 | barcelona | 17 | běžná | 1 |
| 419 | barcelona | 19 | běžná | 1 |
| 420 | barcelona | 20 | finále | 1 |
| 422 | marseille | 2 | oddech | 1 |
| 427 | marseille | 7 | oddech | 1 |
| 430 | marseille | 10 | těžká | 1, 3, 3, 4 |
| 431 | marseille | 11 | oddech | 1 |
| 435 | marseille | 15 | těžká | 1, 3, 3, 4 |
| 438 | marseille | 18 | běžná | 1 |
| 440 | marseille | 20 | finále | 1 |
| 441 | naples | 1 | oddech | 1 |
| 442 | naples | 2 | oddech | 1 |
| 445 | naples | 5 | těžká | 1 |
| 446 | naples | 6 | oddech | 1 |
| 447 | naples | 7 | oddech | 1 |
| 451 | naples | 11 | oddech | 1 |
| 452 | naples | 12 | oddech | 1 |
| 455 | naples | 15 | těžká | 1 |
| 456 | naples | 16 | oddech | 1, 2 |
| 457 | naples | 17 | běžná | 1 |
| 460 | naples | 20 | finále | 1 |
| 465 | valletta | 5 | těžká | 1 |
| 467 | valletta | 7 | oddech | 1 |

## Všechny úrovně

| # | Přístav | Úr. | Tier | Mřížka | Aut | Barev | Lodí L/P | Mechaniky | Řešení | P | K | Rizikové stavy | Stavy | Cíl. obsazenost | Kandidát | Zkoušeno | Ústupky |
|---:|---|---:|---|---|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | rovinj | 1 | výuka | 4×2 | 6 | 5 | 3/2 | – | 360 | 100.000 % | 0 | 0 | 69 | 0 | pevná | – | – |
| 2 | rovinj | 2 | výuka | 4×2 | 8 | 5 | 3/3 | – | 1344 | 100.000 % | 0 | 0 | 214 | 1 | pevná | – | – |
| 3 | rovinj | 3 | běžná | 4×3 | 9 | 5 | 3/4 | – | 8 | 50.000 % | 1 | 7 | 24 | 1 | pevná | – | – |
| 4 | rovinj | 4 | běžná | 4×3 | 9 | 5 | 3/3 | – | 5 | 25.000 % | 2 | 52 | 82 | 1 | pevná | – | – |
| 5 | rovinj | 5 | těžká | 4×3 | 11 | 5 | 4/5 | – | 1821 | 15.423 % | 3 | 323 | 660 | 2 | pevná | – | – |
| 6 | rovinj | 6 | oddech | 4×3 | 9 | 5 | 3/3 | – | 4 | 50.000 % | 1 | 13 | 28 | 2 | pevná | – | – |
| 7 | rovinj | 7 | oddech | 4×3 | 10 | 5 | 3/3 | – | 90 | 33.681 % | 1 | 27 | 94 | 4 | pevná | – | – |
| 8 | rovinj | 8 | běžná | 4×3 | 11 | 5 | 3/3 | – | 35 | 22.396 % | 2 | 16 | 46 | 4 | pevná | – | – |
| 9 | rovinj | 9 | běžná | 4×3 | 11 | 5 | 3/4 | – | 238 | 19.444 % | 3 | 71 | 122 | 0 | pevná | – | – |
| 10 | rovinj | 10 | těžká | 4×3 | 12 | 5 | 3/3 | – | 2240 | 1.132 % | 7 | 559 | 1501 | 4 | pevná | – | – |
| 11 | rovinj | 11 | oddech | 3×5 | 12 | 5 | 1/5 | – | 13320 | 36.830 % | 1 | 228 | 754 | 4 | 4815 | 4816 | – |
| 12 | rovinj | 12 | oddech | 4×3 | 12 | 5 | 2/6 | – | 464 | 35.590 % | 1 | 24 | 130 | 4 | 430 | 431 | – |
| 13 | rovinj | 13 | běžná | 6×2 | 9 | 5 | 4/1 | – | 96 | 50.000 % | 1 | 24 | 123 | 4 | 2537 | 2538 | – |
| 14 | rovinj | 14 | běžná | 3×5 | 14 | 5 | 3/4 | – | 1820 | 47.660 % | 1 | 40 | 195 | 4 | 1085 | 1086 | – |
| 15 | rovinj | 15 | těžká | 3×4 | 10 | 5 | 3/3 | – | 465 | 1.327 % | 6 | 278 | 573 | 4 | 904 | 905 | – |
| 16 | rovinj | 16 | oddech | 5×3 | 12 | 5 | 4/2 | – | 1164 | 49.188 % | 1 | 11 | 70 | 4 | 3783 | 3784 | – |
| 17 | rovinj | 17 | běžná | 6×3 | 16 | 5 | 5/4 | – | 3210210 | 52.000 % | 1 | 1633 | 5020 | 3 | 285 | 286 | – |
| 18 | rovinj | 18 | běžná | 4×3 | 11 | 5 | 1/4 | – | 5 | 25.000 % | 2 | 3 | 19 | 4 | 11435 | 11436 | 1 |
| 19 | rovinj | 19 | běžná | 3×4 | 10 | 5 | 3/3 | – | 72 | 49.704 % | 1 | 9 | 56 | 4 | 325 | 326 | – |
| 20 | rovinj | 20 | finále | 6×3 | 16 | 5 | 6/3 | – | 752172 | 1.179 % | 3 | 983 | 3130 | 4 | 885 | 886 | – |
| 21 | split | 1 | výuka | 4×2 | 6 | 6 | 3/3 | dodávky 1 | 20 | 100.000 % | 0 | 0 | 16 | 0 | pevná | – | – |
| 22 | split | 2 | oddech | 3×5 | 14 | 5 | 3/5 | dodávky 1 | 301966 | 47.332 % | 1 | 645 | 1403 | 1 | 2185 | 2186 | – |
| 23 | split | 3 | běžná | 5×2 | 8 | 6 | 1/7 | dodávky 1 | 2784 | 34.778 % | 1 | 176 | 532 | 0 | 286 | 287 | – |
| 24 | split | 4 | běžná | 5×2 | 8 | 6 | 4/2 | dodávky 2 | 672 | 17.871 % | 2 | 159 | 363 | 2 | 1630 | 1631 | – |
| 25 | split | 5 | těžká | 4×4 | 14 | 6 | 2/7 | dodávky 3 | 34386 | 1.247 % | 5 | 157 | 337 | 3 | 3 | 4 | – |
| 26 | split | 6 | oddech | 3×5 | 14 | 5 | 4/4 | dodávky 1 | 571620 | 44.428 % | 1 | 216 | 985 | 1 | 1094 | 1095 | – |
| 27 | split | 7 | oddech | 3×5 | 14 | 5 | 6/3 | dodávky 1 | 713872 | 42.792 % | 1 | 573 | 2232 | 1 | 1023 | 1024 | – |
| 28 | split | 8 | běžná | 6×2 | 10 | 6 | 1/6 | dodávky 2 | 431760 | 37.452 % | 1 | 2028 | 5384 | 0 | 14 | 15 | – |
| 29 | split | 9 | běžná | 2×4 | 8 | 6 | 1/6 | dodávky 2 | 84 | 17.130 % | 4 | 80 | 203 | 3 | 61 | 62 | – |
| 30 | split | 10 | těžká | 3×5 | 15 | 6 | 7/2 | dodávky 2 | 100334 | 1.385 % | 5 | 504 | 1335 | 3 | 238 | 239 | – |
| 31 | split | 11 | oddech | 3×5 | 14 | 5 | 5/4 | dodávky 1 | 10060 | 43.171 % | 1 | 36 | 197 | 2 | 452 | 453 | – |
| 32 | split | 12 | oddech | 2×5 | 8 | 5 | 4/2 | dodávky 1 | 336 | 50.000 % | 1 | 168 | 364 | 2 | 2342 | 2343 | – |
| 33 | split | 13 | běžná | 5×2 | 9 | 6 | 1/5 | dodávky 2 | 1296 | 8.883 % | 5 | 168 | 214 | 3 | 306 | 307 | – |
| 34 | split | 14 | běžná | 5×4 | 17 | 6 | 3/4 | dodávky 1 | 88873320 | 8.399 % | 3 | 2188 | 5659 | 3 | 944 | 945 | – |
| 35 | split | 15 | těžká | 4×4 | 15 | 6 | 4/2 | dodávky 2 | 11006 | 0.488 % | 8 | 83 | 143 | 4 | 82 | 83 | – |
| 36 | split | 16 | oddech | 3×4 | 12 | 5 | 3/2 | dodávky 1 | 460 | 48.785 % | 1 | 10 | 59 | 4 | 1823 | 1824 | – |
| 37 | split | 17 | běžná | 4×4 | 13 | 6 | 4/3 | dodávky 2 | 252190 | 8.479 % | 3 | 607 | 1271 | 3 | 963 | 964 | – |
| 38 | split | 18 | běžná | 4×5 | 18 | 6 | 3/7 | dodávky 1 | 1407736896 | 7.163 % | 2 | 6698 | 27406 | 3 | 74 | 75 | – |
| 39 | split | 19 | běžná | 2×4 | 8 | 6 | 5/1 | dodávky 1 | 336 | 7.986 % | 5 | 350 | 558 | 4 | 511 | 512 | – |
| 40 | split | 20 | finále | 3×5 | 14 | 6 | 7/1 | dodávky 2 | 1260 | 0.001 % | 6 | 4221 | 15599 | 3 | 158 | 159 | – |
| 41 | kotor | 1 | výuka | 5×2 | 7 | 7 | 4/3 | závory 1 | 420 | 100.000 % | 0 | 0 | 56 | 0 | pevná | – | – |
| 42 | kotor | 2 | oddech | 5×3 | 14 | 6 | 4/2 | dodávky 1, závory 1 | 4042 | 39.410 % | 1 | 17 | 110 | 2 | 7813 | 7814 | – |
| 43 | kotor | 3 | běžná | 2×5 | 9 | 7 | 2/5 | dodávky 2, závory 1 | 81 | 10.069 % | 2 | 35 | 71 | 3 | 4638 | 4639 | – |
| 44 | kotor | 4 | běžná | 3×5 | 12 | 7 | 4/3 | dodávky 2, závory 2 | 420 | 6.764 % | 2 | 267 | 604 | 3 | 5789 | 5790 | – |
| 45 | kotor | 5 | těžká | 5×3 | 12 | 7 | 6/3 | dodávky 2, závory 2 | 5468 | 1.188 % | 7 | 395 | 874 | 1 | 4833 | 4834 | – |
| 46 | kotor | 6 | oddech | 6×3 | 14 | 6 | 6/3 | dodávky 1, závory 1 | 145622424 | 38.232 % | 1 | 20043 | 83506 | 0 | 5281 | 5282 | – |
| 47 | kotor | 7 | oddech | 3×6 | 14 | 6 | 3/5 | dodávky 1, závory 1 | 1153268 | 37.340 % | 1 | 837 | 1834 | 3 | 984 | 985 | – |
| 48 | kotor | 8 | běžná | 6×3 | 14 | 7 | 3/5 | dodávky 1, závory 1 | 26850 | 8.023 % | 1 | 354 | 731 | 3 | 3064 | 3065 | – |
| 49 | kotor | 9 | běžná | 4×4 | 13 | 7 | 5/2 | dodávky 1, závory 1 | 2592 | 14.010 % | 2 | 480 | 1354 | 3 | 3109 | 3110 | – |
| 50 | kotor | 10 | těžká | 5×3 | 13 | 7 | 3/4 | dodávky 2, závory 2 | 13818 | 0.649 % | 9 | 467 | 980 | 3 | 115 | 116 | – |
| 51 | kotor | 11 | oddech | 3×4 | 10 | 6 | 4/2 | dodávky 1, závory 1 | 48 | 50.000 % | 1 | 11 | 37 | 3 | 3101 | 3102 | – |
| 52 | kotor | 12 | oddech | 3×4 | 9 | 6 | 4/2 | dodávky 1, závory 1 | 2274 | 45.667 % | 1 | 117 | 275 | 1 | 9375 | 9376 | – |
| 53 | kotor | 13 | běžná | 2×6 | 10 | 7 | 3/5 | dodávky 2, závory 1 | 672 | 11.420 % | 3 | 79 | 139 | 2 | 4310 | 4311 | – |
| 54 | kotor | 14 | běžná | 3×5 | 12 | 7 | 3/5 | dodávky 2, závory 1 | 2640 | 33.591 % | 1 | 107 | 252 | 2 | 198 | 199 | – |
| 55 | kotor | 15 | těžká | 6×3 | 13 | 7 | 4/5 | dodávky 3, závory 2 | 162 | 0.294 % | 9 | 77 | 114 | 4 | 1281 | 1282 | – |
| 56 | kotor | 16 | oddech | 3×5 | 11 | 6 | 4/2 | dodávky 1, závory 1 | 25620 | 45.701 % | 1 | 106 | 342 | 2 | 9325 | 9326 | – |
| 57 | kotor | 17 | běžná | 4×3 | 10 | 7 | 6/1 | dodávky 1, závory 1 | 10360 | 17.349 % | 2 | 141 | 352 | 1 | 5796 | 5797 | – |
| 58 | kotor | 18 | běžná | 4×3 | 10 | 7 | 3/4 | dodávky 2, závory 1 | 339 | 6.937 % | 1 | 49 | 120 | 3 | 6933 | 6934 | – |
| 59 | kotor | 19 | běžná | 4×3 | 10 | 7 | 2/5 | dodávky 1, závory 1 | 1215 | 8.346 % | 5 | 324 | 714 | 3 | 13735 | 13736 | 1 |
| 60 | kotor | 20 | finále | 4×6 | 19 | 7 | 3/6 | dodávky 2, závory 2 | 533400 | 0.001 % | 16 | 2140 | 4980 | 3 | 38 | 39 | – |
| 61 | venice | 1 | výuka | 6×2 | 8 | 8 | 4/4 | směrovky 1 | 70 | 100.000 % | 0 | 0 | 25 | 0 | pevná | – | – |
| 62 | venice | 2 | oddech | 4×4 | 14 | 7 | 7/4 | dodávky 1, směrovky 1 | 108633808 | 50.555 % | 1 | 6965 | 25470 | 0 | 3951 | 3952 | – |
| 63 | venice | 3 | běžná | 5×3 | 12 | 8 | 6/3 | dodávky 2, závory 1, směrovky 2 | 39115 | 5.599 % | 1 | 774 | 1888 | 1 | 8519 | 8520 | – |
| 64 | venice | 4 | běžná | 3×4 | 11 | 8 | 7/1 | dodávky 2, závory 1, směrovky 1 | 3442 | 2.586 % | 4 | 200 | 466 | 2 | 7774 | 7775 | – |
| 65 | venice | 5 | těžká | 6×3 | 13 | 8 | 4/4 | dodávky 3, závory 2, směrovky 3 | 1441254 | 3.958 % | 3 | 4635 | 12294 | 2 | 10037 | 10038 | 1 |
| 66 | venice | 6 | oddech | 5×3 | 14 | 7 | 6/2 | dodávky 1, směrovky 1 | 22018392 | 34.423 % | 1 | 4703 | 15643 | 1 | 1533 | 1534 | – |
| 67 | venice | 7 | oddech | 4×4 | 14 | 7 | 6/3 | dodávky 1, směrovky 1 | 13488174 | 34.272 % | 1 | 2624 | 8147 | 1 | 6774 | 6775 | – |
| 68 | venice | 8 | běžná | 3×5 | 13 | 8 | 4/4 | dodávky 1, závory 2, směrovky 2 | 65234 | 11.808 % | 1 | 461 | 1058 | 1 | 1344 | 1345 | – |
| 69 | venice | 9 | běžná | 3×6 | 13 | 8 | 3/5 | dodávky 1, závory 2, směrovky 2 | 2115 | 13.694 % | 1 | 271 | 618 | 3 | 16165 | 16166 | 1 |
| 70 | venice | 10 | těžká | 5×5 | 20 | 8 | 5/6 | dodávky 2, závory 2, směrovky 2 | 946811632 | 0.989 % | 7 | 15340 | 34284 | 3 | 1308 | 1309 | – |
| 71 | venice | 11 | oddech | 4×4 | 14 | 7 | 3/6 | dodávky 1, směrovky 1 | 943296 | 37.869 % | 1 | 671 | 1704 | 2 | 5991 | 5992 | – |
| 72 | venice | 12 | oddech | 3×4 | 10 | 7 | 2/5 | dodávky 1, směrovky 1 | 1580 | 40.956 % | 1 | 108 | 365 | 3 | 4017 | 4018 | – |
| 73 | venice | 13 | běžná | 4×4 | 12 | 8 | 2/6 | dodávky 2, závory 1, směrovky 2 | 7455 | 7.496 % | 1 | 148 | 397 | 1 | 4421 | 4422 | – |
| 74 | venice | 14 | běžná | 6×3 | 15 | 7 | 2/5 | dodávky 2, závory 1, směrovky 2 | 3143516 | 7.261 % | 2 | 1000 | 1832 | 2 | 768 | 50769 | 1, 2 |
| 75 | venice | 15 | těžká | 6×4 | 20 | 8 | 3/7 | dodávky 3, závory 2, směrovky 3 | 1878033 | 0.707 % | 4 | 897 | 2612 | 3 | 4634 | 4635 | – |
| 76 | venice | 16 | oddech | 3×5 | 14 | 7 | 7/4 | dodávky 1, směrovky 1 | 58956 | 41.757 % | 1 | 527 | 1323 | 1 | 2388 | 2389 | – |
| 77 | venice | 17 | běžná | 6×4 | 20 | 8 | 5/5 | dodávky 1, závory 1, směrovky 1 | 6046032722 | 3.124 % | 1 | 7774 | 23426 | 1 | 1325 | 1326 | – |
| 78 | venice | 18 | běžná | 4×4 | 14 | 8 | 6/2 | dodávky 1, závory 1, směrovky 2 | 12600 | 7.936 % | 1 | 269 | 805 | 3 | 127 | 128 | – |
| 79 | venice | 19 | běžná | 6×4 | 20 | 8 | 6/5 | dodávky 2, závory 1, směrovky 1 | 4672224 | 7.584 % | 1 | 894 | 2385 | 3 | 964 | 965 | – |
| 80 | venice | 20 | finále | 5×5 | 20 | 8 | 7/4 | dodávky 2, závory 2, směrovky 2 | 2311920 | 0.002 % | 13 | 4140 | 13518 | 4 | 551 | 552 | – |
| 81 | athinios | 1 | výuka | 5×2 | 9 | 9 | 5/4 | dvojice 1 | 126 | 100.000 % | 0 | 0 | 30 | 0 | pevná | – | – |
| 82 | athinios | 2 | oddech | 3×5 | 14 | 8 | 7/1 | dodávky 1, dvojice 1 | 9570 | 30.033 % | 1 | 160 | 446 | 4 | 16445 | 16446 | 1 |
| 83 | athinios | 3 | běžná | 5×4 | 20 | 9 | 7/6 | dodávky 2, směrovky 1, dvojice 1 | 944167704 | 6.760 % | 1 | 8257 | 29684 | 2 | 15230 | 15231 | 1 |
| 84 | athinios | 4 | běžná | 4×4 | 13 | 9 | 6/3 | dodávky 2, závory 1, dvojice 1 | 284466 | 2.270 % | 4 | 1231 | 2214 | 1 | 5136 | 5137 | – |
| 85 | athinios | 5 | těžká | 6×3 | 15 | 10 | 6/5 | dodávky 2, směrovky 2, dvojice 1 | 449096 | 0.359 % | 6 | 1006 | 2558 | 4 | 10194 | 160195 | 1, 3, 3, 4 |
| 86 | athinios | 6 | oddech | 5×3 | 14 | 8 | 4/6 | dodávky 1, dvojice 1 | 2788 | 41.915 % | 1 | 87 | 267 | 3 | 7792 | 7793 | – |
| 87 | athinios | 7 | oddech | 4×4 | 14 | 8 | 6/5 | dodávky 1, dvojice 1 | 19602 | 32.316 % | 1 | 470 | 1110 | 4 | 2734 | 2735 | – |
| 88 | athinios | 8 | běžná | 3×5 | 12 | 9 | 5/4 | dodávky 1, závory 2, dvojice 1 | 11760 | 8.572 % | 2 | 548 | 1112 | 1 | 48244 | 48245 | 1 |
| 89 | athinios | 9 | běžná | 4×5 | 20 | 9 | 6/7 | dodávky 2, směrovky 2, dvojice 1 | 9941092 | 2.537 % | 3 | 1888 | 5329 | 3 | 10942 | 10943 | 1 |
| 90 | athinios | 10 | těžká | 5×5 | 20 | 10 | 6/7 | dodávky 3, závory 2, směrovky 2, dvojice 2 | 3035924254 | 0.141 % | 3 | 6360 | 19518 | 3 | 14747 | 64748 | 1, 3 |
| 91 | athinios | 11 | oddech | 5×3 | 14 | 8 | 7/5 | dodávky 1, dvojice 1 | 9144 | 33.737 % | 1 | 151 | 492 | 4 | 10360 | 10361 | 1 |
| 92 | athinios | 12 | oddech | 4×4 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 895727 | 31.317 % | 1 | 618 | 1754 | 2 | 36837 | 36838 | 1 |
| 93 | athinios | 13 | běžná | 4×6 | 20 | 9 | 7/4 | dodávky 1, závory 2, dvojice 1 | 111639823 | 2.916 % | 1 | 4198 | 12283 | 1 | 30231 | 30232 | 1 |
| 94 | athinios | 14 | běžná | 6×4 | 20 | 8 | 5/5 | dodávky 2, závory 1, dvojice 1 | 7719545526 | 2.266 % | 1 | 18703 | 56622 | 2 | 3646 | 53647 | 1, 2 |
| 95 | athinios | 15 | těžká | 4×5 | 20 | 10 | 6/6 | dodávky 3, směrovky 3, dvojice 1 | 288259710 | 1.885 % | 3 | 4699 | 17371 | 3 | 21907 | 171908 | 1, 3, 3, 4 |
| 96 | athinios | 16 | oddech | 4×4 | 14 | 8 | 7/4 | dodávky 1, dvojice 1 | 72239088 | 36.114 % | 1 | 7371 | 24583 | 0 | 17673 | 17674 | 1 |
| 97 | athinios | 17 | běžná | 4×5 | 20 | 9 | 6/3 | dodávky 2, směrovky 1, dvojice 1 | 95401128 | 2.244 % | 2 | 2787 | 8419 | 3 | 6035 | 6036 | – |
| 98 | athinios | 18 | běžná | 4×6 | 20 | 9 | 6/6 | dodávky 1, závory 1, dvojice 1 | 7698053394 | 6.908 % | 2 | 8479 | 27596 | 2 | 5761 | 5762 | – |
| 99 | athinios | 19 | běžná | 4×4 | 13 | 9 | 6/3 | dodávky 2, závory 1, dvojice 1 | 45 | 24.844 % | 2 | 10 | 50 | 4 | 2511 | 2512 | – |
| 100 | athinios | 20 | finále | 4×6 | 20 | 10 | 7/6 | dodávky 2, závory 2, směrovky 3, dvojice 1 | 1454814 | 0.001 % | 6 | 3004 | 11784 | 4 | 5671 | 5672 | – |
| 101 | istanbul | 1 | oddech | 3×6 | 14 | 8 | 6/6 | dodávky 1, závory 1 | 5775 | 41.544 % | 1 | 63 | 272 | 2 | 2790 | 2791 | – |
| 102 | istanbul | 2 | oddech | 3×5 | 14 | 8 | 4/6 | dodávky 1, závory 1 | 13020 | 42.322 % | 1 | 17 | 120 | 3 | 17504 | 17505 | 1 |
| 103 | istanbul | 3 | běžná | 2×6 | 11 | 8 | 5/3 | dodávky 2, závory 1, dvojice 1 | 1308 | 8.262 % | 4 | 136 | 351 | 3 | 16970 | 66971 | 1, 2 |
| 104 | istanbul | 4 | běžná | 4×4 | 13 | 9 | 6/3 | dodávky 2, závory 1, dvojice 1 | 350990 | 2.292 % | 1 | 1553 | 3787 | 2 | 33892 | 33893 | 1 |
| 105 | istanbul | 5 | těžká | 3×6 | 16 | 10 | 6/4 | dodávky 3, dvojice 1 | 24716 | 0.126 % | 4 | 584 | 1353 | 3 | 11341 | 161342 | 1, 3, 3, 4 |
| 106 | istanbul | 6 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 306170 | 31.401 % | 1 | 1900 | 5349 | 4 | 1759 | 1760 | – |
| 107 | istanbul | 7 | oddech | 5×3 | 14 | 8 | 3/7 | dodávky 1, dvojice 1 | 7320 | 35.469 % | 1 | 79 | 415 | 3 | 22447 | 22448 | 1 |
| 108 | istanbul | 8 | běžná | 4×6 | 20 | 9 | 7/6 | dodávky 1, závory 2, dvojice 1 | 54608109072 | 2.763 % | 1 | 32284 | 94617 | 3 | 5835 | 5836 | – |
| 109 | istanbul | 9 | běžná | 3×5 | 12 | 8 | 2/6 | dodávky 1, závory 1, dvojice 1 | 13348 | 4.172 % | 1 | 308 | 636 | 4 | 5586 | 55587 | 1, 2 |
| 110 | istanbul | 10 | těžká | 4×6 | 20 | 10 | 7/6 | dodávky 3, závory 2, dvojice 1 | 7895401736 | 0.194 % | 5 | 8956 | 33591 | 3 | 573 | 50574 | 1, 3 |
| 111 | istanbul | 11 | oddech | 5×3 | 14 | 8 | 6/4 | dodávky 1, dvojice 1 | 141816 | 40.744 % | 1 | 525 | 2004 | 1 | 12531 | 12532 | 1 |
| 112 | istanbul | 12 | oddech | 3×6 | 14 | 8 | 5/6 | dodávky 1, závory 1 | 78948 | 39.731 % | 1 | 141 | 598 | 2 | 17231 | 17232 | 1 |
| 113 | istanbul | 13 | běžná | 6×3 | 16 | 9 | 5/4 | dodávky 2, závory 2, dvojice 1 | 126388680 | 15.066 % | 1 | 7831 | 26164 | 1 | 1239 | 1240 | – |
| 114 | istanbul | 14 | běžná | 4×4 | 15 | 9 | 5/4 | dodávky 2, závory 1, dvojice 1 | 146305 | 3.473 % | 3 | 1261 | 2678 | 3 | 47615 | 47616 | 1 |
| 115 | istanbul | 15 | těžká | 5×4 | 20 | 10 | 5/7 | dodávky 3, dvojice 1 | 6639579736 | 0.105 % | 11 | 54758 | 156514 | 3 | 856 | 150857 | 1, 3, 3, 4 |
| 116 | istanbul | 16 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 112 | 50.000 % | 1 | 4 | 48 | 4 | 16488 | 16489 | 1 |
| 117 | istanbul | 17 | běžná | 3×6 | 15 | 9 | 5/4 | dodávky 2, závory 1, dvojice 1 | 14040 | 4.761 % | 1 | 94 | 258 | 3 | 12163 | 12164 | 1 |
| 118 | istanbul | 18 | běžná | 4×4 | 13 | 8 | 4/6 | dodávky 2, závory 1, dvojice 1 | 2025976 | 3.186 % | 1 | 2987 | 9374 | 2 | 6789 | 56790 | 1, 2 |
| 119 | istanbul | 19 | běžná | 6×3 | 14 | 9 | 5/4 | dodávky 1, závory 1, dvojice 1 | 1340208 | 5.220 % | 1 | 2801 | 7497 | 2 | 22105 | 22106 | 1 |
| 120 | istanbul | 20 | finále | 4×5 | 17 | 10 | 4/7 | dodávky 2, závory 2, dvojice 1 | 188103 | 0.011 % | 14 | 933 | 2469 | 3 | 1326 | 1327 | – |
| 121 | geiranger | 1 | oddech | 5×3 | 14 | 8 | 7/4 | dodávky 1, směrovky 1 | 44155 | 30.500 % | 1 | 164 | 415 | 2 | 9487 | 9488 | – |
| 122 | geiranger | 2 | oddech | 3×5 | 14 | 8 | 6/4 | dodávky 1, směrovky 1 | 298956 | 36.316 % | 1 | 491 | 1209 | 2 | 3404 | 3405 | – |
| 123 | geiranger | 3 | běžná | 5×4 | 20 | 9 | 6/7 | dodávky 1, směrovky 1, dvojice 1 | 11627556 | 7.339 % | 1 | 914 | 2473 | 3 | 1082 | 1083 | – |
| 124 | geiranger | 4 | běžná | 5×2 | 10 | 8 | 4/4 | dodávky 1, směrovky 2, dvojice 1 | 1992 | 7.352 % | 2 | 686 | 1293 | 3 | 4202 | 54203 | 1, 2 |
| 125 | geiranger | 5 | těžká | 5×4 | 20 | 10 | 6/4 | dodávky 3, směrovky 2, dvojice 1 | 2757012 | 0.113 % | 5 | 315 | 489 | 4 | 26199 | 76200 | 1, 3 |
| 126 | geiranger | 6 | oddech | 4×4 | 14 | 8 | 5/5 | dodávky 1, směrovky 1 | 36311616 | 30.443 % | 1 | 2969 | 8118 | 1 | 16757 | 16758 | 1 |
| 127 | geiranger | 7 | oddech | 3×5 | 14 | 8 | 5/4 | dodávky 1, dvojice 1 | 18000 | 50.000 % | 1 | 9 | 301 | 3 | 23139 | 23140 | 1 |
| 128 | geiranger | 8 | běžná | 3×4 | 12 | 8 | 2/6 | dodávky 2, směrovky 2, dvojice 1 | 55342 | 4.497 % | 2 | 680 | 1620 | 2 | 19869 | 69870 | 1, 2 |
| 129 | geiranger | 9 | běžná | 3×4 | 11 | 8 | 3/7 | dodávky 2, směrovky 2, dvojice 1 | 816 | 2.510 % | 2 | 263 | 656 | 3 | 4751 | 54752 | 1, 2 |
| 130 | geiranger | 10 | těžká | 6×3 | 18 | 10 | 7/6 | dodávky 3, směrovky 3, dvojice 1 | 16206680 | 1.156 % | 3 | 2096 | 5050 | 1 | 18735 | 18736 | 1 |
| 131 | geiranger | 11 | oddech | 5×3 | 14 | 8 | 4/7 | dodávky 1, dvojice 1 | 8736 | 47.629 % | 1 | 42 | 148 | 2 | 1962 | 1963 | – |
| 132 | geiranger | 12 | oddech | 5×3 | 14 | 8 | 4/7 | dodávky 1, dvojice 1 | 8802647 | 30.427 % | 1 | 2463 | 9823 | 1 | 1246 | 1247 | – |
| 133 | geiranger | 13 | běžná | 4×4 | 14 | 9 | 5/5 | dodávky 2, směrovky 2, dvojice 1 | 1314408 | 6.650 % | 1 | 463 | 1368 | 4 | 25951 | 25952 | 1 |
| 134 | geiranger | 14 | běžná | 5×4 | 20 | 9 | 6/7 | dodávky 2, směrovky 2, dvojice 1 | 650960084 | 4.901 % | 1 | 1872 | 5106 | 4 | 3146 | 3147 | – |
| 135 | geiranger | 15 | těžká | 4×5 | 20 | 10 | 7/7 | dodávky 2, směrovky 2, dvojice 1 | 41915840 | 0.503 % | 3 | 10121 | 31411 | 3 | 8864 | 8865 | – |
| 136 | geiranger | 16 | oddech | 5×3 | 14 | 8 | 4/7 | dodávky 1, směrovky 1 | 12866189 | 35.242 % | 1 | 923 | 4205 | 0 | 5836 | 5837 | – |
| 137 | geiranger | 17 | běžná | 6×3 | 18 | 9 | 6/3 | dodávky 1, směrovky 2, dvojice 1 | 127394491 | 3.675 % | 6 | 3432 | 9035 | 3 | 46142 | 46143 | 1 |
| 138 | geiranger | 18 | běžná | 5×4 | 20 | 9 | 7/5 | dodávky 2, směrovky 1, dvojice 1 | 437734576 | 2.677 % | 2 | 6637 | 22868 | 1 | 1744 | 1745 | – |
| 139 | geiranger | 19 | běžná | 4×4 | 13 | 9 | 4/5 | dodávky 2, směrovky 2, dvojice 1 | 12777 | 4.646 % | 2 | 288 | 670 | 3 | 3034 | 3035 | – |
| 140 | geiranger | 20 | finále | 4×5 | 20 | 10 | 4/7 | dodávky 3, směrovky 2, dvojice 1 | 13797540 | 0.001 % | 10 | 3215 | 10579 | 3 | 671 | 672 | – |
| 141 | hamburg | 1 | oddech | 5×3 | 14 | 8 | 7/3 | dodávky 1, závory 1 | 105186 | 34.252 % | 1 | 741 | 1764 | 3 | 13130 | 13131 | 1 |
| 142 | hamburg | 2 | oddech | 5×3 | 14 | 8 | 5/7 | dodávky 1, směrovky 1 | 103146 | 39.674 % | 1 | 160 | 504 | 2 | 7394 | 7395 | – |
| 143 | hamburg | 3 | běžná | 4×5 | 20 | 9 | 6/7 | dodávky 1, směrovky 2, dvojice 1 | 331136263 | 4.257 % | 2 | 4171 | 11885 | 2 | 8348 | 8349 | – |
| 144 | hamburg | 4 | běžná | 6×2 | 11 | 9 | 7/2 | dodávky 2, směrovky 2, dvojice 1 | 1527 | 10.869 % | 1 | 191 | 445 | 4 | 8298 | 8299 | – |
| 145 | hamburg | 5 | těžká | 5×5 | 20 | 10 | 6/6 | dodávky 2, závory 2, směrovky 3, dvojice 1 | 1378286274 | 0.148 % | 3 | 45969 | 150558 | 4 | 10783 | 60784 | 1, 3 |
| 146 | hamburg | 6 | oddech | 3×6 | 14 | 8 | 5/5 | dodávky 1, závory 1 | 2254814 | 44.949 % | 1 | 868 | 2507 | 1 | 14169 | 14170 | 1 |
| 147 | hamburg | 7 | oddech | 5×3 | 14 | 8 | 6/5 | dodávky 1, závory 1 | 31056 | 57.960 % | 1 | 176 | 514 | 4 | 6212 | 6213 | – |
| 148 | hamburg | 8 | běžná | 6×3 | 15 | 8 | 6/2 | dodávky 2, závory 1, směrovky 2 | 102468 | 9.849 % | 1 | 402 | 872 | 3 | 39750 | 89751 | 1, 2 |
| 149 | hamburg | 9 | běžná | 6×3 | 16 | 8 | 4/5 | dodávky 2, směrovky 1, dvojice 1 | 25024 | 4.010 % | 3 | 90 | 224 | 4 | 5315 | 55316 | 1, 2 |
| 150 | hamburg | 10 | těžká | 6×3 | 15 | 10 | 4/6 | dodávky 3, závory 2, směrovky 3, dvojice 1 | 57972 | 0.223 % | 10 | 1903 | 4013 | 3 | 21605 | 21606 | 1 |
| 151 | hamburg | 11 | oddech | 5×3 | 14 | 8 | 7/5 | dodávky 1, směrovky 1 | 393386 | 34.118 % | 1 | 1138 | 3287 | 3 | 10690 | 10691 | 1 |
| 152 | hamburg | 12 | oddech | 5×3 | 14 | 8 | 5/7 | dodávky 1, závory 1 | 577552 | 37.487 % | 1 | 1250 | 3975 | 1 | 11612 | 11613 | 1 |
| 153 | hamburg | 13 | běžná | 5×3 | 14 | 8 | 3/5 | dodávky 1, směrovky 2, dvojice 1 | 259356 | 3.404 % | 1 | 547 | 1528 | 2 | 4332 | 54333 | 1, 2 |
| 154 | hamburg | 14 | běžná | 3×4 | 10 | 8 | 3/5 | dodávky 2, směrovky 1, dvojice 1 | 2686 | 7.862 % | 2 | 266 | 642 | 2 | 16083 | 66084 | 1, 2 |
| 155 | hamburg | 15 | těžká | 5×5 | 20 | 10 | 7/6 | dodávky 3, závory 2, směrovky 2 | 12403858 | 0.131 % | 5 | 1648 | 3942 | 2 | 45938 | 195939 | 1, 3, 3, 4 |
| 156 | hamburg | 16 | oddech | 4×4 | 14 | 8 | 6/6 | dodávky 1, směrovky 1 | 2228726 | 37.523 % | 1 | 1017 | 3906 | 1 | 5880 | 5881 | – |
| 157 | hamburg | 17 | běžná | 6×4 | 20 | 9 | 7/6 | dodávky 1, závory 2, směrovky 2 | 250859595 | 6.646 % | 1 | 1905 | 5243 | 3 | 8896 | 8897 | – |
| 158 | hamburg | 18 | běžná | 3×6 | 14 | 8 | 7/2 | dodávky 2, závory 1, směrovky 1 | 252066 | 32.619 % | 1 | 832 | 1562 | 1 | 8869 | 58870 | 1, 2 |
| 159 | hamburg | 19 | běžná | 3×6 | 15 | 9 | 3/6 | dodávky 2, závory 1, dvojice 1 | 6120 | 3.252 % | 2 | 418 | 899 | 4 | 12976 | 12977 | 1 |
| 160 | hamburg | 20 | finále | 6×4 | 20 | 10 | 7/7 | dodávky 3, závory 2, směrovky 3, dvojice 1 | 1097056 | 0.000 % | 5 | 4356 | 19094 | 3 | 5213 | 5214 | – |
| 161 | copenhagen | 1 | výuka | 5×3 | 12 | 9 | 6/6 | dodávky 1, plachty 1 | 35310 | 100.000 % | 0 | 0 | 174 | 0 | 1689 | 1690 | – |
| 162 | copenhagen | 2 | oddech | 3×5 | 14 | 8 | 5/7 | dodávky 1, plachty 2 | 2155856 | 38.259 % | 1 | 915 | 2862 | 1 | 13300 | 13301 | 1 |
| 163 | copenhagen | 3 | běžná | 3×6 | 15 | 9 | 5/4 | dodávky 2, směrovky 2, plachty 4 | 45960 | 18.247 % | 1 | 220 | 688 | 3 | 4512 | 4513 | – |
| 164 | copenhagen | 4 | běžná | 4×5 | 20 | 9 | 7/6 | dodávky 2, směrovky 1, plachty 4 | 3426684 | 7.753 % | 2 | 3953 | 8021 | 4 | 2877 | 2878 | – |
| 165 | copenhagen | 5 | těžká | 4×5 | 20 | 10 | 4/6 | dodávky 3, směrovky 3, plachty 5 | 14682434 | 0.362 % | 5 | 1868 | 5102 | 3 | 588 | 589 | – |
| 166 | copenhagen | 6 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, plachty 2 | 820831 | 33.617 % | 1 | 732 | 2291 | 1 | 3342 | 3343 | – |
| 167 | copenhagen | 7 | oddech | 4×4 | 14 | 8 | 4/6 | dodávky 1, plachty 2 | 3880 | 44.395 % | 1 | 41 | 160 | 4 | 1415 | 1416 | – |
| 168 | copenhagen | 8 | běžná | 3×5 | 14 | 9 | 5/7 | dodávky 1, směrovky 1, plachty 2 | 14033 | 4.098 % | 2 | 288 | 850 | 4 | 13106 | 13107 | 1 |
| 169 | copenhagen | 9 | běžná | 5×4 | 20 | 9 | 6/7 | dodávky 2, směrovky 2, plachty 3 | 343140 | 2.899 % | 2 | 294 | 704 | 4 | 11636 | 11637 | 1 |
| 170 | copenhagen | 10 | těžká | 3×6 | 17 | 10 | 6/5 | dodávky 3, směrovky 2, plachty 4 | 1573341 | 0.904 % | 3 | 788 | 1397 | 3 | 4009 | 4010 | – |
| 171 | copenhagen | 11 | oddech | 5×3 | 14 | 8 | 5/5 | dodávky 1, plachty 2 | 2508414 | 41.437 % | 1 | 4541 | 12768 | 1 | 3047 | 3048 | – |
| 172 | copenhagen | 12 | oddech | 5×3 | 14 | 8 | 7/5 | dodávky 1, plachty 2 | 36713 | 44.414 % | 1 | 273 | 847 | 4 | 7806 | 7807 | – |
| 173 | copenhagen | 13 | běžná | 5×4 | 17 | 9 | 5/5 | dodávky 1, směrovky 1, plachty 2 | 248592 | 10.483 % | 1 | 87 | 454 | 3 | 2645 | 2646 | – |
| 174 | copenhagen | 14 | běžná | 5×4 | 20 | 9 | 6/6 | dodávky 1, směrovky 1, plachty 2 | 64437288 | 4.390 % | 6 | 7862 | 19439 | 2 | 19166 | 19167 | 1 |
| 175 | copenhagen | 15 | těžká | 4×5 | 20 | 10 | 7/7 | dodávky 3, směrovky 2, plachty 4 | 551464232 | 0.228 % | 7 | 949 | 2491 | 3 | 11170 | 11171 | 1 |
| 176 | copenhagen | 16 | oddech | 5×3 | 14 | 8 | 4/7 | dodávky 1, plachty 2 | 19795009 | 32.562 % | 1 | 3672 | 12477 | 0 | 2635 | 2636 | – |
| 177 | copenhagen | 17 | běžná | 4×3 | 11 | 9 | 6/3 | dodávky 2, směrovky 2, plachty 4 | 320 | 5.367 % | 5 | 91 | 220 | 3 | 16058 | 16059 | 1 |
| 178 | copenhagen | 18 | běžná | 4×5 | 20 | 9 | 6/7 | dodávky 2, směrovky 2, plachty 3 | 3192520 | 9.199 % | 1 | 127 | 310 | 3 | 8791 | 8792 | – |
| 179 | copenhagen | 19 | běžná | 3×6 | 16 | 9 | 4/7 | dodávky 2, směrovky 1, plachty 4 | 2156932 | 9.181 % | 1 | 1542 | 4180 | 2 | 471 | 472 | – |
| 180 | copenhagen | 20 | finále | 5×4 | 20 | 10 | 7/7 | dodávky 2, směrovky 3, plachty 6 | 8553606 | 0.011 % | 8 | 1614 | 5243 | 3 | 251 | 252 | – |
| 181 | stockholm | 1 | oddech | 4×4 | 14 | 8 | 6/4 | dodávky 1, plachty 2 | 163172 | 33.531 % | 1 | 500 | 1342 | 3 | 838 | 839 | – |
| 182 | stockholm | 2 | oddech | 5×3 | 14 | 8 | 5/4 | dodávky 1, plachty 2 | 1347287 | 32.404 % | 1 | 404 | 1250 | 2 | 1400 | 1401 | – |
| 183 | stockholm | 3 | běžná | 5×5 | 20 | 9 | 7/5 | dodávky 2, závory 2, plachty 3 | 16963878 | 3.618 % | 1 | 4110 | 8580 | 1 | 8359 | 8360 | – |
| 184 | stockholm | 4 | běžná | 6×4 | 20 | 9 | 3/6 | dodávky 2, závory 1, plachty 4 | 281642439 | 5.462 % | 1 | 3585 | 11309 | 3 | 10304 | 10305 | 1 |
| 185 | stockholm | 5 | těžká | 4×6 | 20 | 10 | 7/7 | dodávky 2, závory 2, plachty 4 | 9805422 | 0.284 % | 6 | 2124 | 6394 | 4 | 3262 | 3263 | – |
| 186 | stockholm | 6 | oddech | 3×5 | 14 | 8 | 5/6 | dodávky 1, plachty 2 | 33518 | 33.654 % | 1 | 135 | 445 | 2 | 6356 | 6357 | – |
| 187 | stockholm | 7 | oddech | 4×4 | 14 | 8 | 6/2 | dodávky 1, plachty 2 | 520320 | 31.423 % | 1 | 596 | 2087 | 4 | 1852 | 1853 | – |
| 188 | stockholm | 8 | běžná | 4×6 | 20 | 9 | 4/6 | dodávky 1, závory 1, plachty 4 | 1112630244 | 2.014 % | 2 | 5816 | 19869 | 4 | 11979 | 11980 | 1 |
| 189 | stockholm | 9 | běžná | 3×6 | 14 | 9 | 4/5 | dodávky 2, závory 1, plachty 4 | 996833 | 3.323 % | 8 | 1738 | 5112 | 3 | 10948 | 10949 | 1 |
| 190 | stockholm | 10 | těžká | 4×6 | 20 | 10 | 6/6 | dodávky 3, závory 2, plachty 6 | 293159848 | 0.124 % | 5 | 5348 | 15395 | 3 | 27967 | 77968 | 1, 3 |
| 191 | stockholm | 11 | oddech | 3×5 | 14 | 8 | 5/7 | dodávky 1, plachty 2 | 64879512 | 30.951 % | 1 | 4226 | 13934 | 1 | 2764 | 2765 | – |
| 192 | stockholm | 12 | oddech | 6×3 | 14 | 8 | 6/6 | dodávky 1, závory 1 | 38634 | 31.417 % | 1 | 693 | 2203 | 3 | 645 | 646 | – |
| 193 | stockholm | 13 | běžná | 6×4 | 20 | 9 | 4/6 | dodávky 2, závory 2, plachty 3 | 36176964 | 7.466 % | 1 | 744 | 2444 | 3 | 33447 | 33448 | 1 |
| 194 | stockholm | 14 | běžná | 6×4 | 20 | 9 | 7/6 | dodávky 2, závory 1, plachty 3 | 87602158 | 5.140 % | 3 | 1509 | 3942 | 2 | 37463 | 37464 | 1 |
| 195 | stockholm | 15 | těžká | 4×5 | 16 | 10 | 5/7 | dodávky 3, závory 2, plachty 6 | 10856862 | 2.995 % | 3 | 2370 | 5685 | 1 | 14450 | 14451 | 1 |
| 196 | stockholm | 16 | oddech | 3×5 | 14 | 8 | 7/5 | dodávky 1, plachty 2 | 44625 | 34.474 % | 1 | 248 | 946 | 3 | 6667 | 6668 | – |
| 197 | stockholm | 17 | běžná | 3×6 | 16 | 9 | 3/7 | dodávky 2, závory 1, plachty 4 | 94347 | 5.226 % | 2 | 112 | 341 | 3 | 18684 | 18685 | 1 |
| 198 | stockholm | 18 | běžná | 4×4 | 14 | 9 | 3/6 | dodávky 1, závory 1, plachty 2 | 6712 | 5.114 % | 1 | 103 | 261 | 4 | 24503 | 24504 | 1 |
| 199 | stockholm | 19 | běžná | 4×4 | 15 | 9 | 5/4 | dodávky 1, závory 1, plachty 2 | 372704 | 9.773 % | 1 | 736 | 1946 | 2 | 17968 | 17969 | 1 |
| 200 | stockholm | 20 | finále | 6×4 | 20 | 10 | 5/7 | dodávky 2, závory 2, plachty 5 | 182611600 | 0.000 % | 17 | 18638 | 72882 | 4 | 543 | 544 | – |
| 201 | helsinki | 1 | oddech | 4×4 | 14 | 8 | 6/2 | dvojice 1 | 37800 | 41.291 % | 1 | 154 | 537 | 4 | 2188 | 2189 | – |
| 202 | helsinki | 2 | oddech | 4×4 | 14 | 8 | 3/5 | dvojice 1 | 9800 | 48.506 % | 1 | 29 | 184 | 4 | 45213 | 45214 | 1 |
| 203 | helsinki | 3 | běžná | 5×4 | 20 | 9 | 6/4 | směrovky 2, plachty 3 | 55917741 | 6.641 % | 3 | 2906 | 8408 | 4 | 24707 | 24708 | 1 |
| 204 | helsinki | 4 | běžná | 5×4 | 20 | 9 | 6/6 | směrovky 2, plachty 3 | 65678568 | 3.404 % | 1 | 4453 | 15043 | 4 | 43976 | 43977 | 1 |
| 205 | helsinki | 5 | těžká | 5×4 | 20 | 10 | 7/6 | směrovky 3, plachty 5 | 584926777 | 0.896 % | 3 | 13780 | 41710 | 4 | 45257 | 195258 | 1, 3, 3, 4 |
| 206 | helsinki | 6 | oddech | 3×4 | 12 | 7 | 5/2 | plachty 2 | 882 | 45.418 % | 1 | 36 | 190 | 4 | 22665 | 72666 | 1, 2 |
| 207 | helsinki | 7 | oddech | 3×5 | 14 | 8 | 6/5 | směrovky 1 | 500 | 31.250 % | 2 | 6 | 51 | 4 | 46912 | 46913 | 1 |
| 208 | helsinki | 8 | běžná | 4×5 | 20 | 9 | 5/6 | směrovky 2, plachty 3 | 4479840 | 3.174 % | 1 | 677 | 1825 | 3 | 47536 | 47537 | 1 |
| 209 | helsinki | 9 | běžná | 6×3 | 16 | 8 | 4/4 | směrovky 2, plachty 2 | 6480 | 2.948 % | 5 | 53 | 140 | 4 | 14349 | 64350 | 1, 2 |
| 210 | helsinki | 10 | těžká | 4×5 | 20 | 10 | 7/7 | směrovky 3, dvojice 1, plachty 6 | 29130084 | 0.209 % | 4 | 11428 | 34048 | 4 | 10383 | 10384 | 1 |
| 211 | helsinki | 11 | oddech | 4×4 | 14 | 8 | 5/6 | směrovky 1 | 280 | 50.000 % | 1 | 3 | 47 | 4 | 31078 | 31079 | 1 |
| 212 | helsinki | 12 | oddech | 5×3 | 14 | 8 | 4/5 | směrovky 1 | 20760 | 41.242 % | 1 | 68 | 300 | 4 | 3655 | 3656 | – |
| 213 | helsinki | 13 | běžná | 4×4 | 13 | 8 | 3/6 | směrovky 2, plachty 2 | 20000 | 3.039 % | 3 | 830 | 1712 | 4 | 36383 | 86384 | 1, 2 |
| 214 | helsinki | 14 | běžná | 4×5 | 20 | 9 | 4/6 | směrovky 1, dvojice 1 | 27851400 | 2.178 % | 2 | 1795 | 5688 | 4 | 8238 | 8239 | – |
| 215 | helsinki | 15 | těžká | 4×5 | 20 | 10 | 6/7 | směrovky 3, dvojice 1, plachty 5 | 1043280 | 0.119 % | 5 | 366 | 785 | 4 | 45492 | 95493 | 1, 3 |
| 216 | helsinki | 16 | oddech | 3×5 | 14 | 8 | 4/7 | směrovky 1 | 84726 | 44.663 % | 1 | 142 | 708 | 4 | 31517 | 31518 | 1 |
| 217 | helsinki | 17 | běžná | 4×5 | 20 | 9 | 6/4 | směrovky 2, plachty 3 | 445197744 | 4.666 % | 1 | 4437 | 15148 | 4 | 10009 | 10010 | 1 |
| 218 | helsinki | 18 | běžná | 4×5 | 20 | 9 | 2/7 | směrovky 1, dvojice 1 | 229408200 | 2.539 % | 2 | 5686 | 20060 | 4 | 37303 | 37304 | 1 |
| 219 | helsinki | 19 | běžná | 4×5 | 20 | 8 | 6/2 | dvojice 1, plachty 4 | 49078116 | 0.820 % | 1 | 2025 | 7539 | 4 | 3400 | 103401 | 1, 2, 3 |
| 220 | helsinki | 20 | finále | 4×5 | 20 | 10 | 4/7 | směrovky 2, dvojice 1, plachty 4 | 110088 | 0.000 % | 10 | 11925 | 76582 | 4 | 522 | 523 | – |
| 221 | tallinn | 1 | výuka | 5×3 | 12 | 9 | 4/6 | dodávky 1, led 1 | 51720 | 100.000 % | 0 | 0 | 271 | 1 | 1377 | 1378 | – |
| 222 | tallinn | 2 | oddech | 5×3 | 14 | 8 | 5/7 | dodávky 1, led 1 | 360 | 41.667 % | 1 | 6 | 55 | 4 | 5836 | 5837 | – |
| 223 | tallinn | 3 | běžná | 4×4 | 15 | 8 | 3/5 | dodávky 2, směrovky 1, led 1 | 10758 | 11.703 % | 2 | 46 | 162 | 4 | 42920 | 92921 | 1, 2 |
| 224 | tallinn | 4 | běžná | 4×4 | 14 | 8 | 6/3 | dodávky 2, směrovky 1, led 1 | 298607 | 2.359 % | 4 | 522 | 1017 | 3 | 20603 | 70604 | 1, 2 |
| 225 | tallinn | 5 | těžká | 5×4 | 20 | 10 | 7/3 | dodávky 3, led 4 | 25528428 | 0.114 % | 6 | 1562 | 4128 | 3 | 10733 | 160734 | 1, 3, 3, 4 |
| 226 | tallinn | 6 | oddech | 3×5 | 14 | 8 | 7/5 | dodávky 1, led 1 | 431166 | 49.576 % | 1 | 2180 | 7330 | 2 | 5911 | 5912 | – |
| 227 | tallinn | 7 | oddech | 4×4 | 14 | 8 | 4/7 | dodávky 1, led 1 | 93816 | 33.402 % | 1 | 722 | 1983 | 2 | 5195 | 5196 | – |
| 228 | tallinn | 8 | běžná | 4×3 | 10 | 9 | 3/6 | dodávky 1, směrovky 1, led 2 | 57 | 8.845 % | 2 | 67 | 153 | 4 | 23284 | 23285 | 1 |
| 229 | tallinn | 9 | běžná | 6×3 | 15 | 9 | 5/5 | dodávky 2, směrovky 1, led 2 | 1080 | 50.000 % | 1 | 2 | 101 | 4 | 9032 | 9033 | – |
| 230 | tallinn | 10 | těžká | 5×4 | 20 | 10 | 7/7 | dodávky 2, směrovky 3, led 2 | 6380132928 | 0.143 % | 7 | 20397 | 60656 | 3 | 42430 | 92431 | 1, 3 |
| 231 | tallinn | 11 | oddech | 4×4 | 14 | 8 | 6/6 | dodávky 1, led 1 | 9072 | 37.867 % | 1 | 248 | 632 | 2 | 906 | 907 | – |
| 232 | tallinn | 12 | oddech | 5×3 | 14 | 8 | 7/5 | dodávky 1, led 1 | 39900 | 34.144 % | 1 | 299 | 971 | 3 | 7915 | 7916 | – |
| 233 | tallinn | 13 | běžná | 5×4 | 20 | 9 | 7/6 | dodávky 2, směrovky 2, led 1 | 134651208 | 2.810 % | 1 | 3366 | 11270 | 2 | 27323 | 27324 | 1 |
| 234 | tallinn | 14 | běžná | 4×5 | 20 | 9 | 7/5 | dodávky 2, směrovky 2, led 1 | 2656662436 | 2.455 % | 3 | 2399 | 8651 | 1 | 8931 | 8932 | – |
| 235 | tallinn | 15 | těžká | 4×5 | 20 | 10 | 3/7 | dodávky 3, směrovky 3, led 2 | 3963973518 | 0.294 % | 3 | 4842 | 14158 | 1 | 41036 | 41037 | 1 |
| 236 | tallinn | 16 | oddech | 4×4 | 14 | 8 | 3/7 | dodávky 1, led 1 | 1654 | 50.000 % | 1 | 2 | 87 | 4 | 4238 | 4239 | – |
| 237 | tallinn | 17 | běžná | 5×4 | 20 | 9 | 5/7 | dodávky 2, směrovky 1, led 2 | 111765360 | 10.993 % | 1 | 1183 | 3705 | 2 | 39545 | 39546 | 1 |
| 238 | tallinn | 18 | běžná | 4×4 | 14 | 8 | 6/2 | dodávky 1, směrovky 1, led 1 | 15456 | 3.689 % | 4 | 497 | 902 | 4 | 7372 | 57373 | 1, 2 |
| 239 | tallinn | 19 | běžná | 3×5 | 12 | 9 | 2/7 | dodávky 2, směrovky 1, led 2 | 3078 | 2.483 % | 7 | 366 | 574 | 3 | 10994 | 10995 | 1 |
| 240 | tallinn | 20 | finále | 4×5 | 20 | 10 | 6/5 | dodávky 3, směrovky 3, led 2 | 26294030 | 0.032 % | 12 | 2340 | 6834 | 4 | 648 | 649 | – |
| 241 | gdansk | 1 | oddech | 4×4 | 14 | 8 | 5/7 | směrovky 1 | 52669 | 33.234 % | 1 | 261 | 768 | 1 | 6769 | 6770 | – |
| 242 | gdansk | 2 | oddech | 4×4 | 14 | 8 | 3/7 | plachty 2 | 5400 | 25.535 % | 1 | 138 | 482 | 4 | 34302 | 34303 | 1 |
| 243 | gdansk | 3 | běžná | 4×4 | 14 | 9 | 4/7 | směrovky 1, led 2 | 1245 | 2.092 % | 6 | 53 | 135 | 4 | 134 | 135 | – |
| 244 | gdansk | 4 | běžná | 4×4 | 14 | 9 | 5/5 | plachty 4, led 2 | 54285 | 14.110 % | 2 | 79 | 252 | 4 | 173 | 174 | – |
| 245 | gdansk | 5 | těžká | 6×3 | 16 | 10 | 7/7 | směrovky 3, plachty 5, led 2 | 554130 | 0.809 % | 7 | 1063 | 2538 | 2 | 2752 | 2753 | – |
| 246 | gdansk | 6 | oddech | 3×5 | 14 | 8 | 4/7 | směrovky 1 | 1800156 | 27.976 % | 2 | 2296 | 6459 | 0 | 6249 | 6250 | – |
| 247 | gdansk | 7 | oddech | 4×4 | 14 | 8 | 5/7 | směrovky 1 | 14028 | 48.640 % | 1 | 17 | 153 | 2 | 14184 | 14185 | 1 |
| 248 | gdansk | 8 | běžná | 4×4 | 14 | 9 | 7/6 | směrovky 2, led 1 | 576 | 4.632 % | 2 | 130 | 299 | 4 | 644 | 645 | – |
| 249 | gdansk | 9 | běžná | 5×3 | 14 | 9 | 7/6 | směrovky 2, led 1 | 87066 | 3.674 % | 6 | 931 | 1879 | 2 | 196 | 197 | – |
| 250 | gdansk | 10 | těžká | 6×3 | 16 | 10 | 7/6 | směrovky 2, plachty 4, led 2 | 172557 | 0.107 % | 5 | 1354 | 3806 | 3 | 1005 | 1006 | – |
| 251 | gdansk | 11 | oddech | 4×4 | 14 | 8 | 5/3 | směrovky 1 | 1890 | 27.331 % | 1 | 25 | 118 | 4 | 25338 | 25339 | 1 |
| 252 | gdansk | 12 | oddech | 5×3 | 14 | 8 | 7/4 | led 1 | 1400 | 44.444 % | 1 | 84 | 156 | 1 | 18925 | 18926 | 1 |
| 253 | gdansk | 13 | běžná | 4×4 | 14 | 9 | 4/7 | směrovky 1, led 1 | 252180 | 3.803 % | 3 | 1384 | 3366 | 3 | 1639 | 1640 | – |
| 254 | gdansk | 14 | běžná | 4×4 | 14 | 9 | 7/2 | směrovky 2, led 1 | 58040 | 2.145 % | 2 | 448 | 1089 | 4 | 635 | 636 | – |
| 255 | gdansk | 15 | těžká | 4×4 | 16 | 10 | 7/7 | směrovky 2, plachty 4, led 3 | 112657 | 0.104 % | 9 | 417 | 971 | 4 | 5231 | 5232 | – |
| 256 | gdansk | 16 | oddech | 5×3 | 14 | 8 | 7/4 | led 1 | 3735 | 47.332 % | 1 | 263 | 590 | 3 | 7291 | 7292 | – |
| 257 | gdansk | 17 | běžná | 3×5 | 14 | 9 | 7/4 | směrovky 1, led 2 | 30248 | 9.087 % | 2 | 163 | 369 | 3 | 1337 | 1338 | – |
| 258 | gdansk | 18 | běžná | 3×5 | 14 | 9 | 6/7 | plachty 2, led 2 | 144450 | 10.141 % | 2 | 871 | 2340 | 4 | 314 | 315 | – |
| 259 | gdansk | 19 | běžná | 4×4 | 14 | 9 | 7/3 | směrovky 2, plachty 4 | 151146 | 2.251 % | 2 | 1214 | 4044 | 4 | 7588 | 7589 | – |
| 260 | gdansk | 20 | finále | 4×4 | 16 | 10 | 7/7 | směrovky 2, plachty 6, led 2 | 439428 | 0.058 % | 8 | 3285 | 7111 | 4 | 982 | 983 | – |
| 261 | amsterdam | 1 | výuka | 4×4 | 14 | 9 | 5/6 | dodávky 1, příliv 1 (perioda 3) | 26685 | 95.225 % | 0 | 123 | 452 | 2 | 36289 | 86290 | 1, 3 |
| 262 | amsterdam | 2 | oddech | 5×3 | 14 | 9 | 7/4 | dodávky 1, příliv 1 (perioda 3) | 14026 | 33.499 % | 1 | 233 | 511 | 4 | 1305 | 1306 | – |
| 263 | amsterdam | 3 | běžná | 3×5 | 14 | 9 | 6/4 | dodávky 2, led 1, příliv 1 (perioda 3) | 2107 | 3.528 % | 2 | 313 | 778 | 4 | 419 | 420 | – |
| 264 | amsterdam | 4 | běžná | 5×3 | 14 | 9 | 4/7 | dodávky 1, led 2, příliv 1 (perioda 2) | 58908 | 7.034 % | 2 | 485 | 808 | 1 | 1952 | 1953 | – |
| 265 | amsterdam | 5 | těžká | 6×3 | 16 | 10 | 6/6 | dodávky 2, led 2, příliv 2 (perioda 3) | 4880336 | 0.100 % | 4 | 9836 | 32510 | 4 | 30547 | 30548 | 1 |
| 266 | amsterdam | 6 | oddech | 4×4 | 14 | 9 | 7/4 | dodávky 1, příliv 1 (perioda 2) | 4309564 | 30.840 % | 1 | 1692 | 4402 | 0 | 5675 | 5676 | – |
| 267 | amsterdam | 7 | oddech | 5×3 | 14 | 9 | 7/4 | dodávky 1, příliv 1 (perioda 2) | 239394 | 25.310 % | 1 | 490 | 1093 | 1 | 25699 | 25700 | 1 |
| 268 | amsterdam | 8 | běžná | 4×4 | 14 | 9 | 6/4 | dodávky 2, led 2, příliv 1 (perioda 3) | 96 | 2.069 % | 3 | 33 | 85 | 3 | 4854 | 4855 | – |
| 269 | amsterdam | 9 | běžná | 3×5 | 14 | 9 | 4/7 | dodávky 1, led 2, příliv 2 (perioda 3) | 7599 | 3.210 % | 4 | 266 | 462 | 2 | 487 | 488 | – |
| 270 | amsterdam | 10 | těžká | 3×6 | 16 | 10 | 6/7 | dodávky 2, příliv 3 (perioda 3) | 3450 | 0.529 % | 6 | 334 | 744 | 3 | 993 | 150994 | 1, 3, 3, 4 |
| 271 | amsterdam | 11 | oddech | 3×5 | 14 | 9 | 5/6 | dodávky 1, příliv 1 (perioda 3) | 216 | 29.559 % | 1 | 76 | 169 | 3 | 9820 | 9821 | – |
| 272 | amsterdam | 12 | oddech | 4×4 | 14 | 8 | 4/7 | dodávky 1, příliv 1 (perioda 3) | 671664 | 29.564 % | 1 | 447 | 1183 | 1 | 1359 | 51360 | 1, 2 |
| 273 | amsterdam | 13 | běžná | 3×5 | 14 | 9 | 7/6 | dodávky 1, led 1, příliv 1 (perioda 3) | 518568 | 2.290 % | 2 | 3613 | 13374 | 2 | 215 | 216 | – |
| 274 | amsterdam | 14 | běžná | 4×4 | 14 | 9 | 6/4 | dodávky 2, led 1, příliv 1 (perioda 3) | 16938 | 5.634 % | 2 | 140 | 327 | 4 | 1947 | 1948 | – |
| 275 | amsterdam | 15 | těžká | 4×4 | 16 | 10 | 4/6 | dodávky 3, led 2, příliv 2 (perioda 3) | 374944 | 1.646 % | 5 | 724 | 978 | 2 | 110 | 111 | – |
| 276 | amsterdam | 16 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, příliv 1 (perioda 3) | 3916995 | 28.871 % | 1 | 1288 | 3675 | 2 | 7676 | 7677 | – |
| 277 | amsterdam | 17 | běžná | 5×3 | 14 | 9 | 7/5 | dodávky 1, led 2, příliv 1 (perioda 2) | 1351940 | 6.512 % | 3 | 1783 | 4327 | 1 | 4230 | 4231 | – |
| 278 | amsterdam | 18 | běžná | 3×5 | 14 | 9 | 6/7 | dodávky 1, led 2, příliv 1 (perioda 2) | 7088 | 3.120 % | 2 | 264 | 592 | 3 | 1717 | 1718 | – |
| 279 | amsterdam | 19 | běžná | 3×5 | 14 | 9 | 7/5 | dodávky 1, led 1, příliv 2 (perioda 3) | 1145105 | 9.183 % | 2 | 1955 | 4294 | 2 | 4867 | 4868 | – |
| 280 | amsterdam | 20 | finále | 3×6 | 16 | 10 | 7/7 | dodávky 3, led 2, příliv 2 (perioda 2) | 84430 | 0.053 % | 12 | 1677 | 4222 | 2 | 486 | 487 | – |
| 281 | dover | 1 | oddech | 3×5 | 14 | 9 | 7/6 | příliv 1 (perioda 2) | 390156 | 27.144 % | 1 | 1332 | 4299 | 1 | 37704 | 37705 | 1 |
| 282 | dover | 2 | oddech | 3×5 | 14 | 9 | 6/7 | dvojice 1 | 85728 | 33.067 % | 1 | 629 | 2426 | 4 | 12817 | 12818 | 1 |
| 283 | dover | 3 | běžná | 3×6 | 14 | 9 | 6/5 | závory 1, dvojice 1 | 3000 | 2.902 % | 2 | 245 | 526 | 4 | 819 | 820 | – |
| 284 | dover | 4 | běžná | 5×3 | 14 | 9 | 4/7 | dvojice 1, příliv 1 (perioda 2) | 1719360 | 5.784 % | 2 | 1384 | 3861 | 1 | 3252 | 3253 | – |
| 285 | dover | 5 | těžká | 4×5 | 16 | 10 | 6/6 | závory 2, příliv 2 (perioda 3) | 143424 | 0.371 % | 4 | 1991 | 4751 | 2 | 5978 | 155979 | 1, 3, 3, 4 |
| 286 | dover | 6 | oddech | 5×3 | 14 | 9 | 3/7 | dvojice 1 | 210 | 50.000 % | 1 | 4 | 77 | 4 | 6878 | 6879 | – |
| 287 | dover | 7 | oddech | 5×3 | 14 | 9 | 6/5 | příliv 1 (perioda 2) | 2388193 | 27.891 % | 1 | 1600 | 3673 | 1 | 30 | 31 | – |
| 288 | dover | 8 | běžná | 6×3 | 14 | 9 | 7/5 | závory 1, dvojice 1 | 538330 | 12.617 % | 2 | 1962 | 5507 | 2 | 145 | 146 | – |
| 289 | dover | 9 | běžná | 6×3 | 14 | 9 | 6/6 | závory 2, dvojice 1 | 10302 | 4.013 % | 2 | 786 | 1650 | 3 | 2197 | 2198 | – |
| 290 | dover | 10 | těžká | 4×5 | 16 | 10 | 7/6 | závory 2, dvojice 1, příliv 2 (perioda 2) | 4358 | 3.824 % | 4 | 1672 | 4212 | 4 | 48617 | 48618 | 1 |
| 291 | dover | 11 | oddech | 6×3 | 14 | 9 | 7/6 | závory 1 | 561150 | 32.842 % | 1 | 445 | 1725 | 2 | 7063 | 7064 | – |
| 292 | dover | 12 | oddech | 5×3 | 14 | 9 | 7/6 | závory 1 | 274104 | 26.597 % | 1 | 584 | 2074 | 1 | 1831 | 1832 | – |
| 293 | dover | 13 | běžná | 3×5 | 14 | 9 | 7/5 | závory 1, dvojice 1 | 140726 | 3.201 % | 6 | 1013 | 1894 | 2 | 1122 | 1123 | – |
| 294 | dover | 14 | běžná | 3×6 | 14 | 9 | 6/3 | závory 2, dvojice 1 | 150624 | 17.522 % | 2 | 186 | 471 | 2 | 3012 | 3013 | – |
| 295 | dover | 15 | těžká | 4×5 | 16 | 10 | 5/6 | závory 2, příliv 2 (perioda 2) | 451425 | 0.582 % | 7 | 2180 | 4972 | 3 | 1315 | 151316 | 1, 3, 3, 4 |
| 296 | dover | 16 | oddech | 4×4 | 14 | 9 | 7/6 | příliv 1 (perioda 3) | 92424 | 28.299 % | 2 | 901 | 1857 | 1 | 4584 | 4585 | – |
| 297 | dover | 17 | běžná | 5×3 | 14 | 9 | 5/5 | závory 1, příliv 1 (perioda 3) | 25371804 | 4.135 % | 3 | 8575 | 23996 | 1 | 122 | 123 | – |
| 298 | dover | 18 | běžná | 3×5 | 14 | 9 | 4/6 | dvojice 1, příliv 1 (perioda 3) | 24492 | 2.721 % | 4 | 411 | 907 | 3 | 1938 | 1939 | – |
| 299 | dover | 19 | běžná | 3×6 | 14 | 9 | 5/7 | závory 2, dvojice 1 | 2916 | 3.229 % | 4 | 440 | 959 | 3 | 2876 | 2877 | – |
| 300 | dover | 20 | finále | 3×6 | 16 | 10 | 7/7 | závory 2, dvojice 1, příliv 2 (perioda 3) | 63897024 | 0.068 % | 7 | 16044 | 47647 | 2 | 35849 | 35850 | 1 |
| 301 | dublin | 1 | oddech | 5×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 32340 | 28.353 % | 1 | 52 | 204 | 4 | 12261 | 12262 | 1 |
| 302 | dublin | 2 | oddech | 5×3 | 14 | 9 | 6/5 | dodávky 1, led 1 | 3148708 | 26.040 % | 1 | 797 | 2688 | 1 | 12964 | 12965 | 1 |
| 303 | dublin | 3 | běžná | 5×3 | 14 | 9 | 7/6 | dodávky 1, plachty 2, příliv 1 (perioda 3) | 46965 | 2.498 % | 4 | 765 | 1392 | 3 | 2050 | 2051 | – |
| 304 | dublin | 4 | běžná | 3×5 | 14 | 9 | 5/7 | dodávky 2, plachty 3, led 2 | 513406 | 4.490 % | 3 | 1507 | 4102 | 2 | 1809 | 1810 | – |
| 305 | dublin | 5 | těžká | 6×3 | 16 | 10 | 6/7 | dodávky 2, plachty 6, led 2, příliv 2 (perioda 3) | 1075996 | 0.223 % | 5 | 948 | 2715 | 3 | 26275 | 26276 | 1 |
| 306 | dublin | 6 | oddech | 4×4 | 14 | 9 | 6/5 | dodávky 1, plachty 2 | 4557108 | 31.766 % | 1 | 1613 | 5046 | 1 | 10652 | 10653 | 1 |
| 307 | dublin | 7 | oddech | 5×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 3887612 | 28.587 % | 1 | 3535 | 9508 | 1 | 5325 | 5326 | – |
| 308 | dublin | 8 | běžná | 5×3 | 14 | 9 | 4/6 | dodávky 2, plachty 3, příliv 1 (perioda 3) | 770256 | 7.591 % | 2 | 1009 | 2403 | 2 | 1996 | 1997 | – |
| 309 | dublin | 9 | běžná | 4×4 | 14 | 9 | 7/6 | dodávky 1, plachty 4, příliv 1 (perioda 3) | 65880 | 2.725 % | 4 | 635 | 1240 | 3 | 3188 | 3189 | – |
| 310 | dublin | 10 | těžká | 4×4 | 16 | 10 | 7/5 | dodávky 2, plachty 4, příliv 2 (perioda 3) | 335060 | 0.119 % | 8 | 992 | 3242 | 3 | 842 | 150843 | 1, 3, 3, 4 |
| 311 | dublin | 11 | oddech | 3×5 | 14 | 9 | 4/6 | dodávky 1, plachty 2 | 17550 | 36.312 % | 1 | 131 | 498 | 3 | 3743 | 3744 | – |
| 312 | dublin | 12 | oddech | 4×4 | 14 | 9 | 6/7 | dodávky 1, příliv 1 (perioda 3) | 1650 | 46.065 % | 1 | 12 | 110 | 4 | 3525 | 3526 | – |
| 313 | dublin | 13 | běžná | 5×3 | 14 | 9 | 5/7 | dodávky 2, plachty 4, příliv 1 (perioda 3) | 1695657 | 3.404 % | 3 | 7560 | 14692 | 1 | 1863 | 1864 | – |
| 314 | dublin | 14 | běžná | 4×4 | 14 | 9 | 7/4 | dodávky 1, led 1, příliv 1 (perioda 3) | 44978 | 21.454 % | 2 | 359 | 765 | 0 | 485 | 486 | – |
| 315 | dublin | 15 | těžká | 4×4 | 16 | 10 | 7/6 | dodávky 2, plachty 6, led 2 | 28030 | 0.448 % | 11 | 203 | 355 | 3 | 2397 | 152398 | 1, 3, 3, 4 |
| 316 | dublin | 16 | oddech | 3×5 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 2194 | 41.073 % | 1 | 84 | 251 | 3 | 1455 | 1456 | – |
| 317 | dublin | 17 | běžná | 3×5 | 14 | 9 | 5/7 | dodávky 1, plachty 4, led 1 | 106876 | 6.491 % | 2 | 439 | 1388 | 4 | 2831 | 2832 | – |
| 318 | dublin | 18 | běžná | 5×3 | 14 | 9 | 7/6 | dodávky 1, plachty 3, led 1 | 66552 | 3.667 % | 6 | 1719 | 4640 | 3 | 185 | 186 | – |
| 319 | dublin | 19 | běžná | 3×5 | 14 | 9 | 4/5 | dodávky 1, plachty 4, led 1 | 452460 | 3.588 % | 3 | 1598 | 4002 | 4 | 1781 | 1782 | – |
| 320 | dublin | 20 | finále | 4×4 | 16 | 10 | 4/7 | dodávky 3, plachty 4, led 3, příliv 3 (perioda 2) | 7148 | 0.001 % | 9 | 807 | 1827 | 3 | 1824 | 1825 | – |
| 321 | honfleur | 1 | oddech | 5×3 | 14 | 9 | 6/7 | příliv 1 (perioda 3) | 4480 | 26.992 % | 1 | 146 | 323 | 4 | 31470 | 31471 | 1 |
| 322 | honfleur | 2 | oddech | 3×5 | 14 | 9 | 6/6 | závory 1 | 4670 | 30.493 % | 1 | 60 | 216 | 4 | 4347 | 4348 | – |
| 323 | honfleur | 3 | běžná | 4×4 | 14 | 9 | 2/7 | závory 1, plachty 4 | 52440 | 3.834 % | 2 | 797 | 1827 | 4 | 690 | 691 | – |
| 324 | honfleur | 4 | běžná | 5×3 | 14 | 9 | 3/7 | plachty 2, příliv 1 (perioda 3) | 743760 | 2.175 % | 4 | 1895 | 3695 | 2 | 719 | 720 | – |
| 325 | honfleur | 5 | těžká | 6×3 | 16 | 10 | 6/5 | závory 2, směrovky 2, plachty 5 | 4855912 | 1.178 % | 5 | 4617 | 9032 | 1 | 2423 | 2424 | – |
| 326 | honfleur | 6 | oddech | 5×3 | 14 | 9 | 6/3 | plachty 2 | 3960 | 40.176 % | 1 | 31 | 128 | 4 | 7554 | 7555 | – |
| 327 | honfleur | 7 | oddech | 4×4 | 14 | 9 | 5/6 | směrovky 1 | 46380 | 33.526 % | 1 | 89 | 305 | 1 | 28407 | 28408 | 1 |
| 328 | honfleur | 8 | běžná | 6×3 | 14 | 9 | 6/6 | závory 1, plachty 2 | 4050672 | 2.504 % | 3 | 8238 | 27333 | 2 | 526 | 527 | – |
| 329 | honfleur | 9 | běžná | 4×4 | 14 | 9 | 6/6 | směrovky 2, plachty 3 | 316 | 4.789 % | 2 | 117 | 323 | 4 | 1407 | 1408 | – |
| 330 | honfleur | 10 | těžká | 4×5 | 16 | 10 | 7/7 | závory 2, směrovky 2, příliv 3 (perioda 3) | 119619 | 0.444 % | 5 | 2290 | 4495 | 2 | 1567 | 1568 | – |
| 331 | honfleur | 11 | oddech | 6×3 | 14 | 8 | 4/7 | závory 1 | 15706327 | 41.353 % | 1 | 2340 | 8286 | 0 | 1981 | 51982 | 1, 2 |
| 332 | honfleur | 12 | oddech | 5×3 | 14 | 9 | 7/5 | příliv 1 (perioda 2) | 1155380 | 25.046 % | 1 | 2739 | 6233 | 1 | 2668 | 2669 | – |
| 333 | honfleur | 13 | běžná | 4×4 | 14 | 9 | 6/5 | závory 1, příliv 1 (perioda 2) | 198984 | 16.106 % | 2 | 390 | 1049 | 1 | 3608 | 3609 | – |
| 334 | honfleur | 14 | běžná | 3×6 | 14 | 9 | 5/6 | závory 1, plachty 2 | 129336 | 4.290 % | 5 | 1718 | 3739 | 4 | 1291 | 1292 | – |
| 335 | honfleur | 15 | těžká | 5×4 | 16 | 10 | 6/7 | závory 2, směrovky 3, příliv 2 (perioda 3) | 4984 | 0.135 % | 6 | 551 | 1091 | 4 | 1229 | 1230 | – |
| 336 | honfleur | 16 | oddech | 3×5 | 14 | 9 | 6/6 | závory 1 | 523593 | 31.611 % | 1 | 584 | 2105 | 2 | 3692 | 3693 | – |
| 337 | honfleur | 17 | běžná | 4×4 | 14 | 9 | 6/5 | závory 2, směrovky 1 | 46912 | 4.848 % | 2 | 386 | 827 | 4 | 283 | 284 | – |
| 338 | honfleur | 18 | běžná | 3×5 | 14 | 9 | 5/6 | závory 1, směrovky 1 | 137448 | 2.707 % | 2 | 1467 | 3213 | 1 | 325 | 326 | – |
| 339 | honfleur | 19 | běžná | 3×6 | 14 | 9 | 7/3 | závory 2, plachty 4 | 4058112 | 3.235 % | 3 | 6451 | 24441 | 1 | 2026 | 2027 | – |
| 340 | honfleur | 20 | finále | 5×4 | 16 | 10 | 6/6 | závory 2, plachty 5, příliv 2 (perioda 2) | 38776 | 0.133 % | 11 | 2290 | 7126 | 4 | 1996 | 1997 | – |
| 341 | porto | 1 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, dvojice 1 | 845730 | 30.365 % | 1 | 1276 | 3146 | 2 | 29694 | 29695 | 1 |
| 342 | porto | 2 | oddech | 5×3 | 14 | 9 | 6/3 | dodávky 1, dvojice 1 | 2520 | 45.887 % | 1 | 4 | 67 | 4 | 9173 | 9174 | – |
| 343 | porto | 3 | běžná | 3×5 | 14 | 9 | 7/5 | dodávky 2, dvojice 1, plachty 2 | 235472 | 2.649 % | 2 | 490 | 1287 | 3 | 3688 | 3689 | – |
| 344 | porto | 4 | běžná | 5×3 | 14 | 9 | 7/6 | dodávky 2, dvojice 1, plachty 2 | 211356 | 4.805 % | 4 | 1121 | 2224 | 1 | 180 | 181 | – |
| 345 | porto | 5 | těžká | 4×4 | 16 | 10 | 4/7 | dodávky 3, dvojice 1, plachty 6, příliv 2 (perioda 2) | 170128 | 0.525 % | 9 | 651 | 1707 | 4 | 23288 | 23289 | 1 |
| 346 | porto | 6 | oddech | 3×5 | 14 | 9 | 5/5 | dodávky 1, dvojice 1 | 418 | 36.458 % | 1 | 52 | 121 | 3 | 8971 | 8972 | – |
| 347 | porto | 7 | oddech | 4×4 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 1960 | 41.051 % | 1 | 46 | 196 | 3 | 2224 | 2225 | – |
| 348 | porto | 8 | běžná | 5×3 | 14 | 9 | 6/7 | dodávky 1, plachty 3, příliv 1 (perioda 3) | 161695 | 3.835 % | 2 | 487 | 1226 | 3 | 69 | 70 | – |
| 349 | porto | 9 | běžná | 4×4 | 14 | 9 | 7/4 | dodávky 2, dvojice 1, plachty 4 | 15000 | 12.694 % | 2 | 124 | 232 | 3 | 2249 | 2250 | – |
| 350 | porto | 10 | těžká | 4×4 | 16 | 10 | 7/6 | dodávky 3, dvojice 1, plachty 4, příliv 2 (perioda 3) | 9660 | 0.130 % | 8 | 1222 | 2725 | 3 | 3772 | 3773 | – |
| 351 | porto | 11 | oddech | 5×3 | 14 | 9 | 7/6 | dodávky 1, příliv 1 (perioda 3) | 471195 | 30.729 % | 1 | 1319 | 2753 | 2 | 13549 | 13550 | 1 |
| 352 | porto | 12 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, plachty 2 | 13264 | 28.011 % | 2 | 169 | 303 | 2 | 13140 | 13141 | 1 |
| 353 | porto | 13 | běžná | 3×5 | 14 | 9 | 7/5 | dodávky 2, dvojice 1, příliv 1 (perioda 2) | 1092 | 2.543 % | 3 | 315 | 667 | 2 | 3424 | 3425 | – |
| 354 | porto | 14 | běžná | 4×4 | 14 | 9 | 6/7 | dodávky 1, dvojice 1, plachty 2 | 10296 | 3.985 % | 2 | 1141 | 3668 | 4 | 884 | 885 | – |
| 355 | porto | 15 | těžká | 6×3 | 16 | 10 | 4/7 | dodávky 3, dvojice 1, plachty 4, příliv 2 (perioda 2) | 66924 | 0.243 % | 4 | 1153 | 3083 | 4 | 6184 | 6185 | – |
| 356 | porto | 16 | oddech | 3×5 | 14 | 9 | 6/6 | dodávky 1, plachty 2 | 7635180 | 26.881 % | 1 | 5145 | 16770 | 1 | 1113 | 1114 | – |
| 357 | porto | 17 | běžná | 4×4 | 14 | 9 | 7/6 | dodávky 2, plachty 4, příliv 1 (perioda 3) | 103348 | 5.228 % | 3 | 679 | 1626 | 2 | 2005 | 2006 | – |
| 358 | porto | 18 | běžná | 4×4 | 14 | 9 | 6/5 | dodávky 2, dvojice 1, plachty 3 | 222 | 8.544 % | 5 | 120 | 255 | 3 | 1476 | 1477 | – |
| 359 | porto | 19 | běžná | 5×3 | 14 | 9 | 7/5 | dodávky 2, dvojice 1, plachty 2 | 8900976 | 5.529 % | 3 | 4920 | 17974 | 0 | 801 | 802 | – |
| 360 | porto | 20 | finále | 6×3 | 16 | 10 | 5/7 | dodávky 2, dvojice 2, plachty 4, příliv 3 (perioda 2) | 5800 | 0.198 % | 7 | 901 | 2402 | 4 | 328 | 329 | – |
| 361 | lisbon | 1 | oddech | 5×3 | 14 | 9 | 7/6 | směrovky 1 | 2511 | 40.664 % | 1 | 48 | 179 | 4 | 821 | 822 | – |
| 362 | lisbon | 2 | oddech | 3×5 | 14 | 9 | 6/6 | příliv 1 (perioda 2) | 41376 | 27.279 % | 1 | 632 | 1561 | 4 | 4392 | 4393 | – |
| 363 | lisbon | 3 | běžná | 6×3 | 14 | 10 | 4/7 | závory 1, směrovky 2 | 4770 | 8.728 % | 4 | 87 | 178 | 2 | 2299 | 2300 | – |
| 364 | lisbon | 4 | běžná | 4×4 | 14 | 10 | 7/7 | závory 2, směrovky 1 | 83620 | 5.706 % | 5 | 1494 | 3674 | 2 | 75 | 76 | – |
| 365 | lisbon | 5 | těžká | 6×3 | 16 | 10 | 7/7 | závory 2, směrovky 2, led 2 | 6333240 | 0.258 % | 6 | 6603 | 21421 | 2 | 10285 | 10286 | 1 |
| 366 | lisbon | 6 | oddech | 3×5 | 14 | 9 | 6/7 | příliv 1 (perioda 2) | 385102 | 27.982 % | 1 | 1898 | 3664 | 1 | 13683 | 13684 | 1 |
| 367 | lisbon | 7 | oddech | 4×4 | 14 | 8 | 4/4 | směrovky 1 | 55188 | 45.102 % | 1 | 63 | 426 | 4 | 1972 | 51973 | 1, 2 |
| 368 | lisbon | 8 | běžná | 5×3 | 14 | 10 | 5/7 | směrovky 1, příliv 1 (perioda 3) | 112961 | 7.341 % | 3 | 1353 | 2007 | 1 | 834 | 835 | – |
| 369 | lisbon | 9 | běžná | 4×4 | 14 | 10 | 7/6 | směrovky 2, příliv 1 (perioda 3) | 7082274 | 4.989 % | 2 | 6586 | 18922 | 1 | 582 | 583 | – |
| 370 | lisbon | 10 | těžká | 4×5 | 16 | 10 | 7/5 | závory 2, směrovky 2, led 2 | 39328 | 0.274 % | 11 | 1183 | 1945 | 2 | 1117 | 1118 | – |
| 371 | lisbon | 11 | oddech | 3×5 | 14 | 9 | 6/3 | závory 1 | 332036 | 25.020 % | 1 | 1080 | 3409 | 1 | 5457 | 5458 | – |
| 372 | lisbon | 12 | oddech | 5×3 | 14 | 9 | 7/6 | směrovky 1 | 19950 | 25.512 % | 1 | 81 | 233 | 2 | 3357 | 3358 | – |
| 373 | lisbon | 13 | běžná | 4×4 | 14 | 10 | 7/7 | směrovky 1, led 1 | 5720 | 2.324 % | 2 | 246 | 656 | 4 | 403 | 404 | – |
| 374 | lisbon | 14 | běžná | 4×4 | 14 | 10 | 3/7 | led 2, příliv 1 (perioda 2) | 8736 | 2.070 % | 7 | 1077 | 3547 | 4 | 5107 | 5108 | – |
| 375 | lisbon | 15 | těžká | 5×4 | 16 | 10 | 6/5 | závory 2, směrovky 3, příliv 2 (perioda 2) | 33221898 | 0.487 % | 7 | 6218 | 17050 | 2 | 39068 | 39069 | 1 |
| 376 | lisbon | 16 | oddech | 3×5 | 14 | 9 | 5/7 | příliv 1 (perioda 3) | 674850 | 27.734 % | 1 | 2012 | 5321 | 3 | 3974 | 3975 | – |
| 377 | lisbon | 17 | běžná | 6×3 | 14 | 10 | 6/6 | závory 2, směrovky 2 | 1099210 | 3.071 % | 2 | 3382 | 9382 | 2 | 722 | 723 | – |
| 378 | lisbon | 18 | běžná | 4×4 | 14 | 10 | 7/7 | led 1, příliv 1 (perioda 3) | 2652847 | 10.465 % | 2 | 3592 | 7744 | 1 | 474 | 475 | – |
| 379 | lisbon | 19 | běžná | 6×3 | 14 | 10 | 7/7 | závory 2, led 1 | 7658 | 10.167 % | 2 | 364 | 799 | 3 | 4591 | 4592 | – |
| 380 | lisbon | 20 | finále | 6×3 | 16 | 10 | 6/6 | závory 2, směrovky 3, příliv 3 (perioda 2) | 4464 | 0.001 % | 5 | 4342 | 13292 | 3 | 3298 | 3299 | – |
| 381 | gibraltar | 1 | oddech | 3×6 | 14 | 9 | 5/4 | dodávky 1, závory 1 | 47762 | 25.177 % | 1 | 80 | 378 | 3 | 3935 | 3936 | – |
| 382 | gibraltar | 2 | oddech | 3×5 | 14 | 9 | 6/7 | dodávky 1, závory 1 | 41040 | 36.929 % | 1 | 627 | 1204 | 3 | 6368 | 6369 | – |
| 383 | gibraltar | 3 | běžná | 5×3 | 14 | 10 | 7/5 | dodávky 1, dvojice 1, led 1 | 96 | 3.337 % | 3 | 140 | 258 | 4 | 2748 | 2749 | – |
| 384 | gibraltar | 4 | běžná | 3×6 | 14 | 10 | 5/5 | dodávky 2, závory 1, dvojice 1 | 458426 | 7.431 % | 2 | 881 | 2221 | 3 | 3210 | 3211 | – |
| 385 | gibraltar | 5 | těžká | 4×5 | 16 | 10 | 4/7 | dodávky 3, závory 2, dvojice 1, led 2 | 9023184 | 0.183 % | 6 | 2399 | 5554 | 1 | 28228 | 28229 | 1 |
| 386 | gibraltar | 6 | oddech | 4×4 | 14 | 9 | 6/6 | dodávky 1, led 1 | 546924 | 35.452 % | 1 | 198 | 837 | 1 | 12632 | 12633 | 1 |
| 387 | gibraltar | 7 | oddech | 3×5 | 14 | 9 | 5/6 | dodávky 1, závory 1 | 1440 | 46.875 % | 1 | 48 | 198 | 3 | 2133 | 2134 | – |
| 388 | gibraltar | 8 | běžná | 3×6 | 14 | 10 | 7/7 | dodávky 1, závory 2, dvojice 1 | 7220 | 2.545 % | 2 | 528 | 1556 | 4 | 3802 | 3803 | – |
| 389 | gibraltar | 9 | běžná | 3×6 | 14 | 10 | 6/6 | dodávky 2, závory 2, dvojice 1 | 7040 | 5.770 % | 2 | 182 | 509 | 4 | 1369 | 1370 | – |
| 390 | gibraltar | 10 | těžká | 4×5 | 16 | 10 | 7/6 | dodávky 2, závory 2, dvojice 1, led 2 | 8255 | 0.369 % | 10 | 356 | 730 | 2 | 32609 | 32610 | 1 |
| 391 | gibraltar | 11 | oddech | 4×4 | 14 | 9 | 7/6 | dodávky 1, dvojice 1 | 33519040 | 37.514 % | 1 | 5308 | 16669 | 3 | 6901 | 6902 | – |
| 392 | gibraltar | 12 | oddech | 3×5 | 14 | 9 | 4/5 | dodávky 1, závory 1 | 20 | 50.000 % | 1 | 1 | 25 | 4 | 1347 | 1348 | – |
| 393 | gibraltar | 13 | běžná | 4×4 | 14 | 10 | 6/7 | dodávky 2, dvojice 1, led 1 | 2081806 | 2.600 % | 7 | 2372 | 5042 | 0 | 4405 | 4406 | – |
| 394 | gibraltar | 14 | běžná | 4×4 | 14 | 10 | 7/5 | dodávky 1, závory 1, dvojice 1 | 521516 | 4.309 % | 2 | 1042 | 3212 | 3 | 562 | 563 | – |
| 395 | gibraltar | 15 | těžká | 3×6 | 16 | 10 | 7/7 | dodávky 3, závory 2, dvojice 1, led 2 | 3065220 | 0.570 % | 6 | 1610 | 4255 | 1 | 16058 | 16059 | 1 |
| 396 | gibraltar | 16 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, led 1 | 82236 | 36.391 % | 1 | 297 | 924 | 3 | 16061 | 16062 | 1 |
| 397 | gibraltar | 17 | běžná | 5×3 | 14 | 10 | 7/5 | dodávky 1, závory 1, dvojice 1 | 192 | 9.619 % | 2 | 71 | 129 | 4 | 1434 | 1435 | – |
| 398 | gibraltar | 18 | běžná | 4×4 | 14 | 10 | 7/6 | dodávky 1, závory 1, dvojice 1 | 288938 | 3.920 % | 2 | 2148 | 6065 | 2 | 715 | 716 | – |
| 399 | gibraltar | 19 | běžná | 3×5 | 14 | 10 | 6/7 | dodávky 1, dvojice 1, led 1 | 432000 | 3.444 % | 2 | 290 | 768 | 4 | 1108 | 1109 | – |
| 400 | gibraltar | 20 | finále | 5×4 | 16 | 10 | 7/6 | dodávky 2, závory 2, dvojice 2, led 3 | 46644 | 0.001 % | 11 | 4741 | 11388 | 4 | 5772 | 5773 | – |
| 401 | barcelona | 1 | výuka | 6×3 | 11 | 10 | 5/5 | směrovky 1, jednosměrky 1 | 2310 | 100.000 % | 0 | 0 | 66 | 0 | pevná | – | – |
| 402 | barcelona | 2 | oddech | 3×5 | 14 | 8 | 7/4 | směrovky 1, jednosměrky 1 | 7812608 | 15.814 % | 1 | 2650 | 8400 | 1 | 24671 | 174672 | 1, 2, 3, 3 |
| 403 | barcelona | 3 | běžná | 3×6 | 14 | 10 | 7/7 | závory 1, směrovky 2, jednosměrky 2 | 156380 | 4.996 % | 3 | 1171 | 1771 | 1 | 18747 | 18748 | 1 |
| 404 | barcelona | 4 | běžná | 4×4 | 14 | 10 | 6/7 | směrovky 2, jednosměrky 2 | 231100 | 7.798 % | 4 | 304 | 969 | 2 | 21277 | 21278 | 1 |
| 405 | barcelona | 5 | těžká | 4×5 | 16 | 10 | 7/7 | směrovky 3, plachty 5, jednosměrky 4 | 1429436 | 0.206 % | 4 | 2237 | 5657 | 3 | pevná | – | – |
| 406 | barcelona | 6 | oddech | 3×6 | 14 | 8 | 7/5 | směrovky 1, jednosměrky 1 | 2016200 | 16.634 % | 1 | 1665 | 4200 | 2 | 43162 | 193163 | 1, 2, 3, 3 |
| 407 | barcelona | 7 | oddech | 4×4 | 14 | 9 | 5/6 | směrovky 1, jednosměrky 1 | 892638 | 30.882 % | 1 | 1197 | 3151 | 1 | 33463 | 33464 | 1 |
| 408 | barcelona | 8 | běžná | 6×3 | 14 | 10 | 7/7 | směrovky 2, plachty 4, jednosměrky 2 | 5330448 | 8.679 % | 4 | 4278 | 10558 | 1 | 5232 | 5233 | – |
| 409 | barcelona | 9 | běžná | 6×3 | 14 | 10 | 7/7 | směrovky 2, plachty 4, jednosměrky 2 | 4177206 | 6.623 % | 2 | 3710 | 11271 | 1 | 45541 | 45542 | 1 |
| 410 | barcelona | 10 | těžká | 4×6 | 16 | 10 | 7/7 | závory 2, směrovky 2, jednosměrky 3 | 22572480 | 0.222 % | 7 | 10831 | 35390 | 2 | 19750 | 169751 | 1, 3, 3, 4 |
| 411 | barcelona | 11 | oddech | 5×3 | 14 | 9 | 6/7 | směrovky 1, jednosměrky 1 | 84 | 50.000 % | 1 | 1 | 33 | 4 | 33177 | 33178 | 1 |
| 412 | barcelona | 12 | oddech | 6×3 | 14 | 9 | 7/5 | směrovky 1, jednosměrky 1 | 131400 | 38.543 % | 1 | 254 | 839 | 4 | 34883 | 34884 | 1 |
| 413 | barcelona | 13 | běžná | 4×5 | 14 | 10 | 6/7 | závory 1, směrovky 2, jednosměrky 2 | 218 | 4.940 % | 2 | 159 | 271 | 3 | 1530 | 1531 | – |
| 414 | barcelona | 14 | běžná | 5×4 | 14 | 10 | 7/7 | závory 2, směrovky 2, jednosměrky 2 | 761270 | 2.071 % | 3 | 5540 | 11087 | 2 | 21995 | 21996 | 1 |
| 415 | barcelona | 15 | těžká | 6×4 | 16 | 10 | 7/7 | závory 2, směrovky 3, plachty 5, jednosměrky 3 | 27254 | 0.129 % | 6 | 2242 | 4209 | 2 | 39225 | 39226 | 1 |
| 416 | barcelona | 16 | oddech | 3×5 | 14 | 8 | 6/5 | směrovky 1, jednosměrky 1 | 36552 | 38.370 % | 1 | 95 | 383 | 3 | 13467 | 63468 | 1, 2 |
| 417 | barcelona | 17 | běžná | 3×6 | 14 | 10 | 3/7 | závory 1, směrovky 1, jednosměrky 2 | 996322 | 2.606 % | 2 | 2912 | 10368 | 2 | 17830 | 17831 | 1 |
| 418 | barcelona | 18 | běžná | 5×4 | 14 | 10 | 6/6 | směrovky 2, plachty 4, jednosměrky 3 | 918696 | 3.611 % | 6 | 3640 | 9397 | 1 | 6923 | 6924 | – |
| 419 | barcelona | 19 | běžná | 5×4 | 14 | 10 | 5/7 | závory 1, směrovky 1, jednosměrky 2 | 185832 | 8.525 % | 2 | 1303 | 3377 | 2 | 15559 | 15560 | 1 |
| 420 | barcelona | 20 | finále | 4×5 | 16 | 10 | 3/7 | směrovky 3, plachty 5, jednosměrky 3 | 7226252 | 0.048 % | 6 | 6844 | 27025 | 2 | 32704 | 32705 | 1 |
| 421 | marseille | 1 | oddech | 4×4 | 14 | 9 | 4/5 | dodávky 1, příliv 1 (perioda 2) | 720 | 27.019 % | 1 | 103 | 187 | 4 | 5666 | 5667 | – |
| 422 | marseille | 2 | oddech | 3×5 | 14 | 9 | 6/7 | dodávky 1, směrovky 1 | 21333039 | 25.697 % | 1 | 4260 | 14921 | 0 | 29710 | 29711 | 1 |
| 423 | marseille | 3 | běžná | 4×4 | 14 | 10 | 6/6 | dodávky 1, směrovky 2, dvojice 1 | 36700 | 3.933 % | 2 | 357 | 1030 | 4 | 81 | 82 | – |
| 424 | marseille | 4 | běžná | 4×4 | 14 | 10 | 7/7 | dodávky 2, směrovky 2, dvojice 1 | 54486 | 2.625 % | 5 | 518 | 1519 | 2 | 3345 | 3346 | – |
| 425 | marseille | 5 | těžká | 4×4 | 16 | 10 | 6/7 | dodávky 2, směrovky 2, dvojice 2, příliv 3 (perioda 3) | 11674692 | 0.153 % | 6 | 9467 | 21829 | 0 | 5013 | 5014 | – |
| 426 | marseille | 6 | oddech | 4×4 | 14 | 9 | 5/6 | dodávky 1, příliv 1 (perioda 2) | 162760 | 33.411 % | 1 | 866 | 1619 | 1 | 1788 | 1789 | – |
| 427 | marseille | 7 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, směrovky 1 | 731556 | 32.551 % | 1 | 1480 | 4766 | 1 | 15353 | 15354 | 1 |
| 428 | marseille | 8 | běžná | 5×3 | 14 | 10 | 7/6 | dodávky 2, směrovky 1, dvojice 1 | 5418 | 3.020 % | 4 | 172 | 572 | 3 | 1202 | 1203 | – |
| 429 | marseille | 9 | běžná | 3×5 | 14 | 10 | 4/6 | dodávky 2, směrovky 2, příliv 1 (perioda 3) | 79095 | 8.630 % | 2 | 274 | 453 | 1 | 741 | 742 | – |
| 430 | marseille | 10 | těžká | 3×6 | 16 | 10 | 7/7 | dodávky 2, směrovky 2, dvojice 2 | 951834 | 0.119 % | 6 | 1468 | 5071 | 2 | 4174 | 154175 | 1, 3, 3, 4 |
| 431 | marseille | 11 | oddech | 5×3 | 14 | 9 | 7/6 | dodávky 1, směrovky 1 | 1969551 | 36.177 % | 1 | 1190 | 3842 | 1 | 18566 | 18567 | 1 |
| 432 | marseille | 12 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, dvojice 1 | 2443150 | 26.990 % | 1 | 1422 | 4048 | 1 | 2637 | 2638 | – |
| 433 | marseille | 13 | běžná | 5×3 | 14 | 10 | 4/6 | dodávky 1, směrovky 2, dvojice 1 | 1992 | 3.993 % | 6 | 53 | 112 | 2 | 1860 | 1861 | – |
| 434 | marseille | 14 | běžná | 4×4 | 14 | 10 | 5/6 | dodávky 2, směrovky 2, příliv 2 (perioda 3) | 15342358 | 6.324 % | 2 | 15649 | 51496 | 0 | 3199 | 3200 | – |
| 435 | marseille | 15 | těžká | 4×4 | 16 | 10 | 6/7 | dodávky 2, směrovky 2, příliv 2 (perioda 3) | 11970 | 0.382 % | 10 | 922 | 1514 | 3 | 2574 | 152575 | 1, 3, 3, 4 |
| 436 | marseille | 16 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, směrovky 1 | 212408 | 43.059 % | 1 | 217 | 1010 | 1 | 5472 | 5473 | – |
| 437 | marseille | 17 | běžná | 5×3 | 14 | 10 | 7/5 | dodávky 2, směrovky 2, dvojice 1 | 214809 | 2.417 % | 3 | 563 | 1292 | 4 | 3754 | 3755 | – |
| 438 | marseille | 18 | běžná | 3×5 | 14 | 10 | 6/4 | dodávky 1, směrovky 1, příliv 1 (perioda 3) | 258480 | 2.210 % | 2 | 906 | 2285 | 3 | 10223 | 10224 | 1 |
| 439 | marseille | 19 | běžná | 3×5 | 14 | 10 | 5/5 | dodávky 1, směrovky 2, příliv 1 (perioda 3) | 1273204 | 3.724 % | 3 | 2489 | 5911 | 3 | 879 | 880 | – |
| 440 | marseille | 20 | finále | 6×3 | 16 | 10 | 7/6 | dodávky 3, směrovky 2, dvojice 1, příliv 3 (perioda 2) | 285580 | 0.011 % | 5 | 2631 | 7418 | 3 | 16376 | 16377 | 1 |
| 441 | naples | 1 | oddech | 3×5 | 14 | 9 | 7/5 | směrovky 1 | 16668 | 27.023 % | 1 | 252 | 805 | 2 | 29588 | 29589 | 1 |
| 442 | naples | 2 | oddech | 4×4 | 14 | 9 | 4/6 | směrovky 1 | 1597372 | 33.222 % | 1 | 3383 | 12460 | 0 | 10664 | 10665 | 1 |
| 443 | naples | 3 | běžná | 4×4 | 14 | 10 | 7/5 | plachty 4, led 1 | 523920 | 2.410 % | 3 | 2042 | 5231 | 4 | 1735 | 1736 | – |
| 444 | naples | 4 | běžná | 5×3 | 14 | 10 | 3/7 | směrovky 1, plachty 4 | 215420 | 2.028 % | 4 | 1932 | 3721 | 4 | 4190 | 4191 | – |
| 445 | naples | 5 | těžká | 3×6 | 16 | 10 | 4/7 | směrovky 3, plachty 6, led 2 | 1092878 | 1.906 % | 6 | 1246 | 2375 | 2 | 10478 | 10479 | 1 |
| 446 | naples | 6 | oddech | 4×4 | 14 | 9 | 5/7 | směrovky 1 | 30 | 25.000 % | 2 | 6 | 42 | 4 | 34193 | 34194 | 1 |
| 447 | naples | 7 | oddech | 3×5 | 14 | 9 | 3/6 | plachty 2 | 632256 | 29.526 % | 1 | 506 | 1520 | 4 | 26082 | 26083 | 1 |
| 448 | naples | 8 | běžná | 3×5 | 14 | 10 | 6/6 | plachty 3, led 1 | 874888 | 2.795 % | 2 | 829 | 2204 | 4 | 2982 | 2983 | – |
| 449 | naples | 9 | běžná | 3×5 | 14 | 10 | 6/5 | směrovky 1, plachty 3 | 27000 | 2.281 % | 3 | 225 | 523 | 4 | 3337 | 3338 | – |
| 450 | naples | 10 | těžká | 4×4 | 16 | 10 | 7/7 | směrovky 2, plachty 5, led 3 | 7875 | 2.515 % | 4 | 102 | 298 | 4 | 213 | 214 | – |
| 451 | naples | 11 | oddech | 4×4 | 14 | 9 | 7/5 | plachty 2 | 2886 | 46.756 % | 1 | 23 | 126 | 4 | 31587 | 31588 | 1 |
| 452 | naples | 12 | oddech | 5×3 | 14 | 9 | 7/5 | směrovky 1 | 1938 | 31.834 % | 1 | 95 | 386 | 4 | 10812 | 10813 | 1 |
| 453 | naples | 13 | běžná | 5×3 | 14 | 10 | 4/7 | směrovky 2, plachty 2 | 2299698 | 6.687 % | 2 | 1939 | 4636 | 1 | 1838 | 1839 | – |
| 454 | naples | 14 | běžná | 3×5 | 14 | 10 | 7/4 | směrovky 2, plachty 3 | 1728 | 2.280 % | 3 | 290 | 640 | 4 | 8029 | 8030 | – |
| 455 | naples | 15 | těžká | 6×3 | 16 | 10 | 5/5 | směrovky 2, plachty 4, led 3 | 80124 | 0.148 % | 6 | 1054 | 2992 | 4 | 24997 | 24998 | 1 |
| 456 | naples | 16 | oddech | 4×4 | 14 | 8 | 5/7 | směrovky 1 | 20700 | 32.606 % | 1 | 99 | 691 | 1 | 5390 | 55391 | 1, 2 |
| 457 | naples | 17 | běžná | 5×3 | 14 | 10 | 7/6 | směrovky 1, plachty 2 | 129454 | 2.253 % | 5 | 339 | 1045 | 2 | 10327 | 10328 | 1 |
| 458 | naples | 18 | běžná | 4×4 | 14 | 10 | 5/5 | směrovky 2, led 1 | 90 | 12.500 % | 3 | 57 | 89 | 4 | 1722 | 1723 | – |
| 459 | naples | 19 | běžná | 5×3 | 14 | 10 | 7/7 | směrovky 2, plachty 2 | 4619 | 9.211 % | 2 | 189 | 605 | 4 | 1166 | 1167 | – |
| 460 | naples | 20 | finále | 6×3 | 16 | 10 | 6/5 | směrovky 2, plachty 4, led 2 | 537342 | 0.008 % | 8 | 12485 | 38236 | 4 | 22449 | 22450 | 1 |
| 461 | valletta | 1 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, dvojice 1 | 92813 | 39.929 % | 1 | 202 | 751 | 1 | 9956 | 9957 | – |
| 462 | valletta | 2 | oddech | 3×5 | 14 | 9 | 2/7 | dodávky 1, závory 1 | 23174 | 37.877 % | 1 | 229 | 600 | 2 | 1564 | 1565 | – |
| 463 | valletta | 3 | běžná | 5×3 | 14 | 10 | 7/6 | dodávky 1, směrovky 1, plachty 4 | 3998 | 4.404 % | 3 | 103 | 217 | 4 | 39 | 40 | – |
| 464 | valletta | 4 | běžná | 5×3 | 14 | 10 | 5/7 | dodávky 2, směrovky 1, dvojice 1 | 3215901 | 3.148 % | 4 | 2137 | 5538 | 1 | 36 | 37 | – |
| 465 | valletta | 5 | těžká | 6×3 | 16 | 10 | 7/5 | dodávky 3, závory 2, směrovky 3, plachty 6 | 50892 | 0.194 % | 8 | 508 | 1131 | 3 | 18995 | 18996 | 1 |
| 466 | valletta | 6 | oddech | 3×6 | 14 | 9 | 7/6 | dodávky 1, směrovky 1, jednosměrky 1 | 271673 | 30.035 % | 1 | 861 | 2298 | 1 | 798 | 799 | – |
| 467 | valletta | 7 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, plachty 2 | 2259768 | 29.956 % | 1 | 2489 | 7382 | 2 | 14134 | 14135 | 1 |
| 468 | valletta | 8 | běžná | 3×5 | 14 | 10 | 7/6 | dodávky 1, dvojice 1, plachty 3 | 344882 | 2.309 % | 3 | 1316 | 4115 | 2 | 2647 | 2648 | – |
| 469 | valletta | 9 | běžná | 3×5 | 14 | 10 | 5/5 | dodávky 1, směrovky 1, příliv 1 (perioda 3) | 413046 | 2.647 % | 2 | 1537 | 4860 | 3 | 2302 | 2303 | – |
| 470 | valletta | 10 | těžká | 3×6 | 16 | 10 | 7/7 | dodávky 3, závory 2, směrovky 3, plachty 5 | 282708 | 0.129 % | 6 | 1184 | 2071 | 3 | 9702 | 9703 | – |
| 471 | valletta | 11 | oddech | 3×5 | 14 | 9 | 4/5 | dodávky 1, dvojice 1 | 1208 | 31.345 % | 1 | 146 | 411 | 4 | 3049 | 3050 | – |
| 472 | valletta | 12 | oddech | 3×5 | 14 | 9 | 4/7 | dodávky 1, led 1 | 1944 | 41.401 % | 1 | 16 | 118 | 4 | 1280 | 1281 | – |
| 473 | valletta | 13 | běžná | 3×5 | 14 | 10 | 7/7 | dodávky 1, dvojice 1, příliv 1 (perioda 2) | 836640 | 5.953 % | 4 | 3606 | 8839 | 3 | 3145 | 3146 | – |
| 474 | valletta | 14 | běžná | 3×6 | 14 | 10 | 6/4 | dodávky 1, závory 2, směrovky 1 | 331884 | 2.425 % | 4 | 3805 | 10635 | 2 | 5720 | 5721 | – |
| 475 | valletta | 15 | těžká | 6×3 | 16 | 10 | 5/6 | dodávky 3, závory 2, směrovky 3, plachty 4 | 30804 | 0.144 % | 11 | 842 | 1524 | 4 | 4832 | 4833 | – |
| 476 | valletta | 16 | oddech | 4×4 | 14 | 9 | 5/7 | dodávky 1, plachty 2 | 19200 | 37.863 % | 1 | 110 | 440 | 2 | 1131 | 1132 | – |
| 477 | valletta | 17 | běžná | 5×3 | 14 | 10 | 7/5 | dodávky 1, dvojice 1, plachty 4 | 137124 | 2.743 % | 2 | 1621 | 4836 | 2 | 1183 | 1184 | – |
| 478 | valletta | 18 | běžná | 5×3 | 14 | 10 | 6/7 | dodávky 2, směrovky 2, dvojice 1 | 90720 | 2.196 % | 2 | 869 | 1924 | 2 | 2991 | 2992 | – |
| 479 | valletta | 19 | běžná | 4×4 | 14 | 10 | 6/4 | dodávky 1, směrovky 1, led 2 | 29820 | 2.171 % | 6 | 255 | 585 | 4 | 224 | 225 | – |
| 480 | valletta | 20 | finále | 3×6 | 16 | 10 | 6/5 | dodávky 3, závory 2, směrovky 3, dvojice 2 | 935812 | 0.068 % | 11 | 3575 | 8780 | 3 | 409 | 410 | – |
