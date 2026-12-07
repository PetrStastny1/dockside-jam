# Úrovně kampaně

Vytváří `npm run levels:verify` z uložených úrovní. P je přesná pravděpodobnost výhry při náhodné volbě legálních výjezdů, K nejmenší počet rizikových stavů na výherní cestě, cílová obsazenost nejmenší dosažitelné maximum fronty (práh třetí hvězdy). Ústupky podle BRIEF §5: 1 další kandidáti, 2 o barvu méně, 3 meze P širší o 0,05, 4 o druh mechaniky méně.

- Úrovní: 480, certifikováno: 480
- S ústupky: 170
- Nejvíc stavů řešiče: 120646

## Průběh P podle čísla úrovně

Sloupec na úroveň, logaritmicky od P 0.001 (▁) do 1 (█). Pod sloupci je tier: V výuka, O oddech, B běžná, T těžká, F finále.

```text
  1–20  rovinj      ███▇▆█▇▇▇▃▇▇██▃██▇█▃
                    VVBBTOOBBTOOBBTOBBBF
 21–40  split       ██▆▇▁██▆▇▅▇█▇▇▄▇▆▆▆▃
                    VOBBTOOBBTOOBBTOBBBF
 41–60  kotor       ██▆▆▄█▇▅▆▂██▆▆▃▇▆▆▅▁
                    VOBBTOOBBTOOBBTOBBBF
 61–80  venice      █▇▇▄▂▇█▅▆▄█▇▅▅▂▇▅▆▄▁
                    VOBBTOOBBTOOBBTOBBBF
 81–100 athinios    █▇▅▅▂█▇▅▅▁▇▇▅▇▁▇▆▄▅▂
                    VOBBTOOBBTOOBBTOBBBF
101–120 istanbul    ▇█▄▆▂█▇▄▄▃▇▇▄▄▁█▄▅▄▁
                    OOBBTOOBBTOOBBTOBBBF
121–140 geiranger   ▇▇▅▄▂▇▇▇▆▂▇▇▄▆▂▇▄▄▄▁
                    OOBBTOOBBTOOBBTOBBBF
141–160 hamburg     █▇▇▅▁▇▇▄▆▂▇▇▅▅▁▇▅▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
161–180 copenhagen  █▇▅▅▂█▇▄▄▂▇▇▄▄▂▇▄▆▄▁
                    VOBBTOOBBTOOBBTOBBBF
181–200 stockholm   █▇▄▅▂▇█▅▆▂▇█▄▄▂▇▅▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
201–220 helsinki    ▇█▅▅▃█▇▅▄▁█▇▄▄▁█▅▄▃▁
                    OOBBTOOBBTOOBBTOBBBF
221–240 tallinn     █▇▅▄▂▇▇▄▅▂█▇▇▄▁▇▅▅▅▁
                    VOBBTOOBBTOOBBTOBBBF
241–260 gdansk      ▇▇▄▆▃▇█▅▅▁▇█▅▄▁█▆▆▄▁
                    OOBBTOOBBTOOBBTOBBBF
261–280 amsterdam   █▇▅▅▁▇▇▅▄▂▇▇▅▄▃▇▄▆▄▁
                    VOBBTOOBBTOOBBTOBBBF
281–300 dover       ▇▇▄▅▂█▇▆▅▅▇▇▅▆▃▇▅▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
301–320 dublin      ▇▇▄▇▁▇▇▅▅▁█▇▄▅▁▇▄▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
321–340 honfleur    ▇▇▅▄▃▇▇▄▅▂▇▇▆▅▁▇▅▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
341–360 porto       ▇▇▄▆▁▇▇▆▇▁▇█▅▄▂▇▄▅▅▁
                    OOBBTOOBBTOOBBTOBBBF
361–380 lisbon      ▇▇▆▅▂▇█▅▅▂▇▇▄▄▂▇▄▆▆▁
                    OOBBTOOBBTOOBBTOBBBF
381–400 gibraltar   ▇▇▄▅▅▇▇▅▄▃▇▇▅▄▃▇▅▇▅▁
                    OOBBTOOBBTOOBBTOBBBF
401–420 barcelona   █▆▅▆▁▆▇▆▅▁█▇▅▄▁▇▄▅▆▁
                    VOBBTOOBBTOOBBTOBBBF
421–440 marseille   ▇▇▄▆▁█▇▅▅▁▇▇▄▅▂▇▅▅▄▁
                    OOBBTOOBBTOOBBTOBBBF
441–460 naples      ▇▇▄▄▄▇▇▄▄▄█▇▅▄▁▇▄▆▆▁
                    OOBBTOOBBTOOBBTOBBBF
461–480 valletta    ▇▇▄▄▁█▇▅▅▁▇▇▆▄▁▇▄▄▅▁
                    OOBBTOOBBTOOBBTOBBBF
```

## Úrovně s ústupky

| # | Přístav | Úroveň | Tier | Ústupky |
|---:|---|---:|---|---|
| 18 | rovinj | 18 | běžná | 1 |
| 44 | kotor | 4 | běžná | 1 |
| 64 | venice | 4 | běžná | 1 |
| 74 | venice | 14 | běžná | 1 |
| 83 | athinios | 3 | běžná | 1, 2 |
| 84 | athinios | 4 | běžná | 1, 2 |
| 85 | athinios | 5 | těžká | 1 |
| 86 | athinios | 6 | oddech | 1 |
| 87 | athinios | 7 | oddech | 1 |
| 90 | athinios | 10 | těžká | 1, 3, 3, 4 |
| 91 | athinios | 11 | oddech | 1 |
| 93 | athinios | 13 | běžná | 1, 2 |
| 94 | athinios | 14 | běžná | 1 |
| 95 | athinios | 15 | těžká | 1, 3, 3, 4 |
| 97 | athinios | 17 | běžná | 1 |
| 98 | athinios | 18 | běžná | 1 |
| 99 | athinios | 19 | běžná | 1 |
| 103 | istanbul | 3 | běžná | 1 |
| 104 | istanbul | 4 | běžná | 1 |
| 105 | istanbul | 5 | těžká | 1 |
| 108 | istanbul | 8 | běžná | 1 |
| 110 | istanbul | 10 | těžká | 1 |
| 111 | istanbul | 11 | oddech | 1 |
| 113 | istanbul | 13 | běžná | 1, 2 |
| 115 | istanbul | 15 | těžká | 1, 3 |
| 119 | istanbul | 19 | běžná | 1 |
| 123 | geiranger | 3 | běžná | 1 |
| 126 | geiranger | 6 | oddech | 1 |
| 127 | geiranger | 7 | oddech | 1 |
| 129 | geiranger | 9 | běžná | 1 |
| 130 | geiranger | 10 | těžká | 1 |
| 133 | geiranger | 13 | běžná | 1 |
| 134 | geiranger | 14 | běžná | 1 |
| 135 | geiranger | 15 | těžká | 1 |
| 137 | geiranger | 17 | běžná | 1 |
| 138 | geiranger | 18 | běžná | 1 |
| 139 | geiranger | 19 | běžná | 1, 2 |
| 141 | hamburg | 1 | oddech | 1 |
| 143 | hamburg | 3 | běžná | 1, 2 |
| 144 | hamburg | 4 | běžná | 1, 2 |
| 145 | hamburg | 5 | těžká | 1, 3 |
| 146 | hamburg | 6 | oddech | 1 |
| 147 | hamburg | 7 | oddech | 1 |
| 148 | hamburg | 8 | běžná | 1 |
| 149 | hamburg | 9 | běžná | 1, 2 |
| 150 | hamburg | 10 | těžká | 1 |
| 153 | hamburg | 13 | běžná | 1, 2 |
| 154 | hamburg | 14 | běžná | 1 |
| 155 | hamburg | 15 | těžká | 1, 3 |
| 156 | hamburg | 16 | oddech | 1 |
| 157 | hamburg | 17 | běžná | 1 |
| 158 | hamburg | 18 | běžná | 1 |
| 162 | copenhagen | 2 | oddech | 1 |
| 163 | copenhagen | 3 | běžná | 1 |
| 167 | copenhagen | 7 | oddech | 1 |
| 170 | copenhagen | 10 | těžká | 1 |
| 172 | copenhagen | 12 | oddech | 1 |
| 173 | copenhagen | 13 | běžná | 1 |
| 177 | copenhagen | 17 | běžná | 1 |
| 183 | stockholm | 3 | běžná | 1 |
| 184 | stockholm | 4 | běžná | 1 |
| 188 | stockholm | 8 | běžná | 1 |
| 189 | stockholm | 9 | běžná | 1 |
| 190 | stockholm | 10 | těžká | 1 |
| 191 | stockholm | 11 | oddech | 1 |
| 193 | stockholm | 13 | běžná | 1 |
| 194 | stockholm | 14 | běžná | 1, 2 |
| 196 | stockholm | 16 | oddech | 1 |
| 197 | stockholm | 17 | běžná | 1, 2 |
| 198 | stockholm | 18 | běžná | 1, 2 |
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
| 223 | tallinn | 3 | běžná | 1 |
| 224 | tallinn | 4 | běžná | 1, 2 |
| 225 | tallinn | 5 | těžká | 1 |
| 230 | tallinn | 10 | těžká | 1 |
| 233 | tallinn | 13 | běžná | 1, 2 |
| 234 | tallinn | 14 | běžná | 1 |
| 235 | tallinn | 15 | těžká | 1, 3 |
| 236 | tallinn | 16 | oddech | 1 |
| 238 | tallinn | 18 | běžná | 1 |
| 242 | gdansk | 2 | oddech | 1 |
| 247 | gdansk | 7 | oddech | 1 |
| 251 | gdansk | 11 | oddech | 1 |
| 252 | gdansk | 12 | oddech | 1 |
| 261 | amsterdam | 1 | výuka | 1, 3 |
| 265 | amsterdam | 5 | těžká | 1, 3, 3, 4 |
| 267 | amsterdam | 7 | oddech | 1 |
| 270 | amsterdam | 10 | těžká | 1 |
| 272 | amsterdam | 12 | oddech | 1 |
| 275 | amsterdam | 15 | těžká | 1 |
| 276 | amsterdam | 16 | oddech | 1 |
| 281 | dover | 1 | oddech | 1 |
| 282 | dover | 2 | oddech | 1 |
| 285 | dover | 5 | těžká | 1, 3, 3, 4 |
| 290 | dover | 10 | těžká | 1 |
| 295 | dover | 15 | těžká | 1, 3, 3, 4 |
| 300 | dover | 20 | finále | 1 |
| 305 | dublin | 5 | těžká | 1 |
| 310 | dublin | 10 | těžká | 1 |
| 311 | dublin | 11 | oddech | 1 |
| 312 | dublin | 12 | oddech | 1 |
| 315 | dublin | 15 | těžká | 1 |
| 316 | dublin | 16 | oddech | 1 |
| 321 | honfleur | 1 | oddech | 1 |
| 327 | honfleur | 7 | oddech | 1 |
| 331 | honfleur | 11 | oddech | 1, 2 |
| 341 | porto | 1 | oddech | 1 |
| 345 | porto | 5 | těžká | 1 |
| 350 | porto | 10 | těžká | 1 |
| 351 | porto | 11 | oddech | 1 |
| 355 | porto | 15 | těžká | 1 |
| 365 | lisbon | 5 | těžká | 1 |
| 366 | lisbon | 6 | oddech | 1 |
| 367 | lisbon | 7 | oddech | 1, 2 |
| 375 | lisbon | 15 | těžká | 1 |
| 385 | gibraltar | 5 | těžká | 1, 3, 3, 4 |
| 386 | gibraltar | 6 | oddech | 1 |
| 392 | gibraltar | 12 | oddech | 1 |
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
| 425 | marseille | 5 | těžká | 1, 3, 3, 4 |
| 426 | marseille | 6 | oddech | 1 |
| 427 | marseille | 7 | oddech | 1 |
| 430 | marseille | 10 | těžká | 1, 3, 3, 4 |
| 435 | marseille | 15 | těžká | 1, 3, 3, 4 |
| 436 | marseille | 16 | oddech | 1 |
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
| 471 | valletta | 11 | oddech | 1 |

## Přegenerování pro dvoupolíčková vozidla (7. 12. 2026)

Od rozhodnutí arbitra Q1 (A) zabírá vozidlo velikosti 2 dvě políčka. Každá úroveň, která měla dodávku, se znovu vygenerovala ze svého čísla v kampani (seed `(20261126 + číslo × 65537 + kandidát) >>> 0`, kandidáti od 0 jako vždy) a certifikovala; pevná výuka 21 se upravila ručně (`tools/generator/fixed.ts`). Kandidát a ústupky před změnou jsou v `tools/report/vans-v1.json`.

- Přegenerováno: 317, jiný kandidát (odchylka od původního seedu): 316, stejný kandidát: 1
- Změněné ústupky: 113

