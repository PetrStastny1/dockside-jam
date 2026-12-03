# Zadání pro herního designéra – Přístav

Navrhni hru „Přístav“. Jen navrhni – nestav, zadání předám řediteli sám.

## Název a jazyky
- Pracovní název: Přístav. Navrhni anglický název (primární pro CrazyGames/Poki) a ověř, že není obsazený na portálech ani na Google Play/App Storu.
- Jazyky: angličtina (výchozí) + čeština.

## Koncept
- Logická hra v žánru „car jam / bus jam“ (inspirace: Bus Fever, Bus Jam, Car Out). Na parkovišti v přístavu stojí barevná auta, každé má směr, kterým může vyjet. Hráč ťuká na auta, ta vyjedou na jedno z omezeného počtu čekacích míst a odtud najedou na trajekt stejné barvy. Plný trajekt odpluje a připluje další.
- Prohra: zaplní se všechna čekací místa a žádné auto nemůže na trajekt. Hra musí mít skutečné riziko – žádné hlavolamy, které nejde prohrát.
- Vizuální předloha: docs/game/reference/pristav-uroven.png (středomořský přístav, dva trajekty s rampami, 5 čekacích míst „P“, mřížka aut se šipkami, tlačítka Zpět a Zamíchat, mince vpravo nahoře).

## Kapitoly = přístavy
- Hra je rozdělená na kapitoly. Každá kapitola je jeden přístav s vlastní kulisou a zhruba 20 úrovněmi (např. chorvatské městečko, Benátky, norský fjord, Santorini, Hamburg s kontejnery – výběr a pořadí navrhni).
- Po dohrání kapitoly trajekt odpluje do dalšího přístavu; na mapě je vidět trasa, kterou hráč urazil.
- Každý přístav přidá jednu novou mechaniku, aby hra postupně těžkla a nebyla jednotvárná. Nápady: příliv/odliv mění kapacitu trajektu, kamiony zabírají dvě místa, úzké uličky, zamrzlá auta, která se musí nejdřív uvolnit, auta pod plachtou se skrytou barvou. Navrhni vlastní a seřaď je.

## Meta a odměny
- Mince za dohrané úrovně (víc za méně tahů / rychlost, navrhni).
- Vylepšování přístavu za mince: maják, kavárna, delší molo, lodě… přístav se mění před očima (jako v Bus Fever).
- Boostery: +1 čekací místo (za video), Zamíchat, Zpět o tah. Navrhni ceny v mincích a počáteční množství.
- Denní odměna nebo denní úkol, navrhni rozumně.
- Reklamy jen dobrovolné za odměnu (video za booster nebo za pokračování po prohře). Žádné vnucené reklamy mezi úrovněmi.

## Obtížnost
- Úrovně musí být řešitelné (solver ověří), ale ne triviální. Zkušenost z Parcel Pull: hráčům vadilo, že prvních 15 úrovní bylo „pro tříleté dítě“. Náběh má být krátký (2–3 zaučovací úrovně), pak skutečná výzva s možností prohry.
- Navrhni křivku obtížnosti, těžké úrovně (např. každá 5.) a jak solver měří obtížnost.

## Vizuál a technika
- Styl podle předlohy: teplé středomořské barvy, prokreslený přístav, výrazná auta. Kulisa přístavu je jeden obrázek na kapitolu (lze generovat AI). Auta, trajekty, čekací místa a šipky jsou samostatné herní prvky v kódu, aby se daly hýbat a animovat.
- Stack podle skillu game-design (TypeScript + Vite, logika oddělená od vykreslení, adaptéry CrazyGames/Poki, solver, Playwright testy).
- V první verzi zástupné kulisy, skutečné obrázky dodáme později.

## Povinné
- Plná úvodní obrazovka podle skillu (logo, animovaná scéna přístavu, hlavní tlačítko, postup hráče) a každé okno má křížek a cestu zpět na úvod.
- Začni průzkumem konkurence (Bus Fever, Bus Jam, Car Out, Parking Jam a podobné hry na CrazyGames/Poki) a napiš, čím se odlišíme.
- Výstup: RESEARCH.md, CONCEPTS.md, PROTOTYPE.md (papírový prototyp + solver) a BRIEF.md podle šablony, s kontrolou game_critic.
