# Schválený vizuální vzor – herní obrazovka

Klíčovou obrazovku (herní obrazovka, úroveň 2 a ukázka všech mechanik s 10 barvami) schválil arbitr 4. 12. 2026 s úpravami, které jsou zapracované (snímky v `approved/`, 320×568, 375×812, 844×390, 1440×900). Styl je přístavní podle `docs/game/BRIEF.md` §9, ne výchozí Apple styl.

Závazné pro další obrazovky:

- **Barvy, písmo, mezery, časy pohybu** jen z `src/styles/tokens.css` (včetně herních tokenů: asfalt, sloty, paluba, mola, kulisa).
- **Panely** krémové (`#FFF4DD`) s tmavým textem, zaoblení 12 px, čitelný reliéfní okraj; žádné skleněné efekty ani stíny na obsahu.
- **Tlačítka** tmavě modrá (`#0A4254`) s bílým textem, odznak počtu vpravo nahoře, ztlumený na neaktivním tlačítku; jedno hlavní tlačítko na obrazovce; cíle aspoň 44 × 44 px, popisky na jeden řádek i na 320 px.
- **Štítky a tipy** nikdy nepřekrývají loď, palubu, frontu ani jiné informační prvky; mají vlastní rezervované místo, aby se rozložení při zobrazení nehýbalo.
- **Rozložení**: na šířku jeden vycentrovaný blok (horní lišta, levý sloupec s moly a frontou, mřížka vpravo); kulisa zarovnaná jediným pravidlem §9 vůči bloku. Na výšku smí střední část svisle posunout, když výška nestačí.
- **Symboly barev** se nekreslí (zrušeno v1.4, BRIEF „Symboly barev zrušené“); barvy aut musí být rozlišitelné samy.