| # | Přístav | Úr. | Kandidát dřív | Kandidát nyní | Ústupky dřív | Ústupky nyní |
|---:|---|---:|---:|---:|---|---|
| 21 | split | 1 | pevná | pevná | – | – |
| 22 | split | 2 | 2185 | 528 | – | – |
| 23 | split | 3 | 286 | 1729 | – | – |
| 24 | split | 4 | 1630 | 99 | – | – |
| 25 | split | 5 | 3 | 45 | – | – |
| 26 | split | 6 | 1094 | 2871 | – | – |
| 27 | split | 7 | 1023 | 2014 | – | – |
| 28 | split | 8 | 14 | 1078 | – | – |
| 29 | split | 9 | 61 | 58 | – | – |
| 30 | split | 10 | 238 | 205 | – | – |
| 31 | split | 11 | 452 | 238 | – | – |
| 32 | split | 12 | 2342 | 371 | – | – |
| 33 | split | 13 | 306 | 641 | – | – |
| 34 | split | 14 | 944 | 669 | – | – |
| 35 | split | 15 | 82 | 39 | – | – |
| 36 | split | 16 | 1823 | 2587 | – | – |
| 37 | split | 17 | 963 | 114 | – | – |
| 38 | split | 18 | 74 | 440 | – | – |
| 39 | split | 19 | 511 | 1559 | – | – |
| 40 | split | 20 | 158 | 143 | – | – |
| 42 | kotor | 2 | 7813 | 5629 | – | – |
| 43 | kotor | 3 | 4638 | 1257 | – | – |
| 44 | kotor | 4 | 5789 | 21687 | – | 1 |
| 45 | kotor | 5 | 4833 | 1990 | – | – |
| 46 | kotor | 6 | 5281 | 4187 | – | – |
| 47 | kotor | 7 | 984 | 6556 | – | – |
| 48 | kotor | 8 | 3064 | 7541 | – | – |
| 49 | kotor | 9 | 3109 | 3906 | – | – |
| 50 | kotor | 10 | 115 | 7182 | – | – |
| 51 | kotor | 11 | 3101 | 7101 | – | – |
| 52 | kotor | 12 | 9375 | 4530 | – | – |
| 53 | kotor | 13 | 4310 | 2686 | – | – |
| 54 | kotor | 14 | 198 | 3144 | – | – |
| 55 | kotor | 15 | 1281 | 2241 | – | – |
| 56 | kotor | 16 | 9325 | 6019 | – | – |
| 57 | kotor | 17 | 5796 | 128 | – | – |
| 58 | kotor | 18 | 6933 | 7013 | – | – |
| 59 | kotor | 19 | 13735 | 2243 | 1 | – |
| 60 | kotor | 20 | 38 | 77 | – | – |
| 62 | venice | 2 | 3951 | 128 | – | – |
| 63 | venice | 3 | 8519 | 5198 | – | – |
| 64 | venice | 4 | 7774 | 22958 | – | 1 |
| 65 | venice | 5 | 10037 | 3325 | 1 | – |
| 66 | venice | 6 | 1533 | 7390 | – | – |
| 67 | venice | 7 | 6774 | 1377 | – | – |
| 68 | venice | 8 | 1344 | 6602 | – | – |
| 69 | venice | 9 | 16165 | 7756 | 1 | – |
| 70 | venice | 10 | 1308 | 2825 | – | – |
| 71 | venice | 11 | 5991 | 4124 | – | – |
| 72 | venice | 12 | 4017 | 4106 | – | – |
| 73 | venice | 13 | 4421 | 6140 | – | – |
| 74 | venice | 14 | 768 | 10601 | 1, 2 | 1 |
| 75 | venice | 15 | 4634 | 7254 | – | – |
| 76 | venice | 16 | 2388 | 2454 | – | – |
| 77 | venice | 17 | 1325 | 7110 | – | – |
| 78 | venice | 18 | 127 | 2300 | – | – |
| 79 | venice | 19 | 964 | 4066 | – | – |
| 80 | venice | 20 | 551 | 295 | – | – |
| 82 | athinios | 2 | 16445 | 6516 | 1 | – |
| 83 | athinios | 3 | 15230 | 14194 | 1 | 1, 2 |
| 84 | athinios | 4 | 5136 | 5965 | – | 1, 2 |
| 85 | athinios | 5 | 10194 | 10887 | 1, 3, 3, 4 | 1 |
| 86 | athinios | 6 | 7792 | 30515 | – | 1 |
| 87 | athinios | 7 | 2734 | 10501 | – | 1 |
| 88 | athinios | 8 | 48244 | 9039 | 1 | – |
| 89 | athinios | 9 | 10942 | 8134 | 1 | – |
| 90 | athinios | 10 | 14747 | 25449 | 1, 3 | 1, 3, 3, 4 |
| 91 | athinios | 11 | 10360 | 23379 | 1 | 1 |
| 92 | athinios | 12 | 36837 | 4063 | 1 | – |
| 93 | athinios | 13 | 30231 | 165 | 1 | 1, 2 |
| 94 | athinios | 14 | 3646 | 30630 | 1, 2 | 1 |
| 95 | athinios | 15 | 21907 | 3435 | 1, 3, 3, 4 | 1, 3, 3, 4 |
| 96 | athinios | 16 | 17673 | 3801 | 1 | – |
| 97 | athinios | 17 | 6035 | 30424 | – | 1 |
| 98 | athinios | 18 | 5761 | 13074 | – | 1 |
| 99 | athinios | 19 | 2511 | 18584 | – | 1 |
| 100 | athinios | 20 | 5671 | 4311 | – | – |
| 101 | istanbul | 1 | 2790 | 7864 | – | – |
| 102 | istanbul | 2 | 17504 | 7268 | 1 | – |
| 103 | istanbul | 3 | 16970 | 10414 | 1, 2 | 1 |
| 104 | istanbul | 4 | 33892 | 48964 | 1 | 1 |
| 105 | istanbul | 5 | 11341 | 13012 | 1, 3, 3, 4 | 1 |
| 106 | istanbul | 6 | 1759 | 6599 | – | – |
| 107 | istanbul | 7 | 22447 | 49 | 1 | – |
| 108 | istanbul | 8 | 5835 | 40856 | – | 1 |
| 109 | istanbul | 9 | 5586 | 3922 | 1, 2 | – |
| 110 | istanbul | 10 | 573 | 30097 | 1, 3 | 1 |
| 111 | istanbul | 11 | 12531 | 20809 | 1 | 1 |
| 112 | istanbul | 12 | 17231 | 6810 | 1 | – |
| 113 | istanbul | 13 | 1239 | 16637 | – | 1, 2 |
| 114 | istanbul | 14 | 47615 | 4414 | 1 | – |
| 115 | istanbul | 15 | 856 | 49994 | 1, 3, 3, 4 | 1, 3 |
| 116 | istanbul | 16 | 16488 | 7782 | 1 | – |
| 117 | istanbul | 17 | 12163 | 6436 | 1 | – |
| 118 | istanbul | 18 | 6789 | 201 | 1, 2 | – |
| 119 | istanbul | 19 | 22105 | 41801 | 1 | 1 |
| 120 | istanbul | 20 | 1326 | 1939 | – | – |
| 121 | geiranger | 1 | 9487 | 9850 | – | – |
| 122 | geiranger | 2 | 3404 | 3541 | – | – |
| 123 | geiranger | 3 | 1082 | 10520 | – | 1 |
| 124 | geiranger | 4 | 4202 | 4492 | 1, 2 | – |
| 125 | geiranger | 5 | 26199 | 8398 | 1, 3 | – |
| 126 | geiranger | 6 | 16757 | 10199 | 1 | 1 |
| 127 | geiranger | 7 | 23139 | 10530 | 1 | 1 |
| 128 | geiranger | 8 | 19869 | 7875 | 1, 2 | – |
| 129 | geiranger | 9 | 4751 | 29310 | 1, 2 | 1 |
| 130 | geiranger | 10 | 18735 | 16461 | 1 | 1 |
| 131 | geiranger | 11 | 1962 | 2406 | – | – |
| 132 | geiranger | 12 | 1246 | 4157 | – | – |
| 133 | geiranger | 13 | 25951 | 30611 | 1 | 1 |
| 134 | geiranger | 14 | 3146 | 12912 | – | 1 |
| 135 | geiranger | 15 | 8864 | 21435 | – | 1 |
| 136 | geiranger | 16 | 5836 | 2048 | – | – |
| 137 | geiranger | 17 | 46142 | 31311 | 1 | 1 |
| 138 | geiranger | 18 | 1744 | 27945 | – | 1 |
| 139 | geiranger | 19 | 3034 | 14055 | – | 1, 2 |
| 140 | geiranger | 20 | 671 | 164 | – | – |
| 141 | hamburg | 1 | 13130 | 10611 | 1 | 1 |
| 142 | hamburg | 2 | 7394 | 314 | – | – |
| 143 | hamburg | 3 | 8348 | 2807 | – | 1, 2 |
| 144 | hamburg | 4 | 8298 | 8953 | – | 1, 2 |
| 145 | hamburg | 5 | 10783 | 39176 | 1, 3 | 1, 3 |
| 146 | hamburg | 6 | 14169 | 11126 | 1 | 1 |
| 147 | hamburg | 7 | 6212 | 10601 | – | 1 |
| 148 | hamburg | 8 | 39750 | 22275 | 1, 2 | 1 |
| 149 | hamburg | 9 | 5315 | 14626 | 1, 2 | 1, 2 |
| 150 | hamburg | 10 | 21605 | 27000 | 1 | 1 |
| 151 | hamburg | 11 | 10690 | 4684 | 1 | – |
| 152 | hamburg | 12 | 11612 | 1912 | 1 | – |
| 153 | hamburg | 13 | 4332 | 10535 | 1, 2 | 1, 2 |
| 154 | hamburg | 14 | 16083 | 41732 | 1, 2 | 1 |
| 155 | hamburg | 15 | 45938 | 6039 | 1, 3, 3, 4 | 1, 3 |
| 156 | hamburg | 16 | 5880 | 14255 | – | 1 |
| 157 | hamburg | 17 | 8896 | 32818 | – | 1 |
| 158 | hamburg | 18 | 8869 | 13976 | 1, 2 | 1 |
| 159 | hamburg | 19 | 12976 | 5736 | 1 | – |
| 160 | hamburg | 20 | 5213 | 916 | – | – |
| 161 | copenhagen | 1 | 1689 | 3270 | – | – |
| 162 | copenhagen | 2 | 13300 | 16421 | 1 | 1 |
| 163 | copenhagen | 3 | 4512 | 16560 | – | 1 |
| 164 | copenhagen | 4 | 2877 | 1609 | – | – |
| 165 | copenhagen | 5 | 588 | 4593 | – | – |
| 166 | copenhagen | 6 | 3342 | 3698 | – | – |
| 167 | copenhagen | 7 | 1415 | 13118 | – | 1 |
| 168 | copenhagen | 8 | 13106 | 1811 | 1 | – |
| 169 | copenhagen | 9 | 11636 | 1323 | 1 | – |
| 170 | copenhagen | 10 | 4009 | 12977 | – | 1 |
| 171 | copenhagen | 11 | 3047 | 1214 | – | – |
| 172 | copenhagen | 12 | 7806 | 18506 | – | 1 |
| 173 | copenhagen | 13 | 2645 | 11352 | – | 1 |
| 174 | copenhagen | 14 | 19166 | 966 | 1 | – |
| 175 | copenhagen | 15 | 11170 | 8741 | 1 | – |
| 176 | copenhagen | 16 | 2635 | 1001 | – | – |
| 177 | copenhagen | 17 | 16058 | 13918 | 1 | 1 |
| 178 | copenhagen | 18 | 8791 | 5335 | – | – |
| 179 | copenhagen | 19 | 471 | 9000 | – | – |
| 180 | copenhagen | 20 | 251 | 580 | – | – |
| 181 | stockholm | 1 | 838 | 4731 | – | – |
| 182 | stockholm | 2 | 1400 | 5856 | – | – |
| 183 | stockholm | 3 | 8359 | 14432 | – | 1 |
| 184 | stockholm | 4 | 10304 | 23937 | 1 | 1 |
| 185 | stockholm | 5 | 3262 | 302 | – | – |
| 186 | stockholm | 6 | 6356 | 6538 | – | – |
| 187 | stockholm | 7 | 1852 | 9142 | – | – |
| 188 | stockholm | 8 | 11979 | 33936 | 1 | 1 |
| 189 | stockholm | 9 | 10948 | 21028 | 1 | 1 |
| 190 | stockholm | 10 | 27967 | 14431 | 1, 3 | 1 |
| 191 | stockholm | 11 | 2764 | 18373 | – | 1 |
| 192 | stockholm | 12 | 645 | 2491 | – | – |
| 193 | stockholm | 13 | 33447 | 30683 | 1 | 1 |
| 194 | stockholm | 14 | 37463 | 32051 | 1 | 1, 2 |
| 195 | stockholm | 15 | 14450 | 617 | 1 | – |
| 196 | stockholm | 16 | 6667 | 23350 | – | 1 |
| 197 | stockholm | 17 | 18684 | 4202 | 1 | 1, 2 |
| 198 | stockholm | 18 | 24503 | 30270 | 1 | 1, 2 |
| 199 | stockholm | 19 | 17968 | 539 | 1 | – |
| 200 | stockholm | 20 | 543 | 796 | – | – |
| 221 | tallinn | 1 | 1377 | 183 | – | – |
| 222 | tallinn | 2 | 5836 | 4151 | – | – |
| 223 | tallinn | 3 | 42920 | 18768 | 1, 2 | 1 |
| 224 | tallinn | 4 | 20603 | 4291 | 1, 2 | 1, 2 |
| 225 | tallinn | 5 | 10733 | 11652 | 1, 3, 3, 4 | 1 |
| 226 | tallinn | 6 | 5911 | 716 | – | – |
| 227 | tallinn | 7 | 5195 | 1874 | – | – |
| 228 | tallinn | 8 | 23284 | 3334 | 1 | – |
| 229 | tallinn | 9 | 9032 | 8255 | – | – |
| 230 | tallinn | 10 | 42430 | 47601 | 1, 3 | 1 |
| 231 | tallinn | 11 | 906 | 4358 | – | – |
| 232 | tallinn | 12 | 7915 | 3028 | – | – |
| 233 | tallinn | 13 | 27323 | 19733 | 1 | 1, 2 |
| 234 | tallinn | 14 | 8931 | 15263 | – | 1 |
| 235 | tallinn | 15 | 41036 | 1909 | 1 | 1, 3 |
| 236 | tallinn | 16 | 4238 | 16253 | – | 1 |
| 237 | tallinn | 17 | 39545 | 9210 | 1 | – |
| 238 | tallinn | 18 | 7372 | 22662 | 1, 2 | 1 |
| 239 | tallinn | 19 | 10994 | 7352 | 1 | – |
| 240 | tallinn | 20 | 648 | 5220 | – | – |
| 261 | amsterdam | 1 | 36289 | 48355 | 1, 3 | 1, 3 |
| 262 | amsterdam | 2 | 1305 | 207 | – | – |
| 263 | amsterdam | 3 | 419 | 2977 | – | – |
| 264 | amsterdam | 4 | 1952 | 2614 | – | – |
| 265 | amsterdam | 5 | 30547 | 554 | 1 | 1, 3, 3, 4 |
| 266 | amsterdam | 6 | 5675 | 9846 | – | – |
| 267 | amsterdam | 7 | 25699 | 15211 | 1 | 1 |
| 268 | amsterdam | 8 | 4854 | 138 | – | – |
| 269 | amsterdam | 9 | 487 | 4669 | – | – |
| 270 | amsterdam | 10 | 993 | 27645 | 1, 3, 3, 4 | 1 |
| 271 | amsterdam | 11 | 9820 | 8992 | – | – |
| 272 | amsterdam | 12 | 1359 | 15146 | 1, 2 | 1 |
| 273 | amsterdam | 13 | 215 | 312 | – | – |
| 274 | amsterdam | 14 | 1947 | 2108 | – | – |
| 275 | amsterdam | 15 | 110 | 31764 | – | 1 |
| 276 | amsterdam | 16 | 7676 | 10590 | – | 1 |
| 277 | amsterdam | 17 | 4230 | 4896 | – | – |
| 278 | amsterdam | 18 | 1717 | 1425 | – | – |
| 279 | amsterdam | 19 | 4867 | 3883 | – | – |
| 280 | amsterdam | 20 | 486 | 733 | – | – |
| 301 | dublin | 1 | 12261 | 51 | 1 | – |
| 302 | dublin | 2 | 12964 | 1782 | 1 | – |
| 303 | dublin | 3 | 2050 | 6688 | – | – |
| 304 | dublin | 4 | 1809 | 108 | – | – |
| 305 | dublin | 5 | 26275 | 15025 | 1 | 1 |
| 306 | dublin | 6 | 10652 | 2050 | 1 | – |
| 307 | dublin | 7 | 5325 | 882 | – | – |
| 308 | dublin | 8 | 1996 | 1354 | – | – |
| 309 | dublin | 9 | 3188 | 145 | – | – |
| 310 | dublin | 10 | 842 | 31913 | 1, 3, 3, 4 | 1 |
| 311 | dublin | 11 | 3743 | 46115 | – | 1 |
| 312 | dublin | 12 | 3525 | 14484 | – | 1 |
| 313 | dublin | 13 | 1863 | 2438 | – | – |
| 314 | dublin | 14 | 485 | 4041 | – | – |
| 315 | dublin | 15 | 2397 | 17488 | 1, 3, 3, 4 | 1 |
| 316 | dublin | 16 | 1455 | 12260 | – | 1 |
| 317 | dublin | 17 | 2831 | 550 | – | – |
| 318 | dublin | 18 | 185 | 1571 | – | – |
| 319 | dublin | 19 | 1781 | 441 | – | – |
| 320 | dublin | 20 | 1824 | 7151 | – | – |
| 341 | porto | 1 | 29694 | 25329 | 1 | 1 |
| 342 | porto | 2 | 9173 | 499 | – | – |
| 343 | porto | 3 | 3688 | 314 | – | – |
| 344 | porto | 4 | 180 | 241 | – | – |
| 345 | porto | 5 | 23288 | 45109 | 1 | 1 |
| 346 | porto | 6 | 8971 | 4670 | – | – |
| 347 | porto | 7 | 2224 | 328 | – | – |
| 348 | porto | 8 | 69 | 1626 | – | – |
| 349 | porto | 9 | 2249 | 350 | – | – |
| 350 | porto | 10 | 3772 | 14428 | – | 1 |
| 351 | porto | 11 | 13549 | 27700 | 1 | 1 |
| 352 | porto | 12 | 13140 | 7349 | 1 | – |
| 353 | porto | 13 | 3424 | 506 | – | – |
| 354 | porto | 14 | 884 | 684 | – | – |
| 355 | porto | 15 | 6184 | 10919 | – | 1 |
| 356 | porto | 16 | 1113 | 2734 | – | – |
| 357 | porto | 17 | 2005 | 910 | – | – |
| 358 | porto | 18 | 1476 | 2 | – | – |
| 359 | porto | 19 | 801 | 1773 | – | – |
| 360 | porto | 20 | 328 | 756 | – | – |
| 381 | gibraltar | 1 | 3935 | 4686 | – | – |
| 382 | gibraltar | 2 | 6368 | 903 | – | – |
| 383 | gibraltar | 3 | 2748 | 2723 | – | – |
| 384 | gibraltar | 4 | 3210 | 20 | – | – |
| 385 | gibraltar | 5 | 28228 | 1786 | 1 | 1, 3, 3, 4 |
| 386 | gibraltar | 6 | 12632 | 10894 | 1 | 1 |
| 387 | gibraltar | 7 | 2133 | 926 | – | – |
| 388 | gibraltar | 8 | 3802 | 301 | – | – |
| 389 | gibraltar | 9 | 1369 | 1676 | – | – |
| 390 | gibraltar | 10 | 32609 | 4256 | 1 | – |
| 391 | gibraltar | 11 | 6901 | 8016 | – | – |
| 392 | gibraltar | 12 | 1347 | 16599 | – | 1 |
| 393 | gibraltar | 13 | 4405 | 2665 | – | – |
| 394 | gibraltar | 14 | 562 | 4631 | – | – |
| 395 | gibraltar | 15 | 16058 | 8259 | 1 | – |
| 396 | gibraltar | 16 | 16061 | 29130 | 1 | 1 |
| 397 | gibraltar | 17 | 1434 | 992 | – | – |
| 398 | gibraltar | 18 | 715 | 1535 | – | – |
| 399 | gibraltar | 19 | 1108 | 246 | – | – |
| 400 | gibraltar | 20 | 5772 | 255 | – | – |
| 421 | marseille | 1 | 5666 | 4237 | – | – |
| 422 | marseille | 2 | 29710 | 5300 | 1 | – |
| 423 | marseille | 3 | 81 | 3107 | – | – |
| 424 | marseille | 4 | 3345 | 5265 | – | – |
| 425 | marseille | 5 | 5013 | 4339 | – | 1, 3, 3, 4 |
| 426 | marseille | 6 | 1788 | 29571 | – | 1 |
| 427 | marseille | 7 | 15353 | 21327 | 1 | 1 |
| 428 | marseille | 8 | 1202 | 6869 | – | – |
| 429 | marseille | 9 | 741 | 4963 | – | – |
| 430 | marseille | 10 | 4174 | 3538 | 1, 3, 3, 4 | 1, 3, 3, 4 |
| 431 | marseille | 11 | 18566 | 4992 | 1 | – |
| 432 | marseille | 12 | 2637 | 4356 | – | – |
| 433 | marseille | 13 | 1860 | 1115 | – | – |
| 434 | marseille | 14 | 3199 | 1331 | – | – |
| 435 | marseille | 15 | 2574 | 3632 | 1, 3, 3, 4 | 1, 3, 3, 4 |
| 436 | marseille | 16 | 5472 | 10440 | – | 1 |
| 437 | marseille | 17 | 3754 | 209 | – | – |
| 438 | marseille | 18 | 10223 | 6416 | 1 | – |
| 439 | marseille | 19 | 879 | 675 | – | – |
| 440 | marseille | 20 | 16376 | 18838 | 1 | 1 |
| 461 | valletta | 1 | 9956 | 82 | – | – |
| 462 | valletta | 2 | 1564 | 2957 | – | – |
| 463 | valletta | 3 | 39 | 3945 | – | – |
| 464 | valletta | 4 | 36 | 2109 | – | – |
| 465 | valletta | 5 | 18995 | 33973 | 1 | 1 |
| 466 | valletta | 6 | 798 | 3699 | – | – |
| 467 | valletta | 7 | 14134 | 15336 | 1 | 1 |
| 468 | valletta | 8 | 2647 | 2548 | – | – |
| 469 | valletta | 9 | 2302 | 213 | – | – |
| 470 | valletta | 10 | 9702 | 4550 | – | – |
| 471 | valletta | 11 | 3049 | 24271 | – | 1 |
| 472 | valletta | 12 | 1280 | 5119 | – | – |
| 473 | valletta | 13 | 3145 | 3415 | – | – |
| 474 | valletta | 14 | 5720 | 1224 | – | – |
| 475 | valletta | 15 | 4832 | 5281 | – | – |
| 476 | valletta | 16 | 1131 | 2992 | – | – |
| 477 | valletta | 17 | 1183 | 1726 | – | – |
| 478 | valletta | 18 | 2991 | 127 | – | – |
| 479 | valletta | 19 | 224 | 2929 | – | – |
| 480 | valletta | 20 | 409 | 285 | – | – |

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
| 22 | split | 2 | oddech | 2×6 | 10 | 5 | 7/1 | dodávky 1 | 32520 | 46.712 % | 1 | 469 | 1157 | 0 | 528 | 529 | – |
| 23 | split | 3 | běžná | 3×5 | 10 | 6 | 1/5 | dodávky 2 | 300 | 11.535 % | 4 | 114 | 160 | 4 | 1729 | 1730 | – |
| 24 | split | 4 | běžná | 5×2 | 8 | 6 | 2/4 | dodávky 2 | 40 | 25.000 % | 2 | 24 | 64 | 3 | 99 | 100 | – |
| 25 | split | 5 | těžká | 6×3 | 12 | 6 | 2/4 | dodávky 3 | 17010 | 0.223 % | 8 | 962 | 2485 | 4 | 45 | 46 | – |
| 26 | split | 6 | oddech | 4×3 | 10 | 5 | 3/3 | dodávky 1 | 35874 | 43.958 % | 1 | 270 | 917 | 1 | 2871 | 2872 | – |
| 27 | split | 7 | oddech | 3×4 | 9 | 5 | 1/4 | dodávky 1 | 15 | 48.438 % | 1 | 2 | 18 | 4 | 2014 | 2015 | – |
| 28 | split | 8 | běžná | 5×4 | 18 | 6 | 4/3 | dodávky 2 | 4509360 | 15.956 % | 1 | 1444 | 4055 | 3 | 1078 | 1079 | – |
| 29 | split | 9 | běžná | 2×6 | 10 | 6 | 4/3 | dodávky 2 | 6624 | 22.198 % | 1 | 268 | 560 | 2 | 58 | 59 | – |
| 30 | split | 10 | těžká | 4×5 | 16 | 6 | 6/1 | dodávky 3 | 30366 | 4.222 % | 5 | 178 | 309 | 3 | 205 | 206 | – |
| 31 | split | 11 | oddech | 3×5 | 14 | 5 | 6/1 | dodávky 1 | 21376 | 36.073 % | 1 | 87 | 314 | 4 | 238 | 239 | – |
| 32 | split | 12 | oddech | 3×6 | 14 | 5 | 2/4 | dodávky 1 | 13104 | 47.093 % | 1 | 82 | 359 | 4 | 371 | 372 | – |
| 33 | split | 13 | běžná | 4×3 | 8 | 6 | 2/4 | dodávky 2 | 22 | 24.691 % | 2 | 9 | 26 | 3 | 641 | 642 | – |
| 34 | split | 14 | běžná | 4×5 | 18 | 6 | 5/5 | dodávky 1 | 341275894 | 35.023 % | 1 | 4620 | 14383 | 2 | 669 | 670 | – |
| 35 | split | 15 | těžká | 3×6 | 13 | 6 | 1/6 | dodávky 3 | 11616 | 1.708 % | 4 | 444 | 1156 | 3 | 39 | 40 | – |
| 36 | split | 16 | oddech | 5×3 | 14 | 5 | 5/3 | dodávky 1 | 787044 | 40.807 % | 1 | 425 | 891 | 0 | 2587 | 2588 | – |
| 37 | split | 17 | běžná | 4×4 | 11 | 6 | 6/1 | dodávky 2 | 4180 | 8.070 % | 2 | 121 | 258 | 3 | 114 | 115 | – |
| 38 | split | 18 | běžná | 2×5 | 8 | 6 | 3/3 | dodávky 2 | 6 | 12.500 % | 3 | 29 | 66 | 2 | 440 | 441 | – |
| 39 | split | 19 | běžná | 3×3 | 8 | 6 | 5/1 | dodávky 1 | 15 | 7.870 % | 5 | 57 | 129 | 3 | 1559 | 1560 | – |
| 40 | split | 20 | finále | 5×3 | 12 | 6 | 3/3 | dodávky 2 | 294 | 0.866 % | 7 | 246 | 462 | 4 | 143 | 144 | – |
| 41 | kotor | 1 | výuka | 5×2 | 7 | 7 | 4/3 | závory 1 | 420 | 100.000 % | 0 | 0 | 56 | 0 | pevná | – | – |
| 42 | kotor | 2 | oddech | 4×4 | 14 | 6 | 2/7 | dodávky 1, závory 1 | 32759 | 50.000 % | 1 | 98 | 298 | 3 | 5629 | 5630 | – |
| 43 | kotor | 3 | běžná | 5×4 | 14 | 7 | 5/3 | dodávky 2, závory 1 | 167118 | 7.808 % | 2 | 252 | 514 | 3 | 1257 | 1258 | – |
| 44 | kotor | 4 | běžná | 4×5 | 14 | 7 | 3/4 | dodávky 2, závory 2 | 3843 | 8.513 % | 3 | 90 | 268 | 4 | 21687 | 21688 | 1 |
| 45 | kotor | 5 | těžká | 5×4 | 12 | 7 | 7/2 | dodávky 3, závory 2 | 2122 | 1.901 % | 5 | 387 | 683 | 3 | 1990 | 1991 | – |
| 46 | kotor | 6 | oddech | 6×2 | 10 | 6 | 1/5 | dodávky 1, závory 1 | 1040 | 47.700 % | 1 | 120 | 272 | 4 | 4187 | 4188 | – |
| 47 | kotor | 7 | oddech | 6×3 | 14 | 6 | 5/4 | dodávky 1, závory 1 | 1044309 | 41.098 % | 1 | 2651 | 7547 | 3 | 6556 | 6557 | – |
| 48 | kotor | 8 | běžná | 3×5 | 11 | 7 | 5/2 | dodávky 2, závory 2 | 1212 | 7.410 % | 3 | 268 | 437 | 1 | 7541 | 7542 | – |
| 49 | kotor | 9 | běžná | 3×4 | 8 | 7 | 1/6 | dodávky 2, závory 1 | 930 | 16.580 % | 2 | 124 | 218 | 1 | 3906 | 3907 | – |
| 50 | kotor | 10 | těžká | 6×3 | 12 | 7 | 1/7 | dodávky 3, závory 2 | 1470 | 0.550 % | 8 | 290 | 771 | 3 | 7182 | 7183 | – |
| 51 | kotor | 11 | oddech | 3×6 | 14 | 6 | 5/3 | dodávky 1, závory 1 | 28800 | 48.962 % | 1 | 4 | 92 | 1 | 7101 | 7102 | – |
| 52 | kotor | 12 | oddech | 3×6 | 14 | 6 | 4/4 | dodávky 1, závory 1 | 33540528 | 47.959 % | 1 | 266 | 1394 | 1 | 4530 | 4531 | – |
| 53 | kotor | 13 | běžná | 5×3 | 9 | 7 | 5/4 | dodávky 2, závory 2 | 618 | 10.513 % | 2 | 168 | 276 | 1 | 2686 | 2687 | – |
| 54 | kotor | 14 | běžná | 3×5 | 10 | 7 | 2/5 | dodávky 2, závory 1 | 138 | 15.985 % | 2 | 47 | 111 | 3 | 3144 | 3145 | – |
| 55 | kotor | 15 | těžká | 5×5 | 20 | 7 | 5/4 | dodávky 3, závory 2 | 5863500 | 1.100 % | 7 | 382 | 898 | 4 | 2241 | 2242 | – |
| 56 | kotor | 16 | oddech | 5×3 | 12 | 6 | 4/2 | dodávky 1, závory 1 | 3314 | 41.551 % | 1 | 26 | 123 | 2 | 6019 | 6020 | – |
| 57 | kotor | 17 | běžná | 3×6 | 13 | 7 | 6/2 | dodávky 2, závory 1 | 70836 | 13.503 % | 2 | 735 | 1672 | 2 | 128 | 129 | – |
| 58 | kotor | 18 | běžná | 6×3 | 13 | 7 | 3/5 | dodávky 1, závory 2 | 8176 | 12.219 % | 2 | 429 | 858 | 2 | 7013 | 7014 | – |
| 59 | kotor | 19 | běžná | 3×6 | 15 | 7 | 6/5 | dodávky 1, závory 1 | 580772 | 6.150 % | 3 | 466 | 1136 | 1 | 2243 | 2244 | – |
| 60 | kotor | 20 | finále | 4×5 | 15 | 7 | 2/5 | dodávky 3, závory 2 | 39300 | 0.093 % | 5 | 442 | 1152 | 3 | 77 | 78 | – |
| 61 | venice | 1 | výuka | 6×2 | 8 | 8 | 4/4 | směrovky 1 | 70 | 100.000 % | 0 | 0 | 25 | 0 | pevná | – | – |
| 62 | venice | 2 | oddech | 3×6 | 14 | 7 | 5/4 | dodávky 1, směrovky 1 | 8565888 | 36.397 % | 1 | 1451 | 4616 | 1 | 128 | 129 | – |
| 63 | venice | 3 | běžná | 3×5 | 11 | 8 | 4/4 | dodávky 2, závory 2, směrovky 1 | 168 | 25.000 % | 2 | 180 | 285 | 2 | 5198 | 5199 | – |
| 64 | venice | 4 | běžná | 5×3 | 11 | 8 | 4/4 | dodávky 2, závory 1, směrovky 1 | 2378 | 2.220 % | 5 | 174 | 361 | 3 | 22958 | 22959 | 1 |
| 65 | venice | 5 | těžká | 5×4 | 15 | 8 | 5/4 | dodávky 2, závory 2, směrovky 3 | 420 | 0.241 % | 10 | 152 | 190 | 4 | 3325 | 3326 | – |
| 66 | venice | 6 | oddech | 3×6 | 14 | 7 | 4/6 | dodávky 1, směrovky 1 | 53926908 | 36.177 % | 1 | 3698 | 10660 | 0 | 7390 | 7391 | – |
| 67 | venice | 7 | oddech | 3×5 | 14 | 7 | 6/5 | dodávky 1, směrovky 1 | 531312 | 45.224 % | 1 | 309 | 1116 | 2 | 1377 | 1378 | – |
| 68 | venice | 8 | běžná | 5×5 | 20 | 8 | 7/4 | dodávky 1, závory 1, směrovky 2 | 1284897978 | 3.613 % | 2 | 16670 | 48301 | 1 | 6602 | 6603 | – |
| 69 | venice | 9 | běžná | 5×4 | 17 | 8 | 4/7 | dodávky 1, závory 1, směrovky 1 | 9646328 | 8.460 % | 2 | 1594 | 4842 | 4 | 7756 | 7757 | – |
| 70 | venice | 10 | těžká | 4×5 | 15 | 8 | 5/3 | dodávky 3, závory 2, směrovky 3 | 51926 | 2.314 % | 3 | 1406 | 2471 | 3 | 2825 | 2826 | – |
| 71 | venice | 11 | oddech | 5×3 | 14 | 7 | 4/7 | dodávky 1, směrovky 1 | 6720 | 49.904 % | 1 | 6 | 174 | 4 | 4124 | 4125 | – |
| 72 | venice | 12 | oddech | 3×5 | 14 | 7 | 3/6 | dodávky 1, směrovky 1 | 83821 | 31.698 % | 1 | 255 | 738 | 2 | 4106 | 4107 | – |
| 73 | venice | 13 | běžná | 4×6 | 18 | 8 | 4/7 | dodávky 2, závory 1, směrovky 2 | 133290748 | 3.489 % | 1 | 1980 | 6613 | 2 | 6140 | 6141 | – |
| 74 | venice | 14 | běžná | 4×5 | 16 | 8 | 4/4 | dodávky 2, závory 1, směrovky 1 | 477522 | 6.789 % | 2 | 454 | 1184 | 3 | 10601 | 10602 | 1 |
| 75 | venice | 15 | těžká | 4×6 | 20 | 8 | 6/6 | dodávky 2, závory 2, směrovky 2 | 236954460 | 0.242 % | 8 | 4721 | 11777 | 4 | 7254 | 7255 | – |
| 76 | venice | 16 | oddech | 5×3 | 14 | 7 | 6/5 | dodávky 1, směrovky 1 | 31460 | 37.672 % | 1 | 120 | 672 | 4 | 2454 | 2455 | – |
| 77 | venice | 17 | běžná | 5×5 | 20 | 8 | 6/6 | dodávky 2, závory 1, směrovky 1 | 29277844 | 3.472 % | 2 | 848 | 2583 | 2 | 7110 | 7111 | – |
| 78 | venice | 18 | běžná | 4×6 | 20 | 8 | 5/5 | dodávky 2, závory 2, směrovky 2 | 5094261 | 7.710 % | 3 | 130 | 380 | 4 | 2300 | 2301 | – |
| 79 | venice | 19 | běžná | 4×3 | 10 | 8 | 3/6 | dodávky 1, závory 1, směrovky 2 | 24 | 2.713 % | 5 | 68 | 98 | 3 | 4066 | 4067 | – |
| 80 | venice | 20 | finále | 5×5 | 20 | 8 | 5/7 | dodávky 3, závory 2, směrovky 3 | 13337430 | 0.109 % | 7 | 3755 | 8073 | 3 | 295 | 296 | – |
| 81 | athinios | 1 | výuka | 5×2 | 9 | 9 | 5/4 | dvojice 1 | 126 | 100.000 % | 0 | 0 | 30 | 0 | pevná | – | – |
| 82 | athinios | 2 | oddech | 3×6 | 14 | 8 | 6/5 | dodávky 1, dvojice 1 | 11428347 | 32.667 % | 1 | 3317 | 10735 | 1 | 6516 | 6517 | – |
| 83 | athinios | 3 | běžná | 4×4 | 11 | 8 | 4/4 | dodávky 1, závory 2, dvojice 1 | 1316 | 5.929 % | 3 | 476 | 1063 | 4 | 14194 | 64195 | 1, 2 |
| 84 | athinios | 4 | běžná | 4×5 | 16 | 8 | 3/5 | dodávky 2, závory 2, dvojice 1 | 170985 | 4.187 % | 6 | 657 | 1611 | 2 | 5965 | 55966 | 1, 2 |
| 85 | athinios | 5 | těžká | 5×4 | 15 | 10 | 6/5 | dodávky 2, závory 2, směrovky 2, dvojice 1 | 122669 | 0.408 % | 3 | 1586 | 3720 | 3 | 10887 | 10888 | 1 |
| 86 | athinios | 6 | oddech | 4×4 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 534000 | 48.112 % | 1 | 940 | 3280 | 0 | 30515 | 30516 | 1 |
| 87 | athinios | 7 | oddech | 3×6 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 23039036 | 31.445 % | 1 | 4353 | 14566 | 1 | 10501 | 10502 | 1 |
| 88 | athinios | 8 | běžná | 3×6 | 13 | 9 | 6/3 | dodávky 2, závory 1, dvojice 1 | 30852 | 5.973 % | 1 | 393 | 936 | 3 | 9039 | 9040 | – |
| 89 | athinios | 9 | běžná | 5×3 | 12 | 9 | 6/3 | dodávky 1, závory 1, dvojice 1 | 8760 | 6.236 % | 5 | 570 | 850 | 3 | 8134 | 8135 | – |
| 90 | athinios | 10 | těžká | 5×4 | 15 | 10 | 6/5 | dodávky 3, závory 2, dvojice 2 | 282068 | 0.186 % | 3 | 2041 | 5312 | 4 | 25449 | 175450 | 1, 3, 3, 4 |
| 91 | athinios | 11 | oddech | 4×4 | 14 | 8 | 7/3 | dodávky 1, dvojice 1 | 48720 | 36.685 % | 1 | 134 | 833 | 4 | 23379 | 23380 | 1 |
| 92 | athinios | 12 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 2181888 | 37.953 % | 1 | 1673 | 6114 | 0 | 4063 | 4064 | – |
| 93 | athinios | 13 | běžná | 3×6 | 14 | 8 | 4/4 | dodávky 1, závory 1, dvojice 1 | 3975 | 6.371 % | 3 | 279 | 777 | 4 | 165 | 50166 | 1, 2 |
| 94 | athinios | 14 | běžná | 6×2 | 10 | 9 | 7/3 | dodávky 2, směrovky 1, dvojice 1 | 1860 | 22.545 % | 1 | 154 | 440 | 2 | 30630 | 30631 | 1 |
| 95 | athinios | 15 | těžká | 4×6 | 20 | 10 | 7/5 | dodávky 3, směrovky 3, dvojice 2 | 118964484 | 0.224 % | 5 | 3411 | 7110 | 4 | 3435 | 153436 | 1, 3, 3, 4 |
| 96 | athinios | 16 | oddech | 5×3 | 14 | 8 | 5/3 | dodávky 1, dvojice 1 | 10860 | 35.077 % | 1 | 98 | 322 | 4 | 3801 | 3802 | – |
| 97 | athinios | 17 | běžná | 5×3 | 11 | 9 | 2/7 | dodávky 2, směrovky 2, dvojice 1 | 5768 | 10.388 % | 1 | 271 | 576 | 3 | 30424 | 30425 | 1 |
| 98 | athinios | 18 | běžná | 4×6 | 20 | 9 | 5/7 | dodávky 1, závory 1, dvojice 1 | 21388608701 | 3.161 % | 1 | 14576 | 60334 | 1 | 13074 | 13075 | 1 |
| 99 | athinios | 19 | běžná | 4×5 | 15 | 9 | 7/2 | dodávky 1, závory 2, dvojice 1 | 1312530 | 4.415 % | 6 | 2356 | 8220 | 3 | 18584 | 18585 | 1 |
| 100 | athinios | 20 | finále | 4×5 | 15 | 10 | 7/3 | dodávky 3, závory 2, směrovky 3, dvojice 1 | 113054 | 0.259 % | 6 | 2013 | 4478 | 4 | 4311 | 4312 | – |
| 101 | istanbul | 1 | oddech | 4×4 | 14 | 8 | 5/5 | dodávky 1, dvojice 1 | 326232 | 36.926 % | 1 | 942 | 3072 | 1 | 7864 | 7865 | – |
| 102 | istanbul | 2 | oddech | 3×6 | 14 | 8 | 5/5 | dodávky 1, dvojice 1 | 97800 | 44.470 % | 1 | 394 | 1307 | 2 | 7268 | 7269 | – |
| 103 | istanbul | 3 | běžná | 6×3 | 11 | 9 | 2/7 | dodávky 2, závory 2, dvojice 1 | 400 | 2.851 % | 3 | 348 | 796 | 4 | 10414 | 10415 | 1 |
| 104 | istanbul | 4 | běžná | 5×5 | 20 | 9 | 6/6 | dodávky 1, závory 2, dvojice 1 | 152163660 | 15.074 % | 2 | 1477 | 4946 | 4 | 48964 | 48965 | 1 |
| 105 | istanbul | 5 | těžká | 5×5 | 20 | 10 | 5/7 | dodávky 2, závory 2, dvojice 1 | 17208288 | 0.262 % | 11 | 3326 | 8807 | 4 | 13012 | 13013 | 1 |
| 106 | istanbul | 6 | oddech | 4×4 | 14 | 8 | 6/6 | dodávky 1, závory 1 | 2090 | 68.750 % | 1 | 83 | 392 | 3 | 6599 | 6600 | – |
| 107 | istanbul | 7 | oddech | 5×3 | 14 | 8 | 4/7 | dodávky 1, dvojice 1 | 6839592 | 36.147 % | 1 | 772 | 2899 | 2 | 49 | 50 | – |
| 108 | istanbul | 8 | běžná | 4×6 | 20 | 9 | 6/7 | dodávky 2, závory 1, dvojice 1 | 13496751860 | 2.004 % | 1 | 10410 | 34363 | 4 | 40856 | 40857 | 1 |
| 109 | istanbul | 9 | běžná | 4×4 | 11 | 9 | 3/6 | dodávky 2, závory 1, dvojice 1 | 942 | 2.608 % | 3 | 80 | 237 | 3 | 3922 | 3923 | – |
| 110 | istanbul | 10 | těžká | 5×5 | 20 | 10 | 7/6 | dodávky 3, závory 2, dvojice 2 | 41694984 | 1.072 % | 3 | 1520 | 4647 | 4 | 30097 | 30098 | 1 |
| 111 | istanbul | 11 | oddech | 4×4 | 14 | 8 | 3/7 | dodávky 1, závory 1 | 2190 | 31.644 % | 1 | 37 | 183 | 4 | 20809 | 20810 | 1 |
| 112 | istanbul | 12 | oddech | 4×4 | 14 | 8 | 2/7 | dodávky 1, závory 1 | 27210 | 36.638 % | 1 | 234 | 638 | 4 | 6810 | 6811 | – |
| 113 | istanbul | 13 | běžná | 6×3 | 15 | 8 | 6/2 | dodávky 1, závory 2, dvojice 1 | 2549610 | 2.920 % | 2 | 2094 | 5511 | 3 | 16637 | 66638 | 1, 2 |
| 114 | istanbul | 14 | běžná | 5×5 | 20 | 9 | 4/5 | dodávky 1, závory 2, dvojice 1 | 622572 | 2.559 % | 3 | 632 | 1797 | 4 | 4414 | 4415 | – |
| 115 | istanbul | 15 | těžká | 6×4 | 20 | 10 | 6/7 | dodávky 2, závory 2, dvojice 2 | 92608 | 0.141 % | 3 | 735 | 1777 | 3 | 49994 | 99995 | 1, 3 |
| 116 | istanbul | 16 | oddech | 6×3 | 14 | 8 | 5/6 | dodávky 1, dvojice 1 | 85074 | 46.703 % | 1 | 342 | 1303 | 2 | 7782 | 7783 | – |
| 117 | istanbul | 17 | běžná | 3×5 | 10 | 9 | 4/5 | dodávky 2, závory 2, dvojice 1 | 581 | 2.808 % | 7 | 226 | 507 | 3 | 6436 | 6437 | – |
| 118 | istanbul | 18 | běžná | 4×6 | 20 | 9 | 6/7 | dodávky 2, závory 1, dvojice 1 | 195926295 | 3.649 % | 1 | 4070 | 10077 | 2 | 201 | 202 | – |
| 119 | istanbul | 19 | běžná | 5×5 | 20 | 9 | 6/7 | dodávky 2, závory 1, dvojice 1 | 14248335970 | 2.296 % | 1 | 14978 | 53330 | 1 | 41801 | 41802 | 1 |
| 120 | istanbul | 20 | finále | 4×6 | 20 | 10 | 7/7 | dodávky 2, závory 2, dvojice 1 | 502081440 | 0.019 % | 9 | 15530 | 58187 | 3 | 1939 | 1940 | – |
| 121 | geiranger | 1 | oddech | 3×5 | 14 | 8 | 5/7 | dodávky 1, směrovky 1 | 422906 | 41.345 % | 1 | 1466 | 3834 | 2 | 9850 | 9851 | – |
| 122 | geiranger | 2 | oddech | 6×3 | 14 | 8 | 7/5 | dodávky 1, směrovky 1 | 912513 | 31.478 % | 1 | 1664 | 4624 | 3 | 3541 | 3542 | – |
| 123 | geiranger | 3 | běžná | 6×4 | 20 | 9 | 6/6 | dodávky 1, směrovky 2, dvojice 1 | 514130170 | 3.369 % | 2 | 1968 | 5453 | 2 | 10520 | 10521 | 1 |
| 124 | geiranger | 4 | běžná | 4×6 | 20 | 9 | 7/6 | dodávky 1, směrovky 1, dvojice 1 | 2512271476 | 2.541 % | 1 | 3831 | 12900 | 3 | 4492 | 4493 | – |
| 125 | geiranger | 5 | těžká | 6×3 | 13 | 10 | 6/4 | dodávky 3, směrovky 2, dvojice 1 | 134954 | 0.495 % | 5 | 631 | 1759 | 3 | 8398 | 8399 | – |
| 126 | geiranger | 6 | oddech | 3×5 | 14 | 8 | 5/7 | dodávky 1, směrovky 1 | 373352 | 31.346 % | 1 | 1222 | 3028 | 3 | 10199 | 10200 | 1 |
| 127 | geiranger | 7 | oddech | 3×6 | 14 | 8 | 7/4 | dodávky 1, směrovky 1 | 5294 | 39.236 % | 1 | 33 | 249 | 4 | 10530 | 10531 | 1 |
| 128 | geiranger | 8 | běžná | 6×4 | 20 | 9 | 6/7 | dodávky 2, směrovky 1, dvojice 1 | 1371328 | 18.433 % | 2 | 194 | 1204 | 4 | 7875 | 7876 | – |
| 129 | geiranger | 9 | běžná | 4×4 | 14 | 9 | 4/5 | dodávky 2, směrovky 1, dvojice 1 | 54600 | 14.036 % | 3 | 366 | 943 | 4 | 29310 | 29311 | 1 |
| 130 | geiranger | 10 | těžká | 5×5 | 20 | 10 | 6/6 | dodávky 3, směrovky 3, dvojice 1 | 355080 | 0.275 % | 4 | 203 | 619 | 4 | 16461 | 16462 | 1 |
| 131 | geiranger | 11 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, směrovky 1 | 10826220 | 36.099 % | 1 | 2521 | 8484 | 2 | 2406 | 2407 | – |
| 132 | geiranger | 12 | oddech | 5×3 | 14 | 8 | 7/5 | dodávky 1, směrovky 1 | 13152 | 35.533 % | 1 | 125 | 469 | 3 | 4157 | 4158 | – |
| 133 | geiranger | 13 | běžná | 6×3 | 14 | 9 | 7/3 | dodávky 2, směrovky 2, dvojice 1 | 54863 | 2.761 % | 7 | 463 | 1125 | 3 | 30611 | 30612 | 1 |
| 134 | geiranger | 14 | běžná | 4×5 | 18 | 9 | 4/6 | dodávky 2, směrovky 1, dvojice 1 | 485542552 | 11.795 % | 1 | 1566 | 5286 | 3 | 12912 | 12913 | 1 |
| 135 | geiranger | 15 | těžká | 4×6 | 20 | 10 | 6/7 | dodávky 3, směrovky 2, dvojice 1 | 1122212 | 0.421 % | 3 | 1420 | 3722 | 3 | 21435 | 21436 | 1 |
| 136 | geiranger | 16 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, dvojice 1 | 11475 | 33.084 % | 1 | 86 | 283 | 1 | 2048 | 2049 | – |
| 137 | geiranger | 17 | běžná | 3×6 | 13 | 9 | 4/5 | dodávky 2, směrovky 1, dvojice 1 | 2880 | 2.139 % | 4 | 133 | 270 | 4 | 31311 | 31312 | 1 |
| 138 | geiranger | 18 | běžná | 3×6 | 14 | 9 | 3/6 | dodávky 2, směrovky 2, dvojice 1 | 2016 | 2.545 % | 3 | 356 | 625 | 3 | 27945 | 27946 | 1 |
| 139 | geiranger | 19 | běžná | 5×3 | 10 | 8 | 7/1 | dodávky 2, směrovky 2, dvojice 1 | 1440 | 2.651 % | 6 | 176 | 360 | 3 | 14055 | 64056 | 1, 2 |
| 140 | geiranger | 20 | finále | 6×4 | 20 | 10 | 7/7 | dodávky 2, směrovky 3, dvojice 1 | 566960 | 0.000 % | 13 | 1460 | 4411 | 4 | 164 | 165 | – |
| 141 | hamburg | 1 | oddech | 5×3 | 14 | 8 | 5/7 | dodávky 1, směrovky 1 | 860 | 47.753 % | 1 | 4 | 53 | 4 | 10611 | 10612 | 1 |
| 142 | hamburg | 2 | oddech | 3×5 | 14 | 8 | 5/6 | dodávky 1, dvojice 1 | 792 | 31.340 % | 1 | 18 | 78 | 4 | 314 | 315 | – |
| 143 | hamburg | 3 | běžná | 4×4 | 13 | 8 | 3/7 | dodávky 2, závory 1, směrovky 1 | 980020 | 32.487 % | 1 | 1344 | 3868 | 3 | 2807 | 52808 | 1, 2 |
| 144 | hamburg | 4 | běžná | 4×5 | 16 | 8 | 6/2 | dodávky 2, směrovky 2, dvojice 1 | 16030950 | 5.014 % | 1 | 2728 | 6772 | 4 | 8953 | 58954 | 1, 2 |
| 145 | hamburg | 5 | těžká | 6×4 | 20 | 10 | 7/6 | dodávky 2, závory 2, směrovky 2, dvojice 2 | 5286408 | 0.167 % | 4 | 3138 | 9138 | 3 | 39176 | 89177 | 1, 3 |
| 146 | hamburg | 6 | oddech | 4×4 | 14 | 8 | 7/2 | dodávky 1, dvojice 1 | 5308084 | 33.294 % | 1 | 1257 | 4381 | 2 | 11126 | 11127 | 1 |
| 147 | hamburg | 7 | oddech | 4×4 | 14 | 8 | 5/6 | dodávky 1, směrovky 1 | 2973588 | 34.443 % | 1 | 4052 | 13319 | 1 | 10601 | 10602 | 1 |
| 148 | hamburg | 8 | běžná | 4×6 | 20 | 9 | 6/6 | dodávky 2, směrovky 2, dvojice 1 | 1153950 | 2.130 % | 3 | 1306 | 2454 | 3 | 22275 | 22276 | 1 |
| 149 | hamburg | 9 | běžná | 6×3 | 13 | 8 | 6/2 | dodávky 2, závory 1, dvojice 1 | 74496 | 9.413 % | 3 | 171 | 583 | 4 | 14626 | 64627 | 1, 2 |
| 150 | hamburg | 10 | těžká | 5×5 | 20 | 10 | 7/7 | dodávky 3, závory 2, směrovky 3, dvojice 2 | 15620580 | 0.410 % | 7 | 1366 | 2734 | 4 | 27000 | 27001 | 1 |
| 151 | hamburg | 11 | oddech | 4×4 | 14 | 8 | 6/5 | dodávky 1, závory 1 | 642458448 | 34.670 % | 1 | 9537 | 35265 | 0 | 4684 | 4685 | – |
| 152 | hamburg | 12 | oddech | 3×6 | 14 | 8 | 6/5 | dodávky 1, směrovky 1 | 1820674 | 35.464 % | 1 | 1620 | 5095 | 2 | 1912 | 1913 | – |
| 153 | hamburg | 13 | běžná | 5×3 | 11 | 8 | 4/4 | dodávky 2, závory 2, směrovky 2 | 10726 | 4.092 % | 4 | 343 | 690 | 1 | 10535 | 60536 | 1, 2 |
| 154 | hamburg | 14 | běžná | 4×6 | 20 | 9 | 7/6 | dodávky 2, závory 1, směrovky 1 | 593421706 | 3.638 % | 1 | 3930 | 11957 | 3 | 41732 | 41733 | 1 |
| 155 | hamburg | 15 | těžká | 5×5 | 20 | 10 | 7/4 | dodávky 3, závory 2, směrovky 2, dvojice 1 | 510225336 | 0.108 % | 13 | 6618 | 17439 | 3 | 6039 | 56040 | 1, 3 |
| 156 | hamburg | 16 | oddech | 4×4 | 14 | 8 | 6/4 | dodávky 1, směrovky 1 | 3150 | 38.735 % | 1 | 12 | 64 | 2 | 14255 | 14256 | 1 |
| 157 | hamburg | 17 | běžná | 6×4 | 20 | 9 | 6/7 | dodávky 1, závory 1, směrovky 1 | 30669654 | 6.188 % | 2 | 1384 | 3807 | 2 | 32818 | 32819 | 1 |
| 158 | hamburg | 18 | běžná | 5×3 | 12 | 9 | 4/5 | dodávky 2, směrovky 1, dvojice 1 | 8992 | 3.868 % | 4 | 123 | 297 | 3 | 13976 | 13977 | 1 |
| 159 | hamburg | 19 | běžná | 6×3 | 14 | 9 | 7/3 | dodávky 2, směrovky 2, dvojice 1 | 332460 | 4.155 % | 1 | 1970 | 6115 | 3 | 5736 | 5737 | – |
| 160 | hamburg | 20 | finále | 5×5 | 20 | 10 | 6/5 | dodávky 2, závory 2, směrovky 2, dvojice 1 | 162590148 | 0.000 % | 16 | 20251 | 48653 | 4 | 916 | 917 | – |
| 161 | copenhagen | 1 | výuka | 5×3 | 12 | 9 | 7/5 | dodávky 1, plachty 1 | 852 | 100.000 % | 0 | 0 | 134 | 2 | 3270 | 3271 | – |
| 162 | copenhagen | 2 | oddech | 6×3 | 14 | 8 | 6/6 | dodávky 1, plachty 2 | 6925561 | 36.573 % | 1 | 1995 | 8726 | 2 | 16421 | 16422 | 1 |
| 163 | copenhagen | 3 | běžná | 4×5 | 17 | 9 | 5/4 | dodávky 1, směrovky 1, plachty 4 | 112 | 5.158 % | 2 | 36 | 98 | 4 | 16560 | 16561 | 1 |
| 164 | copenhagen | 4 | běžná | 4×6 | 20 | 9 | 5/7 | dodávky 1, směrovky 1, plachty 2 | 19172520 | 4.380 % | 2 | 867 | 2623 | 4 | 1609 | 1610 | – |
| 165 | copenhagen | 5 | těžká | 4×5 | 17 | 10 | 5/6 | dodávky 3, směrovky 3, plachty 4 | 15663 | 0.369 % | 7 | 132 | 397 | 3 | 4593 | 4594 | – |
| 166 | copenhagen | 6 | oddech | 6×3 | 14 | 8 | 5/6 | dodávky 1, plachty 2 | 21744 | 46.233 % | 1 | 89 | 350 | 2 | 3698 | 3699 | – |
| 167 | copenhagen | 7 | oddech | 3×6 | 14 | 8 | 5/5 | dodávky 1, plachty 2 | 31945384 | 33.783 % | 1 | 3624 | 10157 | 2 | 13118 | 13119 | 1 |
| 168 | copenhagen | 8 | běžná | 4×6 | 20 | 9 | 7/6 | dodávky 2, směrovky 1, plachty 2 | 5666435740 | 3.089 % | 1 | 7211 | 24178 | 2 | 1811 | 1812 | – |
| 169 | copenhagen | 9 | běžná | 5×4 | 18 | 9 | 3/7 | dodávky 2, směrovky 2, plachty 4 | 263340 | 2.604 % | 5 | 172 | 659 | 4 | 1323 | 1324 | – |
| 170 | copenhagen | 10 | těžká | 6×3 | 15 | 10 | 5/5 | dodávky 3, směrovky 3, plachty 4 | 293066 | 0.546 % | 4 | 716 | 2039 | 2 | 12977 | 12978 | 1 |
| 171 | copenhagen | 11 | oddech | 4×4 | 14 | 8 | 7/4 | dodávky 1, plachty 2 | 1307438 | 40.433 % | 1 | 608 | 1999 | 1 | 1214 | 1215 | – |
| 172 | copenhagen | 12 | oddech | 4×4 | 14 | 8 | 5/4 | dodávky 1, plachty 2 | 730058 | 33.838 % | 1 | 829 | 2699 | 3 | 18506 | 18507 | 1 |
| 173 | copenhagen | 13 | běžná | 6×4 | 20 | 9 | 7/6 | dodávky 2, směrovky 1, plachty 4 | 189684 | 2.985 % | 4 | 387 | 911 | 4 | 11352 | 11353 | 1 |
| 174 | copenhagen | 14 | běžná | 4×6 | 20 | 9 | 7/6 | dodávky 1, směrovky 2, plachty 3 | 3061315400 | 2.111 % | 1 | 10787 | 40732 | 2 | 966 | 967 | – |
| 175 | copenhagen | 15 | těžká | 5×5 | 20 | 10 | 7/7 | dodávky 3, směrovky 3, plachty 5 | 7712820 | 0.271 % | 6 | 1666 | 4193 | 2 | 8741 | 8742 | – |
| 176 | copenhagen | 16 | oddech | 5×3 | 14 | 8 | 4/6 | dodávky 1, plachty 2 | 36228 | 30.479 % | 1 | 292 | 719 | 3 | 1001 | 1002 | – |
| 177 | copenhagen | 17 | běžná | 6×3 | 16 | 9 | 4/5 | dodávky 2, směrovky 1, plachty 2 | 549120 | 2.792 % | 1 | 1690 | 4612 | 4 | 13918 | 13919 | 1 |
| 178 | copenhagen | 18 | běžná | 6×4 | 20 | 9 | 7/5 | dodávky 1, směrovky 2, plachty 4 | 39589520 | 7.769 % | 1 | 793 | 2330 | 4 | 5335 | 5336 | – |
| 179 | copenhagen | 19 | běžná | 4×6 | 20 | 9 | 6/6 | dodávky 1, směrovky 1, plachty 4 | 43920 | 2.583 % | 3 | 24 | 172 | 4 | 9000 | 9001 | – |
| 180 | copenhagen | 20 | finále | 5×5 | 20 | 10 | 6/6 | dodávky 2, směrovky 3, plachty 4 | 1205848 | 0.002 % | 12 | 360 | 1121 | 4 | 580 | 581 | – |
| 181 | stockholm | 1 | oddech | 3×5 | 14 | 8 | 7/4 | dodávky 1, plachty 2 | 2221296 | 43.310 % | 1 | 583 | 1516 | 1 | 4731 | 4732 | – |
| 182 | stockholm | 2 | oddech | 6×3 | 14 | 8 | 5/6 | dodávky 1, plachty 2 | 476962 | 41.608 % | 1 | 321 | 883 | 0 | 5856 | 5857 | – |
| 183 | stockholm | 3 | běžná | 4×6 | 20 | 9 | 6/7 | dodávky 2, závory 1, plachty 2 | 11833020 | 2.757 % | 1 | 3709 | 9331 | 4 | 14432 | 14433 | 1 |
| 184 | stockholm | 4 | běžná | 6×3 | 13 | 9 | 5/4 | dodávky 2, závory 1, plachty 4 | 63774 | 4.507 % | 8 | 542 | 977 | 3 | 23937 | 23938 | 1 |
| 185 | stockholm | 5 | těžká | 3×6 | 13 | 10 | 4/6 | dodávky 2, závory 2, plachty 5 | 68520 | 0.347 % | 7 | 1674 | 4199 | 2 | 302 | 303 | – |
| 186 | stockholm | 6 | oddech | 4×4 | 14 | 8 | 3/7 | dodávky 1, závory 1 | 1592626 | 33.773 % | 1 | 875 | 2029 | 1 | 6538 | 6539 | – |
| 187 | stockholm | 7 | oddech | 5×3 | 14 | 8 | 6/6 | dodávky 1, plachty 2 | 29060 | 42.476 % | 1 | 183 | 804 | 4 | 9142 | 9143 | – |
| 188 | stockholm | 8 | běžná | 3×6 | 12 | 9 | 4/6 | dodávky 2, závory 2, plachty 3 | 28302 | 3.883 % | 4 | 1232 | 1787 | 2 | 33936 | 33937 | 1 |
| 189 | stockholm | 9 | běžná | 3×6 | 14 | 9 | 2/7 | dodávky 1, závory 1, plachty 3 | 147460 | 11.448 % | 2 | 768 | 1914 | 4 | 21028 | 21029 | 1 |
| 190 | stockholm | 10 | těžká | 5×4 | 15 | 10 | 3/7 | dodávky 3, závory 2, plachty 4 | 90634 | 0.342 % | 5 | 209 | 609 | 3 | 14431 | 14432 | 1 |
| 191 | stockholm | 11 | oddech | 3×5 | 14 | 8 | 7/4 | dodávky 1, plachty 2 | 30251 | 32.534 % | 1 | 185 | 542 | 2 | 18373 | 18374 | 1 |
| 192 | stockholm | 12 | oddech | 3×6 | 14 | 8 | 4/4 | dodávky 1, závory 1 | 341610 | 46.693 % | 1 | 382 | 1110 | 2 | 2491 | 2492 | – |
| 193 | stockholm | 13 | běžná | 4×6 | 20 | 9 | 6/4 | dodávky 1, závory 1, plachty 3 | 491280 | 2.296 % | 2 | 648 | 1623 | 4 | 30683 | 30684 | 1 |
| 194 | stockholm | 14 | běžná | 6×4 | 20 | 8 | 6/4 | dodávky 1, závory 2, plachty 2 | 7066788810 | 2.379 % | 1 | 10966 | 27290 | 1 | 32051 | 82052 | 1, 2 |
| 195 | stockholm | 15 | těžká | 5×5 | 20 | 10 | 4/6 | dodávky 2, závory 2, plachty 6 | 3309470 | 0.433 % | 3 | 412 | 1241 | 3 | 617 | 618 | – |
| 196 | stockholm | 16 | oddech | 3×5 | 14 | 8 | 4/7 | dodávky 1, plachty 2 | 2501490 | 31.777 % | 1 | 1665 | 5602 | 1 | 23350 | 23351 | 1 |
| 197 | stockholm | 17 | běžná | 3×6 | 15 | 8 | 3/6 | dodávky 1, závory 1, plachty 4 | 290858 | 5.748 % | 2 | 164 | 595 | 1 | 4202 | 54203 | 1, 2 |
| 198 | stockholm | 18 | běžná | 2×6 | 10 | 8 | 2/6 | dodávky 1, závory 1, plachty 2 | 120 | 7.272 % | 2 | 141 | 336 | 3 | 30270 | 80271 | 1, 2 |
| 199 | stockholm | 19 | běžná | 5×4 | 16 | 9 | 3/6 | dodávky 1, závory 2, plachty 3 | 226422 | 3.711 % | 2 | 1068 | 2085 | 3 | 539 | 540 | – |
| 200 | stockholm | 20 | finále | 5×5 | 20 | 10 | 7/7 | dodávky 2, závory 2, plachty 5 | 39445582 | 0.180 % | 7 | 4222 | 11323 | 3 | 796 | 797 | – |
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
| 221 | tallinn | 1 | výuka | 5×3 | 12 | 9 | 7/3 | dodávky 1, led 1 | 1665 | 100.000 % | 0 | 0 | 80 | 1 | 183 | 184 | – |
| 222 | tallinn | 2 | oddech | 4×4 | 14 | 8 | 2/7 | dodávky 1, led 1 | 114570 | 39.499 % | 1 | 222 | 814 | 2 | 4151 | 4152 | – |
| 223 | tallinn | 3 | běžná | 6×4 | 20 | 9 | 7/5 | dodávky 1, směrovky 1, led 1 | 51620232 | 4.001 % | 3 | 706 | 1898 | 3 | 18768 | 18769 | 1 |
| 224 | tallinn | 4 | běžná | 3×6 | 15 | 8 | 2/6 | dodávky 2, směrovky 2, led 1 | 1771272 | 2.440 % | 5 | 515 | 1193 | 3 | 4291 | 54292 | 1, 2 |
| 225 | tallinn | 5 | těžká | 4×6 | 18 | 10 | 6/4 | dodávky 3, směrovky 2, led 2 | 93293454 | 0.532 % | 9 | 2208 | 6340 | 3 | 11652 | 11653 | 1 |
| 226 | tallinn | 6 | oddech | 4×4 | 14 | 8 | 5/5 | dodávky 1, led 1 | 12555 | 30.076 % | 1 | 251 | 677 | 4 | 716 | 717 | – |
| 227 | tallinn | 7 | oddech | 4×4 | 14 | 8 | 5/7 | dodávky 1, led 1 | 15773016 | 39.535 % | 1 | 3628 | 12550 | 1 | 1874 | 1875 | – |
| 228 | tallinn | 8 | běžná | 3×6 | 14 | 9 | 6/4 | dodávky 2, směrovky 1, led 1 | 738452 | 2.290 % | 4 | 3402 | 7492 | 1 | 3334 | 3335 | – |
| 229 | tallinn | 9 | běžná | 3×5 | 13 | 9 | 3/6 | dodávky 1, směrovky 2, led 1 | 4273 | 6.216 % | 4 | 78 | 213 | 3 | 8255 | 8256 | – |
| 230 | tallinn | 10 | těžká | 4×6 | 20 | 10 | 7/6 | dodávky 2, směrovky 3, led 2 | 677949576 | 0.371 % | 4 | 10634 | 32382 | 3 | 47601 | 47602 | 1 |
| 231 | tallinn | 11 | oddech | 6×3 | 14 | 8 | 6/3 | dodávky 1, led 1 | 90720 | 50.000 % | 1 | 8 | 249 | 3 | 4358 | 4359 | – |
| 232 | tallinn | 12 | oddech | 3×6 | 14 | 8 | 4/6 | dodávky 1, led 1 | 6998652 | 38.980 % | 1 | 766 | 2228 | 1 | 3028 | 3029 | – |
| 233 | tallinn | 13 | běžná | 4×4 | 13 | 8 | 7/2 | dodávky 1, směrovky 1, led 1 | 6078736 | 25.089 % | 1 | 3702 | 13634 | 1 | 19733 | 69734 | 1, 2 |
| 234 | tallinn | 14 | běžná | 3×5 | 11 | 9 | 4/5 | dodávky 2, směrovky 2, led 1 | 1496 | 2.338 % | 4 | 166 | 433 | 3 | 15263 | 15264 | 1 |
| 235 | tallinn | 15 | těžká | 5×5 | 20 | 10 | 6/7 | dodávky 3, směrovky 3, led 2 | 219400 | 0.103 % | 7 | 1709 | 5278 | 4 | 1909 | 51910 | 1, 3 |
| 236 | tallinn | 16 | oddech | 6×3 | 14 | 8 | 5/5 | dodávky 1, led 1 | 20284965 | 33.974 % | 1 | 3012 | 9673 | 0 | 16253 | 16254 | 1 |
| 237 | tallinn | 17 | běžná | 5×3 | 12 | 9 | 2/7 | dodávky 2, směrovky 1, led 1 | 4680 | 4.175 % | 3 | 140 | 241 | 3 | 9210 | 9211 | – |
| 238 | tallinn | 18 | běžná | 4×4 | 14 | 9 | 5/4 | dodávky 2, směrovky 1, led 1 | 75078 | 4.250 % | 5 | 318 | 663 | 3 | 22662 | 22663 | 1 |
| 239 | tallinn | 19 | běžná | 6×4 | 20 | 9 | 7/6 | dodávky 1, směrovky 2, led 2 | 84667709118 | 4.530 % | 1 | 23378 | 94025 | 1 | 7352 | 7353 | – |
| 240 | tallinn | 20 | finále | 6×4 | 20 | 10 | 7/7 | dodávky 2, směrovky 3, led 3 | 230966984 | 0.001 % | 17 | 33515 | 120646 | 4 | 5220 | 5221 | – |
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
| 261 | amsterdam | 1 | výuka | 6×3 | 14 | 9 | 5/6 | dodávky 1, příliv 1 (perioda 3) | 20545 | 97.020 % | 0 | 41 | 424 | 2 | 48355 | 98356 | 1, 3 |
| 262 | amsterdam | 2 | oddech | 3×5 | 14 | 9 | 5/4 | dodávky 1, příliv 1 (perioda 2) | 110860 | 37.687 % | 1 | 598 | 1251 | 3 | 207 | 208 | – |
| 263 | amsterdam | 3 | běžná | 4×4 | 14 | 9 | 7/5 | dodávky 2, led 2, příliv 1 (perioda 3) | 1944 | 3.284 % | 4 | 48 | 113 | 4 | 2977 | 2978 | – |
| 264 | amsterdam | 4 | běžná | 3×6 | 14 | 9 | 5/6 | dodávky 2, led 1, příliv 1 (perioda 3) | 8714 | 5.679 % | 3 | 293 | 686 | 2 | 2614 | 2615 | – |
| 265 | amsterdam | 5 | těžká | 4×5 | 16 | 10 | 6/6 | dodávky 3, příliv 2 (perioda 2) | 9984 | 0.101 % | 8 | 126 | 394 | 3 | 554 | 150555 | 1, 3, 3, 4 |
| 266 | amsterdam | 6 | oddech | 6×3 | 14 | 9 | 4/5 | dodávky 1, příliv 1 (perioda 2) | 185920 | 31.585 % | 2 | 837 | 1705 | 3 | 9846 | 9847 | – |
| 267 | amsterdam | 7 | oddech | 3×6 | 14 | 9 | 7/6 | dodávky 1, příliv 1 (perioda 3) | 352980 | 28.226 % | 1 | 782 | 1802 | 1 | 15211 | 15212 | 1 |
| 268 | amsterdam | 8 | běžná | 5×3 | 14 | 9 | 6/4 | dodávky 1, led 2, příliv 1 (perioda 2) | 156144 | 3.570 % | 5 | 464 | 573 | 2 | 138 | 139 | – |
| 269 | amsterdam | 9 | běžná | 6×3 | 14 | 9 | 7/3 | dodávky 1, led 1, příliv 2 (perioda 3) | 71020 | 2.159 % | 8 | 698 | 1318 | 2 | 4669 | 4670 | – |
| 270 | amsterdam | 10 | těžká | 5×4 | 16 | 10 | 7/7 | dodávky 2, led 3, příliv 2 (perioda 2) | 3023496 | 0.411 % | 4 | 6197 | 12847 | 4 | 27645 | 27646 | 1 |
| 271 | amsterdam | 11 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, příliv 1 (perioda 3) | 9350210 | 29.965 % | 1 | 4765 | 14739 | 1 | 8992 | 8993 | – |
| 272 | amsterdam | 12 | oddech | 3×6 | 14 | 9 | 7/6 | dodávky 1, příliv 1 (perioda 2) | 581910 | 28.983 % | 1 | 965 | 2747 | 1 | 15146 | 15147 | 1 |
| 273 | amsterdam | 13 | běžná | 3×6 | 14 | 9 | 6/7 | dodávky 1, led 1, příliv 1 (perioda 3) | 9609 | 4.412 % | 3 | 196 | 412 | 4 | 312 | 313 | – |
| 274 | amsterdam | 14 | běžná | 4×4 | 14 | 9 | 5/6 | dodávky 2, led 2, příliv 1 (perioda 2) | 4162 | 2.442 % | 2 | 282 | 670 | 3 | 2108 | 2109 | – |
| 275 | amsterdam | 15 | těžká | 4×5 | 16 | 10 | 6/4 | dodávky 3, led 2, příliv 2 (perioda 3) | 1227996 | 1.142 % | 4 | 1524 | 3471 | 1 | 31764 | 31765 | 1 |
| 276 | amsterdam | 16 | oddech | 6×3 | 14 | 9 | 7/6 | dodávky 1, příliv 1 (perioda 2) | 4582522 | 26.108 % | 1 | 2949 | 8474 | 2 | 10590 | 10591 | 1 |
| 277 | amsterdam | 17 | běžná | 3×6 | 14 | 9 | 6/5 | dodávky 1, led 1, příliv 2 (perioda 2) | 695508 | 2.233 % | 4 | 2291 | 5126 | 1 | 4896 | 4897 | – |
| 278 | amsterdam | 18 | běžná | 4×4 | 14 | 9 | 7/4 | dodávky 2, led 2, příliv 1 (perioda 2) | 14860 | 7.718 % | 2 | 106 | 294 | 3 | 1425 | 1426 | – |
| 279 | amsterdam | 19 | běžná | 3×6 | 14 | 9 | 4/7 | dodávky 1, led 1, příliv 1 (perioda 3) | 801564 | 2.141 % | 8 | 1933 | 4287 | 3 | 3883 | 3884 | – |
| 280 | amsterdam | 20 | finále | 4×5 | 16 | 10 | 7/6 | dodávky 3, led 4, příliv 2 (perioda 3) | 16661640 | 0.201 % | 5 | 5556 | 16097 | 1 | 733 | 734 | – |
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
| 301 | dublin | 1 | oddech | 4×4 | 14 | 9 | 4/6 | dodávky 1, plachty 2 | 16216 | 29.246 % | 1 | 97 | 265 | 2 | 51 | 52 | – |
| 302 | dublin | 2 | oddech | 3×6 | 14 | 9 | 7/5 | dodávky 1, led 1 | 1875756 | 38.324 % | 1 | 629 | 1797 | 1 | 1782 | 1783 | – |
| 303 | dublin | 3 | běžná | 6×3 | 14 | 9 | 5/7 | dodávky 1, led 2, příliv 1 (perioda 3) | 28820 | 2.746 % | 2 | 311 | 825 | 3 | 6688 | 6689 | – |
| 304 | dublin | 4 | běžná | 3×6 | 14 | 9 | 6/5 | dodávky 1, plachty 2, led 1 | 35720 | 21.341 % | 2 | 536 | 879 | 2 | 108 | 109 | – |
| 305 | dublin | 5 | těžká | 4×5 | 16 | 10 | 7/7 | dodávky 3, plachty 4, led 2, příliv 2 (perioda 3) | 59910 | 0.136 % | 9 | 1470 | 2766 | 4 | 15025 | 15026 | 1 |
| 306 | dublin | 6 | oddech | 6×3 | 14 | 9 | 6/7 | dodávky 1, led 1 | 2058330 | 25.649 % | 1 | 1464 | 3867 | 3 | 2050 | 2051 | – |
| 307 | dublin | 7 | oddech | 6×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 9628916 | 28.475 % | 1 | 1475 | 5368 | 1 | 882 | 883 | – |
| 308 | dublin | 8 | běžná | 4×4 | 14 | 9 | 4/7 | dodávky 2, plachty 3, příliv 1 (perioda 3) | 12382720 | 4.913 % | 2 | 3567 | 8111 | 1 | 1354 | 1355 | – |
| 309 | dublin | 9 | běžná | 4×4 | 14 | 9 | 2/7 | dodávky 1, plachty 2, led 1 | 1422 | 7.300 % | 2 | 46 | 166 | 4 | 145 | 146 | – |
| 310 | dublin | 10 | těžká | 6×3 | 16 | 10 | 7/7 | dodávky 2, plachty 6, led 2, příliv 2 (perioda 2) | 75600 | 0.161 % | 5 | 1034 | 2391 | 2 | 31913 | 31914 | 1 |
| 311 | dublin | 11 | oddech | 3×5 | 14 | 9 | 6/6 | dodávky 1, led 1 | 14840 | 50.000 % | 1 | 49 | 199 | 2 | 46115 | 46116 | 1 |
| 312 | dublin | 12 | oddech | 5×3 | 14 | 9 | 5/6 | dodávky 1, plachty 2 | 1600 | 37.674 % | 1 | 26 | 108 | 4 | 14484 | 14485 | 1 |
| 313 | dublin | 13 | běžná | 4×4 | 14 | 9 | 5/7 | dodávky 1, plachty 3, příliv 1 (perioda 3) | 23211 | 2.730 % | 3 | 485 | 1039 | 3 | 2438 | 2439 | – |
| 314 | dublin | 14 | běžná | 3×6 | 14 | 9 | 4/5 | dodávky 2, plachty 2, příliv 1 (perioda 2) | 18598 | 6.914 % | 3 | 320 | 800 | 4 | 4041 | 4042 | – |
| 315 | dublin | 15 | těžká | 5×4 | 16 | 10 | 6/7 | dodávky 2, plachty 4, led 4, příliv 3 (perioda 2) | 47520 | 0.136 % | 7 | 1684 | 3505 | 3 | 17488 | 17489 | 1 |
| 316 | dublin | 16 | oddech | 5×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 14306872 | 25.220 % | 1 | 4479 | 14936 | 0 | 12260 | 12261 | 1 |
| 317 | dublin | 17 | běžná | 5×3 | 14 | 9 | 7/6 | dodávky 1, plachty 3, příliv 1 (perioda 3) | 6609540 | 2.938 % | 3 | 5141 | 14327 | 1 | 550 | 551 | – |
| 318 | dublin | 18 | běžná | 4×4 | 14 | 9 | 7/3 | dodávky 1, plachty 3, led 1 | 1908 | 3.449 % | 3 | 177 | 418 | 3 | 1571 | 1572 | – |
| 319 | dublin | 19 | běžná | 3×6 | 14 | 9 | 6/4 | dodávky 2, plachty 4, led 1 | 57156 | 5.301 % | 3 | 322 | 789 | 4 | 441 | 442 | – |
| 320 | dublin | 20 | finále | 5×4 | 16 | 10 | 7/7 | dodávky 3, plachty 4, led 3, příliv 2 (perioda 3) | 229716 | 0.007 % | 13 | 858 | 2322 | 3 | 7151 | 7152 | – |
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
| 341 | porto | 1 | oddech | 3×5 | 14 | 9 | 7/6 | dodávky 1, dvojice 1 | 55189 | 36.333 % | 1 | 287 | 931 | 2 | 25329 | 25330 | 1 |
| 342 | porto | 2 | oddech | 6×3 | 14 | 9 | 7/4 | dodávky 1, plachty 2 | 8196324 | 34.785 % | 1 | 2118 | 7684 | 1 | 499 | 500 | – |
| 343 | porto | 3 | běžná | 5×3 | 14 | 9 | 5/6 | dodávky 1, dvojice 1, plachty 4 | 40 | 2.322 % | 3 | 72 | 183 | 4 | 314 | 315 | – |
| 344 | porto | 4 | běžná | 6×3 | 14 | 9 | 6/7 | dodávky 2, dvojice 1, příliv 1 (perioda 2) | 3786252 | 9.508 % | 3 | 2621 | 6681 | 0 | 241 | 242 | – |
| 345 | porto | 5 | těžká | 4×5 | 16 | 10 | 7/6 | dodávky 2, dvojice 2, plachty 4, příliv 2 (perioda 3) | 6439560 | 0.220 % | 5 | 9207 | 34441 | 2 | 45109 | 45110 | 1 |
| 346 | porto | 6 | oddech | 3×5 | 14 | 9 | 5/6 | dodávky 1, příliv 1 (perioda 2) | 627120 | 25.791 % | 1 | 996 | 2231 | 1 | 4670 | 4671 | – |
| 347 | porto | 7 | oddech | 3×5 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 12258948 | 35.345 % | 1 | 3521 | 12469 | 0 | 328 | 329 | – |
| 348 | porto | 8 | běžná | 4×4 | 14 | 9 | 7/5 | dodávky 2, plachty 2, příliv 1 (perioda 3) | 278090 | 13.273 % | 3 | 1045 | 2155 | 0 | 1626 | 1627 | – |
| 349 | porto | 9 | běžná | 4×4 | 14 | 9 | 7/5 | dodávky 1, dvojice 1, plachty 4 | 26145 | 19.637 % | 2 | 105 | 443 | 4 | 350 | 351 | – |
| 350 | porto | 10 | těžká | 5×4 | 16 | 10 | 7/5 | dodávky 3, dvojice 2, plachty 4, příliv 3 (perioda 3) | 788240 | 0.123 % | 4 | 3546 | 9799 | 4 | 14428 | 14429 | 1 |
| 351 | porto | 11 | oddech | 3×6 | 14 | 9 | 6/5 | dodávky 1, příliv 1 (perioda 2) | 801192 | 38.027 % | 1 | 475 | 1447 | 2 | 27700 | 27701 | 1 |
| 352 | porto | 12 | oddech | 6×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 1986246 | 45.749 % | 1 | 776 | 2752 | 1 | 7349 | 7350 | – |
| 353 | porto | 13 | běžná | 4×4 | 14 | 9 | 5/7 | dodávky 2, dvojice 1, plachty 2 | 28770 | 3.549 % | 2 | 703 | 1913 | 4 | 506 | 507 | – |
| 354 | porto | 14 | běžná | 6×3 | 14 | 9 | 5/5 | dodávky 2, dvojice 1, plachty 4 | 17328 | 2.058 % | 7 | 491 | 1085 | 3 | 684 | 685 | – |
| 355 | porto | 15 | těžká | 5×4 | 16 | 10 | 7/5 | dodávky 3, dvojice 1, plachty 5, příliv 2 (perioda 2) | 2988992 | 0.343 % | 6 | 2044 | 5509 | 3 | 10919 | 10920 | 1 |
| 356 | porto | 16 | oddech | 6×3 | 14 | 9 | 7/5 | dodávky 1, plachty 2 | 8487 | 33.397 % | 2 | 77 | 255 | 4 | 2734 | 2735 | – |
| 357 | porto | 17 | běžná | 6×3 | 14 | 9 | 7/3 | dodávky 2, dvojice 1, příliv 1 (perioda 2) | 14184 | 2.604 % | 3 | 624 | 1501 | 3 | 910 | 911 | – |
| 358 | porto | 18 | běžná | 6×3 | 14 | 9 | 7/5 | dodávky 2, dvojice 1, plachty 3 | 35956 | 5.626 % | 2 | 393 | 1181 | 4 | 2 | 3 | – |
| 359 | porto | 19 | běžná | 4×4 | 14 | 9 | 6/6 | dodávky 1, dvojice 1, plachty 4 | 608032 | 7.486 % | 2 | 997 | 3214 | 1 | 1773 | 1774 | – |
| 360 | porto | 20 | finále | 6×3 | 16 | 10 | 7/5 | dodávky 2, dvojice 1, plachty 4, příliv 2 (perioda 2) | 517644 | 0.002 % | 6 | 9803 | 48990 | 4 | 756 | 757 | – |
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
| 381 | gibraltar | 1 | oddech | 6×3 | 14 | 9 | 3/6 | dodávky 1, dvojice 1 | 10836 | 31.979 % | 1 | 114 | 390 | 3 | 4686 | 4687 | – |
| 382 | gibraltar | 2 | oddech | 4×4 | 14 | 9 | 4/5 | dodávky 1, závory 1 | 128106 | 30.131 % | 1 | 75 | 374 | 4 | 903 | 904 | – |
| 383 | gibraltar | 3 | běžná | 5×4 | 14 | 10 | 6/5 | dodávky 1, závory 2, dvojice 1 | 102214 | 2.537 % | 3 | 953 | 2831 | 4 | 2723 | 2724 | – |
| 384 | gibraltar | 4 | běžná | 6×3 | 14 | 10 | 7/6 | dodávky 1, závory 1, led 1 | 4358202 | 5.618 % | 2 | 3752 | 10536 | 1 | 20 | 21 | – |
| 385 | gibraltar | 5 | těžká | 5×4 | 16 | 10 | 7/7 | dodávky 3, dvojice 2, led 2 | 200452777 | 3.503 % | 4 | 13256 | 37380 | 0 | 1786 | 151787 | 1, 3, 3, 4 |
| 386 | gibraltar | 6 | oddech | 5×3 | 14 | 9 | 5/7 | dodávky 1, led 1 | 3957508 | 28.617 % | 1 | 2165 | 7151 | 1 | 10894 | 10895 | 1 |
| 387 | gibraltar | 7 | oddech | 6×3 | 14 | 9 | 5/7 | dodávky 1, led 1 | 845274 | 25.252 % | 1 | 2331 | 7741 | 3 | 926 | 927 | – |
| 388 | gibraltar | 8 | běžná | 4×4 | 14 | 10 | 7/6 | dodávky 2, dvojice 1, led 1 | 10931 | 3.570 % | 3 | 281 | 834 | 2 | 301 | 302 | – |
| 389 | gibraltar | 9 | běžná | 3×6 | 14 | 10 | 6/5 | dodávky 2, závory 2, dvojice 1 | 228864 | 2.036 % | 3 | 562 | 1574 | 2 | 1676 | 1677 | – |
| 390 | gibraltar | 10 | těžká | 4×5 | 16 | 10 | 7/6 | dodávky 2, závory 2, dvojice 1, led 2 | 2077168 | 1.306 % | 4 | 908 | 2376 | 1 | 4256 | 4257 | – |
| 391 | gibraltar | 11 | oddech | 3×5 | 14 | 9 | 4/7 | dodávky 1, led 1 | 57756 | 35.911 % | 1 | 188 | 407 | 2 | 8016 | 8017 | – |
| 392 | gibraltar | 12 | oddech | 6×3 | 14 | 9 | 6/7 | dodávky 1, dvojice 1 | 399540 | 29.283 % | 1 | 914 | 2764 | 2 | 16599 | 16600 | 1 |
| 393 | gibraltar | 13 | běžná | 6×3 | 14 | 10 | 6/7 | dodávky 1, závory 2, dvojice 1 | 140832 | 3.868 % | 3 | 1640 | 2858 | 2 | 2665 | 2666 | – |
| 394 | gibraltar | 14 | běžná | 4×5 | 14 | 10 | 7/6 | dodávky 2, závory 2, led 2 | 28043 | 2.542 % | 3 | 434 | 933 | 2 | 4631 | 4632 | – |
| 395 | gibraltar | 15 | těžká | 5×4 | 16 | 10 | 6/7 | dodávky 2, závory 2, dvojice 1, led 3 | 199650 | 0.830 % | 4 | 452 | 1170 | 3 | 8259 | 8260 | – |
| 396 | gibraltar | 16 | oddech | 4×4 | 14 | 9 | 7/6 | dodávky 1, závory 1 | 356994 | 28.240 % | 1 | 997 | 3076 | 1 | 29130 | 29131 | 1 |
| 397 | gibraltar | 17 | běžná | 3×6 | 14 | 10 | 6/7 | dodávky 1, dvojice 1, led 2 | 8960 | 3.736 % | 2 | 201 | 473 | 3 | 992 | 993 | – |
| 398 | gibraltar | 18 | běžná | 3×6 | 14 | 10 | 7/7 | dodávky 2, dvojice 1, led 1 | 3024 | 23.356 % | 2 | 10 | 144 | 4 | 1535 | 1536 | – |
| 399 | gibraltar | 19 | běžná | 4×5 | 14 | 10 | 5/7 | dodávky 2, závory 2, dvojice 1 | 7540 | 6.250 % | 2 | 128 | 289 | 3 | 246 | 247 | – |
| 400 | gibraltar | 20 | finále | 5×4 | 16 | 10 | 6/4 | dodávky 2, závory 2, dvojice 1, led 2 | 2182 | 0.001 % | 10 | 340 | 751 | 4 | 255 | 256 | – |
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
| 421 | marseille | 1 | oddech | 3×6 | 14 | 9 | 6/7 | dodávky 1, směrovky 1 | 37074 | 38.892 % | 1 | 203 | 586 | 1 | 4237 | 4238 | – |
| 422 | marseille | 2 | oddech | 3×6 | 14 | 9 | 6/7 | dodávky 1, dvojice 1 | 181300 | 39.374 % | 1 | 459 | 1268 | 1 | 5300 | 5301 | – |
| 423 | marseille | 3 | běžná | 4×4 | 14 | 10 | 6/6 | dodávky 2, dvojice 1, příliv 1 (perioda 2) | 36138 | 3.026 % | 2 | 261 | 647 | 4 | 3107 | 3108 | – |
| 424 | marseille | 4 | běžná | 3×5 | 14 | 10 | 5/7 | dodávky 1, směrovky 2, dvojice 1 | 3043 | 9.630 % | 2 | 346 | 825 | 4 | 5265 | 5266 | – |
| 425 | marseille | 5 | těžká | 5×4 | 16 | 10 | 7/5 | dodávky 3, směrovky 3, dvojice 1 | 15497703 | 0.212 % | 5 | 4714 | 10197 | 1 | 4339 | 154340 | 1, 3, 3, 4 |
| 426 | marseille | 6 | oddech | 3×6 | 14 | 9 | 7/6 | dodávky 1, směrovky 1 | 289200 | 45.841 % | 1 | 464 | 1334 | 3 | 29571 | 29572 | 1 |
| 427 | marseille | 7 | oddech | 4×4 | 14 | 9 | 7/6 | dodávky 1, směrovky 1 | 1681032 | 27.140 % | 1 | 1188 | 3748 | 1 | 21327 | 21328 | 1 |
| 428 | marseille | 8 | běžná | 4×4 | 14 | 10 | 7/7 | dodávky 2, směrovky 1, dvojice 1 | 635359 | 3.277 % | 3 | 2847 | 5072 | 1 | 6869 | 6870 | – |
| 429 | marseille | 9 | běžná | 6×3 | 14 | 10 | 7/7 | dodávky 2, směrovky 1, dvojice 1 | 4494 | 5.488 % | 3 | 73 | 206 | 3 | 4963 | 4964 | – |
| 430 | marseille | 10 | těžká | 5×4 | 16 | 10 | 7/7 | dodávky 3, směrovky 3, příliv 2 (perioda 3) | 63832 | 0.105 % | 8 | 2003 | 3859 | 3 | 3538 | 153539 | 1, 3, 3, 4 |
| 431 | marseille | 11 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, příliv 1 (perioda 2) | 4966332 | 28.108 % | 1 | 2150 | 8199 | 2 | 4992 | 4993 | – |
| 432 | marseille | 12 | oddech | 3×6 | 14 | 9 | 5/7 | dodávky 1, směrovky 1 | 45285 | 27.586 % | 1 | 274 | 594 | 2 | 4356 | 4357 | – |
| 433 | marseille | 13 | běžná | 6×3 | 14 | 10 | 6/4 | dodávky 2, směrovky 2, příliv 1 (perioda 2) | 748382 | 2.002 % | 4 | 1926 | 4940 | 2 | 1115 | 1116 | – |
| 434 | marseille | 14 | běžná | 6×3 | 14 | 10 | 7/5 | dodávky 1, směrovky 1, dvojice 1 | 211715 | 3.300 % | 3 | 612 | 1440 | 3 | 1331 | 1332 | – |
| 435 | marseille | 15 | těžká | 3×6 | 16 | 10 | 7/3 | dodávky 2, směrovky 3, dvojice 2 | 1808 | 0.281 % | 7 | 108 | 178 | 4 | 3632 | 153633 | 1, 3, 3, 4 |
| 436 | marseille | 16 | oddech | 6×3 | 14 | 9 | 7/4 | dodávky 1, směrovky 1 | 2157770 | 29.493 % | 1 | 2123 | 6342 | 1 | 10440 | 10441 | 1 |
| 437 | marseille | 17 | běžná | 3×6 | 14 | 10 | 7/4 | dodávky 1, dvojice 1, příliv 1 (perioda 3) | 1891461 | 6.849 % | 2 | 1379 | 3208 | 2 | 209 | 210 | – |
| 438 | marseille | 18 | běžná | 3×6 | 14 | 10 | 6/7 | dodávky 1, dvojice 1, příliv 1 (perioda 2) | 43848 | 4.188 % | 7 | 603 | 1387 | 1 | 6416 | 6417 | – |
| 439 | marseille | 19 | běžná | 3×6 | 14 | 10 | 7/5 | dodávky 1, směrovky 1, příliv 1 (perioda 3) | 14352 | 2.818 % | 3 | 974 | 2400 | 3 | 675 | 676 | – |
| 440 | marseille | 20 | finále | 4×5 | 16 | 10 | 6/7 | dodávky 3, směrovky 2, dvojice 1, příliv 2 (perioda 2) | 1373874 | 0.147 % | 5 | 16424 | 39226 | 3 | 18838 | 18839 | 1 |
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
| 461 | valletta | 1 | oddech | 3×5 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 800964 | 26.605 % | 1 | 771 | 2504 | 1 | 82 | 83 | – |
| 462 | valletta | 2 | oddech | 6×3 | 14 | 9 | 6/7 | dodávky 1, plachty 2 | 283892 | 40.272 % | 1 | 410 | 1218 | 1 | 2957 | 2958 | – |
| 463 | valletta | 3 | běžná | 5×4 | 14 | 10 | 5/6 | dodávky 2, závory 2, směrovky 1 | 151381 | 2.531 % | 2 | 2415 | 6747 | 3 | 3945 | 3946 | – |
| 464 | valletta | 4 | běžná | 4×4 | 14 | 10 | 7/7 | dodávky 2, dvojice 1, plachty 3 | 199435 | 3.047 % | 3 | 943 | 2179 | 1 | 2109 | 2110 | – |
| 465 | valletta | 5 | těžká | 4×6 | 16 | 10 | 5/7 | dodávky 3, závory 2, směrovky 2, dvojice 2 | 274222 | 0.177 % | 5 | 1627 | 4907 | 3 | 33973 | 33974 | 1 |
| 466 | valletta | 6 | oddech | 6×3 | 14 | 9 | 6/5 | dodávky 1, směrovky 1 | 2756230 | 52.152 % | 1 | 978 | 3117 | 0 | 3699 | 3700 | – |
| 467 | valletta | 7 | oddech | 3×5 | 14 | 9 | 5/7 | dodávky 1, plachty 2 | 217404 | 33.096 % | 1 | 725 | 2198 | 3 | 15336 | 15337 | 1 |
| 468 | valletta | 8 | běžná | 5×3 | 14 | 10 | 7/6 | dodávky 1, směrovky 2, plachty 4 | 64490 | 4.023 % | 5 | 670 | 1859 | 3 | 2548 | 2549 | – |
| 469 | valletta | 9 | běžná | 5×3 | 14 | 10 | 5/7 | dodávky 1, plachty 4, led 1 | 2100 | 5.856 % | 2 | 116 | 264 | 3 | 213 | 214 | – |
| 470 | valletta | 10 | těžká | 4×5 | 16 | 10 | 6/7 | dodávky 3, směrovky 3, plachty 4, led 2 | 260280 | 0.134 % | 8 | 664 | 1625 | 3 | 4550 | 4551 | – |
| 471 | valletta | 11 | oddech | 4×4 | 14 | 9 | 4/7 | dodávky 1, směrovky 1 | 1085 | 37.004 % | 1 | 26 | 157 | 2 | 24271 | 24272 | 1 |
| 472 | valletta | 12 | oddech | 5×3 | 14 | 9 | 5/6 | dodávky 1, dvojice 1 | 2638143 | 27.122 % | 1 | 1405 | 5213 | 0 | 5119 | 5120 | – |
| 473 | valletta | 13 | běžná | 3×6 | 14 | 10 | 6/7 | dodávky 2, směrovky 1, plachty 4 | 1168 | 7.696 % | 2 | 257 | 521 | 4 | 3415 | 3416 | – |
| 474 | valletta | 14 | běžná | 3×6 | 14 | 10 | 7/7 | dodávky 2, směrovky 1, plachty 3 | 105144 | 2.459 % | 2 | 483 | 1373 | 2 | 1224 | 1225 | – |
| 475 | valletta | 15 | těžká | 3×6 | 16 | 10 | 7/7 | dodávky 2, směrovky 3, dvojice 2, plachty 6 | 656235 | 0.206 % | 11 | 2085 | 5081 | 2 | 5281 | 5282 | – |
| 476 | valletta | 16 | oddech | 6×3 | 14 | 9 | 7/6 | dodávky 1, závory 1 | 2476 | 30.040 % | 1 | 198 | 504 | 3 | 2992 | 2993 | – |
| 477 | valletta | 17 | běžná | 5×3 | 14 | 10 | 7/7 | dodávky 1, dvojice 1, plachty 2 | 628320 | 3.035 % | 4 | 4093 | 11563 | 3 | 1726 | 1727 | – |
| 478 | valletta | 18 | běžná | 5×4 | 14 | 10 | 7/7 | dodávky 1, závory 2, příliv 1 (perioda 2) | 4015 | 2.619 % | 5 | 457 | 979 | 2 | 127 | 128 | – |
| 479 | valletta | 19 | běžná | 4×4 | 14 | 10 | 6/6 | dodávky 1, směrovky 2, dvojice 1 | 56924 | 7.061 % | 3 | 1134 | 2584 | 4 | 2929 | 2930 | – |
| 480 | valletta | 20 | finále | 4×5 | 16 | 10 | 5/7 | dodávky 2, závory 2, směrovky 2, plachty 5 | 25306 | 0.011 % | 11 | 1180 | 2884 | 3 | 285 | 286 | – |
