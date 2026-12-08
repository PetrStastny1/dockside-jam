# Dockside Jam

## Zadání od Petra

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

### Revize s předností

Následující revize má přednost před původním zadáním citovaným výše. Závazná pravidla návrhu jsou v očíslovaných sekcích. [Zdroj revize](ZMENY-PO-REVIZI.md)

> # Změny po revizi zadání (Petr, 26. 11. 2026)
>
> Mají přednost před `BRIEF.md`. Zapracuj je konzistentně a pak znovu game_critic.
>
> ## 1. Název
> - Anglický název: **Harbor Shuffle**, český: Přístav. Slug `harbor-shuffle`. Ověř obsazenost (CrazyGames, Poki, Google Play, App Store, itch.io).
> - Do RESEARCH.md doplň konkurenta **Harbor Escape** (prohlížečová hra: lodě podle barev nastupují na nákladní loď, ostatní čekají na molech, plná mola = zácpa, hvězdy na přestavbu přístavního městečka; moddb/indiedb/itch.io) a uprav odlišení.
>
> ## 2. Více barev
> - 4 barvy jsou málo – Bus Fever a podobné hry jich mají hodně a pestrost je půlka zábavy. V Rovinji začni s 5 barvami a v dalších přístavech přidávej až na **9–10 barev** v Hamburku. Těžké úrovně mohou mít víc barev než běžné.
> - Barvy musí být od sebe dobře rozlišitelné i na malém mobilu (např. červená, modrá, žlutá, zelená, oranžová, fialová, růžová, tyrkysová, bílá, černá/tmavě šedá) a každá má vlastní symbol na autě i trajektu kvůli barvoslepým.
> - Uprav schéma `color`, generátor, solver a pásma obtížnosti (víc barev = víc trajektů v rozpisu, zkontroluj, že 5 čekacích míst pořád dává smysl, případně navrhni úpravu).
>
> ## 3. Bohatší meta – sbírání a vylepšování
> - Místo 3 vylepšení dej **6 vylepšení na přístav** (stupňovaná cena), aby se přístav viditelně proměňoval po celé kapitole.
> - Přidej **sbírku**: lodní deník s razítkem za každý dohraný přístav a sběratelské trajekty (skiny lodí v barvách/stylu přístavu), které se odemykají za hvězdy nebo mince a dají se zvolit pro hraní. Čistě kosmetické.
> - Denní úkol udělej zajímavější: 3 drobné úkoly denně (např. vyhraj 3 úrovně, vyhraj bez boosteru, získej 3 hvězdy) s odměnou v mincích; odměna musí být znatelná vzhledem k cenám vylepšení.
> - Přepočítej ekonomiku mincí, aby hráč mohl průběžně kupovat vylepšení zhruba každé 2–4 úrovně.

### Revize 2 s předností

> # Změny po revizi – 2. kolo (Petr, 26. 11. 2026)
>
> - Anglický název hry: **Dockside Jam** (místo Harbor Shuffle, který už existuje v App Storu). Slug `dockside-jam`. Český název zůstává Přístav. Webové vyhledávání 26. 11. 2026 nenašlo hru se stejným názvem; před vydáním ověř katalogy (CrazyGames, Poki, Google Play, App Store, itch.io).
> - Zapracuj do BRIEF.md, RESEARCH.md a docs/decisions/LOG.md.

### Rozšíření s předností (Petr, 3. 12. 2026)

Má přednost před vším výše, včetně zákazu průběžných reklam v původním zadání.

> Název: zapracuj ZMENY-PO-REVIZI-2.md, tedy Dockside Jam, slug dockside-jam, český název Přístav.
> Úrovně: na start 300 (15 přístavů po 20), generované a ověřené řešičem. Obtížnost vlnovitá, po těžké úrovni pár oddechových. Hra musí umět přidat další přístavy jen novými daty a kulisou, bez zásahu do kódu.
> Odměny po vzoru Bus Fever:
> série výher s bonusem do další úrovně, prohra ji smaže;
> truhly za hvězdy a za každých 10 úrovní;
> 7denní přihlašovací odměna;
> 3 denní úkoly a týdenní výzva;
> sbírky: trajekty, razítka v lodním deníku a odemykání nových typů vozidel (autobus, kamion, karavan), které pak jezdí ve hře;
> 6 vylepšení na přístav.
>
> Přepočítej ekonomiku mincí, aby hráč pořád na něco šetřil a pravidelně něco dostával.
>
> Monetizace: reklamy mezi úrovněmi (přes SDK portálu, frekvenci řídí portál, nikdy během hraní) a dobrovolné reklamy za odměnu (zdvojení truhly, pokračování po prohře, booster). Ekonomiku navrhni tak, aby šly později bez přestavby přidat placené položky (startovací balíček, vypnutí reklam, balíčky mincí). V první verzi budou skryté.
>
> Upravený návrh mi pošli jednou ke schválení, stručně, co se změnilo.
>
> Po schválení postav hru přímo ve složce ~/Documents/Projekty/hry/dockside-jam (dokumenty už tam jsou) s repozitářem na GitHubu, CI a nasazením na GitHub Pages jako u Postcard Trail. Hudba je hotová v ~/Documents/Projekty/hry/dockside-jam-hudba/ i s požadavky na zapojení v README. Kulisy přístavů zatím zástupné, obrázky dodám později. Během stavby se mě neptej. Hotovo je, až se dá celá hra zahrát a CI je zelené. Pak PR mergni do main (výslovně povoluju) a pošli mi odkaz na github.io.
>
> Obrázky: do docs/art/PROMPTY.md připrav prompty pro ChatGPT na kulisy všech 15 přístavů, úvodní obrazovku a mapu trasy. Ve stylu docs/game/reference/pristav-uroven.png, se stejnou strukturou jako prompty u Postcard Trail. Uveď u každého přesný formát a rozměr, a kde v kulise musí zůstat volné místo pro parkoviště, rampy a trajekty, aby je hra mohla vykreslit přes obrázek.

### Rozšíření na 24 přístavů s předností (Petr, 4. 12. 2026)

Má přednost před vším výše i níže. Kde zbytek zadání uvádí 15 přístavů, 300 úrovní, 900 hvězd, 15 stránek deníku nebo vzhledů, „16. testovací přístav“ či úroveň 300 jako poslední, platí 24 přístavů, 480 úrovní, 1 440 hvězd, 24 stránek a vzhledů, 25. testovací přístav a úroveň 480. Závazná tabulka přístavů je v §5.

> Hra má 24 přístavů místo 15, v pořadí podle docs/art/PROMPTY.md: Rovinj, Split, Kotor, Benátky, Athinios, Istanbul, Geiranger, Hamburk, Kodaň, Stockholm, Helsinky, Tallinn, Gdaňsk, Amsterdam, Dover, Dublin, Honfleur, Porto, Lisabon, Gibraltar, Barcelona, Marseille, Neapol, Valletta. Úrovně, obtížnost, mechaniky, odměny, lodní deník i vylepšení přístavů rozlož na 24 přístavů. Úrovní může být víc než 300, ať má každý přístav 20. Příliv nech v Amsterdamu a jednosměrky v Barceloně, nové přístavy doplň do kombinací. Uprav BRIEF a zapiš to do LOG.
> Obrázky jsou hotové, žádné zástupné kulisy. Všech 52 je v ~/Documents/Projekty/hry/dockside-jam-obrazky/hotove/: <KÓD>-P.png a <KÓD>-L.png pro každý přístav, INTRO-P/L a MAP-P/L. Hrana nábřeží je srovnaná na 614–620 px na výšku a 532 px na šířku. Úvod má hranu na 952 px na výšku a 563 px na šířku. Převeď je na WebP podle PROMPTY.md a souřadnice přístavů na mapách odečti z obrázků.

- **Kulisy.** Všech 24 přístavů, úvod i mapa mají hotové obrázky převedené na WebP (nejvýš 350 kB) v `src/content/ports/<id>/bg-portrait.webp`, `bg-landscape.webp` a `src/content/ui/`. Zástupná kresba z `placeholderBg` zůstává jen jako záloha pro budoucí přístav bez obrázku. Úvod zarovnává scénu na hranu nábřeží v y 952/1536 px (na výšku) a 563/1024 px (na šířku). `mapPos` se odečte z obrázků mapy. Obrázky vylepšení zůstávají kreslené tvary (§16).
- **Pořadí mechanik.** Nové mechaniky se zavádějí ve stejných pořadových číslech přístavů 2–5 jako dřív (dodávka, závory, směrovky, dvojice), takže pevné výuky 21, 41, 61, 81 zůstávají platné. Plachta zůstává v Kodani, led v Tallinnu, příliv v Amsterdamu, jednosměrky v Barceloně. Výuka jednosměrky (401) je pevná ručně navržená úroveň ověřená řešičem; generátor umisťuje jednosměrky cíleně na cesty aut se směrovkou (rozhodnutí arbitra, LOG 4. 12. 2026).

### Revize grafiky a chování hry s předností (Petr, 4. 12. 2026)

Má přednost před vším výše i níže (včetně §9 a §10). Závazná předloha herní obrazovky: [reference/pristav-uroven.png](reference/pristav-uroven.png).

> Název: logo a titulek všude „Dockside Jam“, i v češtině. Název „Přístav“ nikde nepoužívej, ani v titulku záložky prohlížeče.
> Sprity: auta (osobní, karavan, dodávka, autobus, kamion), trajekty, rampy a čekací místa budou kreslené obrázky ve stylu předlohy, ne jednoduché tvary. Dodám je jako PNG s průhledným pozadím do ~/Documents/Projekty/hry/dockside-jam-obrazky/sprity/. Každý arch má 10 barev v mřížce 5 × 2 v pořadí R, B, Y, G, O, V, P, T, W, K podle §9, vozidla směřují přední částí nahoru. Rozřež je podle průhlednosti, převeď na WebP a vozidlo otáčej podle směru. Šipku, symbol barvy, ×2, plachtu, led a další značky kresli přes sprite. Do dodání nech současné tvary jako zástupné.
> Velikost: mřížka parkoviště musí vyplnit celou zónu parkoviště v kulise, čekací řada celou šířku nábřeží a trajekty zónu moře, jako v předloze. Herní prvky se mají škálovat spolu s kulisou, ne mít pevnou velikost v pixelech.
> Ořez kulisy: na širokém monitoru (16:9, např. 2560 × 1440) se kulisa 3:2 ořízne nahoře i dole a památky zmizí. Kulisa musí být vždy vidět celá na výšku, horní pás s památkami se nikdy neořezává. Když je okno širší než obrázek, vyplň okraje vlevo a vpravo rozmazaným nebo zrcadleným pokračováním kulisy, ne ořezem.
> Popisky: odstraň textové štítky „1 · Levé“, „2 · Pravé“ a karty „Příští / Žádná další loď“ na moři. Další loď ukazuj malou ikonou trajektu v její barvě za aktuálním trajektem, jako v žánru. Když další loď není, nic nezobrazuj. Úroveň a mince patří do horní lišty jako v předloze.
> Okna po konci úrovně: nikdy se neotevřou dvě přes sebe. Teď se „Dobré vědět“ otevře přes „Úroveň dokončena“. Nejdřív se ukáže jen okno výsledku. Další okna (truhla, odemčení, představení funkce) přijdou až po jeho zavření, jedno po druhém. Pod otevřeným oknem je hrací plocha jen tlumená, bez prvků, které by přes okno přečnívaly.
> Počítadlo mincí: mince se připíšou správně, ale lišta je ukáže až po zavření okna výsledku. Počítadlo se má aktualizovat hned při zobrazení výsledku, s animací přičtení.

- **Název.** Hra se jmenuje Dockside Jam v obou jazycích (logo, načítání, `<title>`, texty). Obrazovka vylepšení se v češtině jmenuje „Můj přístav“, aby se nepletla s dřívějším názvem hry (rozhodnutí manažera, k potvrzení). Obecné slovo přístav v textech (např. „další přístav“) zůstává.
- **Sprity.** Archy z `dockside-jam-obrazky/sprity/` (název souboru = druh: `CAR`, `VAN`, `CARAVAN`, `BUS`, `TRUCK`, `FERRY`, `RAMP`, `SLOT`) rozřeže skript v `tools/art/` podle průhlednosti na 10 barev a uloží jako WebP do projektu. Hra si sprity načte podle názvů souborů; chybějící druh nebo barvu kreslí dosavadním tvarem. Dodání dalšího archu = spuštění skriptu, beze změny kódu. Vozidla se otáčejí podle směru výjezdu, značky (šipka, symbol barvy, ×2, plachta, led, směrovka, dvojice) se kreslí přes sprite. Barvu prvku pořád nese i symbol (§9, rozlišení bez barev).
- **Rozložení.** Zóny herní obrazovky se odvozují z kulisy: moře nad hranou nábřeží (trajekty a rampy), nábřeží (čekací řada přes celou šířku), parkoviště pod ní (mřížka přes celou zónu), dole ovládání. Velikost prvků je poměr velikosti kulisy, ne pevné px; cíle dotyku zůstávají nejméně 44 × 44 CSS px.
- **Kulisa.** Vždy celá na výšku (nikdy ořez nahoře ani dole). Je-li okno širší než kulisa, okraje vyplní rozmazané pokračování kulisy; je-li užší, kulisa se ořízne jen po stranách.
- **Popisky a horní lišta.** Bez štítků mol a karet „Příští“; další loď jako malá ikona trajektu v její barvě za aktuálním trajektem (bez další lodi nic). Pořadí lodí dál ukazuje Rozpis a čtečky obrazovky dostanou popis z `aria-label`. Horní lišta: název hry a úroveň vlevo, mince vpravo, jako v předloze.
- **Okna po úrovni.** Vždy jen jedno okno: nejdřív výsledek, po jeho zavření ve frontě truhla, odemčení, představení funkce a ostatní. Pod oknem je hrací plocha ztlumená a nic z ní nepřečnívá přes okno. Počítadlo mincí v liště se při zobrazení výsledku hned animovaně přičte.

### Přestavba herní obrazovky podle předlohy s předností (Petr, 7. 12. 2026, verze 1.4)

Je nadřazená všem dřívějším pravidlům rozložení herní obrazovky výše i níže. Ruší pevné měřítko podle největší mřížky kampaně z verzí 1.2 a 1.3. Kompaktní nábřeží z verze 1.3 ruší tam, kde se s ní rozchází: platí pásy podle podílu výšky sloupce. Platí dál: jeden vystředěný sloupec (na šířku zrušeno doplňkem C níže), výzva k otočení na dotykových zařízeních (v1.3), stejné měřítko vozidla na parkovišti a ve frontě. Na palubě se vozidlo smí zmenšit, když se nevejde (bod 3 níže). PR se nemerguje (Petr výslovně, platí i pro ředitele).

> Dockside Jam v1.4 – přestavba herní obrazovky podle předlohy. Zapiš do BRIEF jako nadřazené všem dřívějším pravidlům rozložení a neptej se.
>
> Zrušuji pevné měřítko podle mřížky 6 × 6 z v1.2 a v1.3. Výsledek se od předlohy docs/game/reference/pristav-uroven.png vzdálil: na úrovni 5 je mřížka 4 × 3 malý ostrůvek na prázdném nábřeží a auta jsou drobné ikony.
>
> Rozložení sloupce na výšku (podíl výšky sloupce, měřeno z předlohy):
> - záhlaví (název, úroveň, mince): 0–9 %
> - trajekty s rampami: 9–40 %, každý trajekt asi 35 % šířky sloupce
> - fronta P: 41–50 %, přes celou šířku
> - parkoviště: 52–87 %, VŽDY přes celou šířku sloupce (s okrajem); velikost políčka = šířka / počet sloupců mřížky dané úrovně, při vysoké mřížce omezená výškou pásu
> - tlačítka: 88–100 %, velká kulatá jako v předloze (Zpět, Zamíchat); ostatní posilovače do jednoho menšího tlačítka nebo do pauzy
>
> Vzhled:
> 1. Auta kresli velká, pootočená sprity ze sprity/ (šikmý pohled), auto vyplní políčko s malým okrajem. Žádné symboly ani šipky přes auto.
> 2. Směr jízdy ukazují bílé chevrony (stejný tvar jako na rampách) namalované na asfaltu těsně před přední částí auta, ve směru jízdy. Nesmí auto překrývat. Barvoslepé: tvar barvy jen malý v rohu auta, nebo jen v nastavení jako volba „Symboly barev“.
> 3. Trajekty v barvě, kterou vezou (trup i rampa), paluba s namalovanými místy ve tvaru auta. Naložené auto má na palubě stejnou velikost jako v mřížce; pokud se nevejde, zmenši ho na palubě, ne v mřížce.
> 4. Boční čekající trajekty a štítky „Přednost/Poté“, „N volných míst“, „0/1“ odstraň z hlavní obrazovky. Pořadí trajektů a obsazenost ukaž jen nenápadně (třeba počet aut na palubě je vidět sám).
> 5. Fronta P jako v předloze: velká namalovaná místa s P.
> 6. Než začneš kódovat celé kolo, pošli mi náčrt rozložení: jeden snímek úrovně 5 na 390 × 844 vedle předlohy. Pokračuj až po mém OK.
>
> Ověření: snímky úrovně 1, 5 a největší mřížky na 390 × 844 a 1920 × 1080 vedle předlohy ve stejném měřítku. Visual reviewer hodnotí shodu s předlohou bod po bodu podle seznamu výše a uvede procento odchylky rozměrů pásů. PR nemerguj, pošli mi snímky.

#### Doplnění po náčrtu: jeden pohled jako předloha (Petr, 7. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost.

> Dockside Jam v1.4 – náčrt: rozložení OK, ale celá scéna musí mít jeden pohled jako předloha. Teď je kulisa, trajekty a auta šikmo ve 3D, ale parkoviště, fronta, rampy a místa na palubě jsou ploché vrstvy shora – vypadá to jako nalepené. Chci to vypadat přesně jako předloha docs/game/reference/pristav-uroven.png.
>
> 1. Pohled: celá hrací plocha ve stejném šikmém pohledu jako kulisa a sprity (shora pod úhlem ~60°). Políčko parkoviště je zkrácené do hloubky (výška ≈ 0,85–0,9 šířky, změř z předlohy), sprity aut zůstávají šikmé.
> 2. Parkoviště není panel ani tabulka: je to asfaltová plocha na nábřeží s texturou (zrno, lehké skvrny), kolem ní kamenný obrubník s viditelnou horní plochou a boční hranou (tloušťka jako v předloze). Žádné šedé rámečky, žádné tmavé okraje buněk.
> 3. Čáry: bílé namalované čáry na asfaltu (lehce opotřebované, ne ostré vektorové), oddělují stání jako v předloze. Chevrony směru jízdy stejným bílým nátěrem na asfaltu před autem.
> 4. Auta: měkký stín pod autem (posunutý podle světla v kulise), auto smí lehce přesahovat čáry stání jako v předloze.
> 5. Fronta P: namalovaná stání s P přímo na dlažbě nábřeží pod trajekty, bez šedé krabice.
> 6. Trajekty, rampy a paluba ve 3D jako v předloze:
>    - trajekt v barvě nákladu (trup);
>    - rampa jako skutečný sklopený nájezd: šikmá plocha z paluby dolů na nábřeží, s tloušťkou, bočními pruhovanými hranami, stínem pod ní a chevrony namalovanými na její ploše v perspektivě; v barvě trajektu;
>    - místa na palubě jako namalovaná stání na palubě v perspektivě paluby (obrysy čar a ikona auta jako v předloze), ne bílé obdélníky přes obrázek;
>    - naložené auto stojí na palubě se stínem, ve stejném pohledu.
> 7. Textury: pokud na asfalt, obrubník, rampu nebo palubu potřebuješ obrázek, napiš mi přesně jaký (rozměr, dlaždicový/9-slice, úhel pohledu) a já ho vygeneruju v ChatGPT ve stylu kulis. Nekresli to jen gradientem.
> 8. Barvy aut: oranžová, červená a žlutá musí být na telefonu jasně rozlišitelné.
>
> Potvrzuji: „Symboly barev“ ve výchozím stavu vypnuté, další trajekty jen v Rozpisu, šířka trajektu 40 % na telefonu, rozhodnutí arbitra o mechanikách.
>
> Než dokončíš celé kolo, pošli mi znovu náčrt úrovně 5 na 390 × 844 vedle předlohy, tentokrát s parkovištěm, frontou, rampami a trajekty už v novém zpracování. Visual reviewer při kontrole hodnotí hlavně jednotu pohledu: nic nesmí působit jako plochá vrstva nad 3D scénou.

#### Doplněk A: barva hrací plochy (Petr, 7. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost.

> Dockside Jam v1.4 – doplněk k barvě hrací plochy:
>
> Parkoviště a fronta P nesmí být studeně šedé – proti béžové dlažbě to bije do očí. Udělej je jako v předloze docs/game/reference/pristav-uroven.png:
> - asfalt v teplém, lehce do hněda zaprášeném tónu (vezmi barvu přímo z předlohy pipetou, ne neutrální šedou), sluncem vybledlý, s jemnou texturou, skvrnami a prachem;
> - na okrajích plynulý přechod do dlažby nábřeží (obrubník + písek/prach u hrany), žádná ostrá šedá hrana;
> - fronta P na stejném teplém asfaltu nebo přímo na dlažbě, jako v předloze;
> - bílé čáry lehce zašlé, teplé bílé, ne čistě #fff.
> Visual reviewer porovná barvu asfaltu s předlohou (odchylka odstínu musí být malá) a na náčrtu ji zkontroluje vedle dlažby.
> Pokud na to potřebuješ texturu, napiš mi parametry a vygeneruju ji v ChatGPT.

#### Doplněk B: tlačítka (Petr, 7. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost.

> Dockside Jam v1.4 – doplněk k tlačítkům:
>
> Tlačítka Zpět a Zamíchat udělej jako v předloze docs/game/reference/pristav-uroven.png:
> - velká kulatá, sytě modrá výplň, silný bílý/krémový okraj, vystouplá ve 3D (světlo nahoře, lesk, stín pod tlačítkem na kameni);
> - bílá ikona uprostřed (šipka zpět, zamíchání);
> - stojí na kamenném nábřeží jako součást scény (v předloze vedle nich železné kruhy v kameni), ne na pruhu ani panelu;
> - stisk: tlačítko se viditelně zamáčkne (posun dolů + menší stín);
> - počet zbývajících použití jako malá kulatá plaketa ve stejném stylu (krémová s modrým číslem), ne odznak v jiném stylu; když posilovač došel, tlačítko zešedne.
> Menší tlačítko „…“ (další posilovače a Rozpis) ve stejném stylu, jen menší.
> Pauza a mince nahoře ladí se stejnou modrou a krémovou.
> Pokud na tlačítka potřebuješ obrázky, napiš mi rozměr a já je vygeneruju v ChatGPT ve stylu předlohy.

#### Doplněk C: na šířku kulisy L (Petr, 7. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost. Ruší pravidlo „jeden sloupec všude“ z verze 1.2 (sekce „Jeden sloupec a pevné měřítko s předností“) i „Platí dál: jeden vystředěný sloupec“ v úvodu sekce verze 1.4: na výšku zůstává sloupec, na šířku (mimo telefon s výzvou k otočení) platí rozložení podle kulisy L níže.

> Dockside Jam v1.4 – doplněk: na šířku použij kulisy L.
>
> Na desktopu a na každém okně na šířku (kromě telefonu, kde je výzva k otočení) hraj na kulise bg-landscape (obrázky <KÓD>-L), ne na rozmazaném sloupci z obrázku na výšku. Tím ruším pravidlo „jeden sloupec všude“ z v1.2 – tehdy rozložení na šířku vypadalo špatně kvůli měřítku, ne kvůli kulise.
>
> Rozložení podle kulisy L (hrana nábřeží na 532/1024 px):
> - vlevo nahoře v moři trajekty s rampami, rampy ústí dolů na nábřeží;
> - vlevo pod nimi na nábřeží fronta P;
> - vpravo na velkém náměstí parkoviště, vystředěné, velikost políčka podle mřížky dané úrovně (jako v1.4 na výšku), nikdy přes celou plochu roztažené;
> - tlačítka (kulatá jako v předloze) vlevo dole na nábřeží;
> - záhlaví (název, úroveň, mince, pauza) nahoře přes moře, nesmí zakrýt trajekty.
> Měřítko: auto má na parkovišti, ve frontě i na palubě stejnou velikost a vůči trajektu stejný poměr jako v předloze docs/game/reference/pristav-uroven.png. Pokud se vše nevejde, zmenši celou scénu jedním faktorem, nikdy jen jednu část.
> Všechno ostatní z v1.4 platí stejně (jednotný šikmý pohled, teplý asfalt, chevrony, barevné trajekty, 3D rampy a paluba, tlačítka).
>
> Náčrt pošli i pro 1920 × 1080 na úrovni 5 a na největší mřížce, ať vidím obě orientace dřív, než se to celé dodělá.

#### Doplněk D: kulisa přes celou obrazovku, bez rozmazaných boků (Petr, 7. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost. Ruší pravidlo z revize 4. 12. 2026 a verze 1.2 „kulisa vždy celá na výšku, horní pás s památkami se nikdy neořezává, okraje vyplní rozmazané pokračování“ a zarovnání kulisy v §9 (posun hrany nábřeží na linii ramp). Rozmazané okraje zůstávají jen jako záloha pro okna širší než 16:9 (bod 5).

> Dockside Jam v1.4 – doplněk: kulisa přes celou obrazovku, bez rozmazaných boků.
>
> 1. Na šířku (desktop): kulisa <KÓD>-L (1536 × 1024, 3:2) jako cover – vyplní celé okno, přebytek se ořízne rovnoměrně nahoře a dole (při 16:9 asi 8 % z každé strany). Rozmazané boky ani rozmazaný pás nahoře nesmí být vidět.
> 2. Na výšku (telefon): kulisa <KÓD>-P (1024 × 1536) taky jako cover, přebytek se ořízne do stran.
> 3. Trajekty, rampy, fronta i parkoviště se počítají ze souřadnic kulisy přepočtených podle cover (hrana nábřeží 532/1024 na šířku a 614–620/1536 na výšku), ne z rozměrů okna. Rampy musí přesně dosednout na hranu nábřeží v obrázku.
> 4. Totéž pro úvod (INTRO-L/P, hrana 563/1024 a 952/1536) a mapu (MAP-L/P): přes celou obrazovku jako cover, body přístavů na mapě přepočtené podle ořezu.
> 5. Rozmazané okraje zůstanou jen jako záloha pro okna širší než 16:9 (ultrawide 21:9).
> 6. Ověření: snímky hry, úvodu a mapy na 1920 × 1080, 2560 × 1440, 1366 × 768, 2560 × 1080 a 390 × 844. Nic z hrací plochy nesmí být oříznuté a rampy sedí na hraně nábřeží.

#### Postup po doplňcích A–D (Petr, 7. 12. 2026, verze 1.4)

> Náčrt pak udělej znovu, se všemi body (3D pohled, A–D): úroveň 5 na 390 × 844 a úroveň 5 + největší mřížka na 1920 × 1080, vedle předlohy. Pak STOP a čekej na moje OK. Pokud potřebuješ textury nebo obrázky tlačítek, pošli mi s náčrtem přesné parametry pro ChatGPT. PR nemerguj.

#### Po náčrtu 2: parkoviště a fronta ve 3D (Petr, 8. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost. Bod B2 ruší v doplňku C na šířku „zmenši celou scénu jedním faktorem“ a „nikdy přes celou plochu roztažené“. Bod B1 upřesňuje měřítko auta z doplňku C: řídí se parkovištěm, na palubě se auto zmenší.

> Dockside Jam v1.4 – náčrt 2: směr OK, ale parkoviště je pořád 2D. To je hlavní problém.
>
> A) Parkoviště a fronta ve 3D jako v předloze docs/game/reference/pristav-uroven.png (změř si ji):
> 1. Perspektiva plochy: parkoviště i fronta P jsou lichoběžník, dole širší než nahoře (v předloze cca o 10 %), zadní řady užší a nižší, čáry se mírně sbíhají. Udělej to skutečnou perspektivou roviny (CSS 3D / transformace roviny nebo kreslení v canvasu), ne jen zkrácením výšky políčka. Míru sbíhání odečti z předlohy.
> 2. Auta na té rovině: sprite se nedeformuje (zůstává svislý), jen se zmenšuje podle hloubky řady a stojí na svém stání; pod ním měkký stín na asfaltu.
> 3. Obrubník: kolem parkoviště kamenný obrubník s viditelnou přední boční hranou (tloušťka jako v předloze), aby plocha měla výšku proti dlažbě.
> 4. Čáry, chevrony a P namalované na rovině, zkracují se s perspektivou spolu s plochou.
> 5. Hloubka světla: vzdálenější část asfaltu lehce světlejší, bližší sytější – jako v předloze.
> 6. Klepnutí musí trefit auto i v perspektivě (zásahová plocha podle skutečné polohy na obrazovce, min. 44 px).
> Platí na výšku i na šířku.
>
> B) K potvrzení:
> 1. Velikost auta se řídí PARKOVIŠTĚM podle předlohy (auto vyplní stání jako v předloze). Fronta má stejnou velikost aut. Na palubě se auto zmenší tak, aby se vešlo (v předloze asi o čtvrtinu) – odpovídá bodu 3 v1.4.
> 2. Na šířku: parkoviště vyplní náměstí (s okrajem), trajekty vyplní moře, každé se škáluje samo. Žádný malý ostrov uprostřed náměstí.
>
> C) Další opravy z náčrtu 2:
> - auta jsou v políčkách moc malá, mají vyplnit stání jako v předloze;
> - čáry pravidelné, každé stání ohraničené; žádný prázdný pás asfaltu nad mřížkou – plocha parkoviště odpovídá mřížce;
> - místa na palubě nesmí přesahovat přes zábradlí (5 × 5).
>
> D) Obrázky podle PROMPTY.md („Herní plocha v1.4“) dodám. Mezitím stav vše, co na nich nezávisí; až budou uložené, zapoj je.
>
> Nejdřív mi pošli rychlý náčrt jen parkoviště a fronty v perspektivě (úroveň 5, 390 × 844, vedle předlohy) a počkej na OK. PR nemerguj, nepushuj.

#### Po náčrtu 3: ještě ne (Petr, 8. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost.

> Dockside Jam v1.4 – náčrt 3: ještě ne.
>
> 1. Auta: sprite auta vyplní stání jako v předloze – cca 85 % šířky políčka (vodorovné auto) a 85 % hloubky (svislé), ne 65 %. Auto stojí uprostřed stání.
> 2. Parkoviště vyplní svůj pás: když má úroveň méně řad, zvětši políčka (omezeno šířkou), ať pod mřížkou nezůstává prázdná dlažba. Plocha parkoviště = mřížka + obrubník.
> 3. Perspektiva musí být vidět: boky parkoviště a fronty se sbíhají (dole o ~10 % širší než nahoře), zadní řady menší. Teď jsou boky svislé.
> 4. Trajekty: zapoj nové obrázky FERRY-1-PAINT až FERRY-5-PAINT (celý trup v barvě nákladu) a ASPHALT, PAINT-WEAR, CURB, RAMP, BUTTON-* z dockside-jam-obrazky/hotove/. Místa na palubě kresli v perspektivě paluby (lichoběžník, obrys čar + ikona auta jako v předloze), ne bílé obdélníky; naložené auto stojí na palubě se stínem.
> 5. Porovnání: náčrt ukazuj kromě 390 × 844 i v okně 9:16 (např. 432 × 768), kde se dá srovnat s předlohou 1:1 – včetně měření: šířka políčka, šířka auta v políčku, šířka trajektu vůči šířce obrazovky.
>
> Pošli náčrt 4 (úroveň 5, 390 × 844 a 432 × 768 vedle předlohy) a čekej na OK.

#### Červená auta přebarvená skriptem (Petr, 8. 12. 2026, verze 1.4)

Platí spolu s textem výše a v rozporu má přednost. Nahrazuje návrh přegenerovat červenou v ChatGPT.

> Dockside Jam v1.4 – červená auta nepřegenerovávej v ChatGPT. Přebarvi červené sprity všech vozidel skriptem (posun do karmínové kolem #B80C0C, světla max #E04040, bez oranžového nádechu; oranžová zůstává #F26B09). Pak přepočítej ΔE2000 všech dvojic a do náčrtu 4 přidej tabulku. Skript dej do nástrojů pro sprity (art:sprites), ať jde zopakovat. PAINT-WEAR a CURB přegeneruju podle PROMPTY.md.

#### Po náčrtu 4: ještě jedno kolo (Petr, 8. 12. 2026, verze 1.4)

Má přednost před vším výše v sekci v1.4. Ruší obrubník kolem parkoviště a fronty (Doplnění po náčrtu bod 2, Doplněk A „přechod přes obrubník“, Po náčrtu 2 bod A3) a obrázek CURB. Stání podle směru auta (bod 2) nahrazuje kreslení čtvercových políček; logická mřížka úrovně se nemění.

> Dockside Jam v1.4 – náčrt 4: zatím ne OK, ještě jedno kolo úprav. Pořád nepushovat ani nemergovat.
>
> 1. Hrací plocha (parkoviště) celkově: v předloze je to lehký, světlejší asfalt, který přirozeně navazuje na dlažbu, s jemným tenkým okrajem a mírnou průhledností / prolnutím do dlažby. Žádný vyvýšený obrubník, žádné patníky kolem, žádný tmavý těžký blok. Obrubník (CURB) z parkoviště odstraň a okraj udělej jako v předloze. Barva asfaltu teplá a světlejší, ať plocha nepůsobí jako tmavý ostrov na dlažbě.
> 2. Parkoviště: pravidelná hustá mřížka jako v předloze. Každé auto má vlastní stání odpovídající jeho směru (svislá auta úzká a dlouhá stání, vodorovná naopak), auto vyplní stání asi na 85–90 % v obou rozměrech. Žádná velká prázdná pole různých velikostí. Čáry stání tenké a bílé jako v předloze.
> 3. Srovnávej férově: udělej snímek husté úrovně se 3 sloupci a plným parkovištěm (podobné úrovni 12 v předloze), ne řídkou úroveň 5. Úroveň 5 ukaž navíc.
> 4. Paluba trajektu: místa na palubě ve 2 sloupcích jako v předloze, naložená auta velká a dobře viditelná, se stínem. Paluba v perspektivě (vzadu užší), ne obdélník.
> 5. Nakládací rampa je pořád plochá 2D. V předloze je to šikmá rampa ve 3D: vede z mola nahoru na palubu, má viditelnou tloušťku (boční hranu), stín na vodě a molu a chevrony v perspektivě (vzadu menší). Udělej ji ve stejné perspektivě jako zbytek scény. Pokud to s nynějším obrázkem RAMP nepůjde, napiš mi, jaký obrázek potřebuješ, a já ho vygeneruju.
> 6. Perspektiva celé scény výrazněji: zadní řada parkoviště zhruba o 25–30 % menší než přední, boky se sbíhají víc. Klidně zvyš úhel, dokud to nebude odpovídat předloze.
> 7. Červenou ztmav o další stupeň, ať je ΔE proti oranžové aspoň 20. Aktualizuj tabulku.
> 8. PAINT-WEAR dodám nový, zapoj ho, až přijde. CURB už nepotřebujeme. Pokud by se pro nový okraj plochy hodil jiný obrázek, napiš jaký.
> 9. Do promptu pro trajekty doplň: „at least 24 px of fully transparent space between neighbouring ferries, all ten hulls exactly the same width“.
>
> Pak pošli náčrt 5 na 390×844 a 432×768 vedle předlohy (hustá úroveň i úroveň 5) a čekej na OK.

#### Oprava k bodu 2 náčrtu 4 a nový PAINT-WEAR (Petr, 8. 12. 2026, verze 1.4)

Má přednost před bodem 2 v „Po náčrtu 4“: místo stání pro každé auto jízdní pruhy.

> Nový PAINT-WEAR je v /Users/petrstastny/Documents/Projekty/hry/dockside-jam-obrazky/hotove/PAINT-WEAR.png (1024×1024, bílá 100 % + plně průhledná ošoupaná místa 23 %, dlaždice bez švu). Zapoj ho do náčrtu 5; fullAlpha převod už není potřeba, krytí je binární.
> Oprava k bodu 2: předloha nemá mřížku stání, ale jízdní pruhy s bílými čárami a směrovými šipkami, ve kterých auta stojí natěsno. Udělej to stejně jako v předloze – čáry oddělují pruhy, ne jednotlivá auta.

#### Po náčrtu 5: NE, doslovně podle předlohy (Petr, 8. 12. 2026, verze 1.4)

Má přednost před vším výše v sekci v1.4. Ruší cíl „zadní řada o 25–30 % menší“ a „boky se sbíhají víc“ z „Po náčrtu 4“ bod 6: perspektiva je jako v předloze (zadní řada nejvýš o 10–15 % menší, boky jen mírně sbíhavé). Velikost parkoviště a aut se bere z předlohy v podílu šířky okna.

> Dockside Jam v1.4 – náčrt 5: NE. Je to krok zpátky, parkoviště vypadá úplně jinak než předloha. Pořád nepushovat ani nemergovat.
>
> Oprava zadání: perspektivu jsem přehnal. Předloha má zadní řadu jen asi o 14 % menší a parkoviště je skoro obdélník. Vrať perspektivu na úroveň předlohy (zadní řada max. 10–15 % menší, boky jen mírně sbíhavé). Žádný výrazný lichoběžník.
>
> Náčrt 6 – drž se předlohy co nejdoslovněji, měř proti ní v pixelech:
> 1. Srovnávej na Rovinj 12 (4 × 3 jako předloha), úroveň 5 už nedávej.
> 2. Parkoviště přes skoro celou šířku obrazovky jako v předloze (okraje dlažby po stranách jen pár procent), výškou až k tlačítkům dole.
> 3. Auta stejně velká jako v předloze (změř šířku auta v px proti šířce okna a dodrž), stojí natěsno, mezery mezi auty jako v předloze.
> 4. Čáry pruhů bílé, cca 3 px, dobře viditelné. Mezi pruhy bílé šipky jako v předloze (↑ ← →). Tvoje řešení s chevrony před auty beru, ale musí být stejně výrazné jako šipky v předloze.
> 5. Okraj asfaltu prolnutý do dlažby (CSS), žádná ostrá hrana.
> 6. Paluby trajektů: 2 sloupce míst jako v předloze, naložená auta velká a se stínem.
> 7. Rampy: použij RAMP-3D, Petr ho dodá. Do té doby nech současnou.
>
> Pošli náčrt 6 na 390×844 a 432×768 vedle předlohy, s tabulkou měření (šířka parkoviště, šířka auta, zmenšení zadní řady – vše jako podíl šířky okna, hra vs. předloha) a čekej na OK.

#### Doplnění k náčrtu 6: RAMP-3D a překryv s předlohou (Petr, 8. 12. 2026, verze 1.4)

Platí spolu s „Po náčrtu 5“ a v rozporu má přednost. Bod 2b dovoluje opustit CSS 3D (Doplnění po náčrtu bod 1 a Po náčrtu 2 bod A1 „skutečná perspektiva roviny“): rozhoduje shoda s předlohou v překryvu.

> Dockside Jam v1.4 – doplnění k náčrtu 6 (nový obrázek a změna postupu). Pořád nepushovat ani nemergovat.
>
> 1. RAMP-3D je hotový: /Users/petrstastny/Documents/Projekty/hry/dockside-jam-obrazky/hotove/RAMP-3D.png (1024×768, průhledné pozadí, šikmá rampa v pohledu ~62°, vzadu užší, viditelná tloušťka vpředu, zábradlí s červeno-bílými pruhy, plocha neutrálně šedá #d8d8d8 pro obarvení). Zapoj ho do náčrtu 6, chevrony přidej kódem.
>
> 2. Hlavní problém ale není rampa – je to parkoviště a velikost aut. Po pěti kolech měním postup:
>    a) Překryvné srovnání: ve vývojovém buildu udělej přepínač, který přes hru položí předlohu pristav-uroven.png se 50% průhledností (zarovnanou na šířku okna 432×768). Vývojář ladí rozložení přímo proti ní, dokud se parkoviště, auta, trajekty a tlačítka nekryjí s předlohou. Do náčrtu přidej i snímek tohoto překryvu.
>    b) Pokud se CSS 3D (rotateX) nedaří dostat na vzhled předlohy, zahoď ho. Předloha je ve skutečnosti skoro plochý pohled shora s mírnou perspektivou. Klidně postav plochou mřížku a perspektivu jen naznač (mírné zúžení vzadu, sprity aut kreslené z úhlu 62°). Cíl je vypadat jako předloha, ne technicky správné 3D.
>    c) Hotové je to, až se překryv s předlohou shoduje: parkoviště ±3 % šířky okna, auto ±10 % velikosti, trajekty a tlačítka na stejném místě.
>
> Zbytek zadání náčrtu 6 platí (Rovinj 12, parkoviště přes skoro celou šířku až k tlačítkům, auta stejně velká jako v předloze a natěsno, čáry 3 px, výrazné chevrony, prolnutý okraj asfaltu, paluby se 2 sloupci velkých aut se stínem, zadní řada max. 10–15 % menší).
>
> Pošli náčrt 6 na 390×844 a 432×768 vedle předlohy + snímek překryvu + tabulku měření a čekej na OK.

#### Náčrt 6 schválen, dodělávka (Petr, 8. 12. 2026, verze 1.4, upravené znění)

Platí spolu s textem výše a v rozporu má přednost. Upravené znění nahrazuje první verzi téže zprávy. Bod 1 ruší toleranci ±10 % velikosti auta z „Doplnění k náčrtu 6“ bod 2c a strop „auta nejvýš o 10 % větší než v předloze“. Bod 2 nahrazuje u úzkých vysokých telefonů pevné pásy v1.4: parkoviště je těsně pod frontou. Sprity vozidel (brouci) se nemění, jen se zvětší.

> Dockside Jam v1.4 – náčrt 6: OK. Pokračuj na dodělávku s těmito úpravami (pořád nemergovat do main bez mého OK k PR):
>
> 1. Auta větší: brouci zůstávají, ale ať vyplní své pruhy jako sedany v předloze. Zvětši sprity aut na parkovišti zhruba o 15–20 % (u brouka hlavně do šířky a výšky, ať působí stejně „plně“ jako auta předlohy), tolerance ±10 % z bodu 2c pro velikost auta tím ruším. Mezery mezi auty za sebou drž jako v předloze, šipky nesmí překrýt auta. Stejně zvětši auta ve frontě a na palubách.
> 2. 390 × 844 (a podobné úzké vysoké telefony): odstraň pás prázdné dlažby mezi frontou a parkovištěm. Parkoviště drž těsně pod frontou jako v předloze; volné místo nejdřív využij na větší parkoviště, zbytek dej pod tlačítka.
> 3. Paluby trajektů: místa na palubě jako v předloze – mřížka podle kapacity (2 sloupce), naložená auta velká, celá paluba vyplněná místy, ne jedno malé auto uprostřed prázdné plochy. Prázdná místa se světlou ikonkou auta jako v předloze.
> 4. Pak podle plánu: rozložení na šířku, úvod a mapa přes celou obrazovku, snímky v pěti rozlišeních, code review, PR a CI. Před PR mi pošli snímky (390×844, 432×768, 1366×768, 1920×1080, 844×390) vedle předlohy.

#### Brána v1.4: na výšku OK, na šířku oprav (Petr, 8. 12. 2026, verze 1.4)

> Dockside Jam v1.4 – brána: na výšku OK, na šířku oprav před merge.
>
> Pushni release, otevři PR do main (bez merge) a nasaď Pages. Chci si to zahrát na telefonu.
> Na šířku (1366 × 768, 1920 × 1080, 2560 × 1440) to nesplňuje B2, oprav to ve stejné větvi před merge:
> Parkoviště vyplní náměstí, výšku i šířku s malým okrajem. Auta se zvětší úměrně, ne jen rozestupy.
> Fronta P je přímo nad parkovištěm nebo těsně vedle něj, ne dole vlevo daleko od něj.
> Tlačítka Zpět, Zamíchat a „…“ jsou pohromadě v jedné skupině. Mince a pauza jsou vpravo nahoře jako v předloze.
> Velká prázdná dlažba nesmí zůstat. Když náměstí v kulise nestačí, posuň výřez kulisy (cover) tak, aby náměstí zabralo víc okna.
> Před commitem mi pošli snímky 1366 × 768 a 1920 × 1080 vedle předlohy.
> Paluby: zavřená místa nejsou tmavá. Mají barvu paluby a jemné světlé šrafování, prázdná otevřená místa bílou ikonu auta jako v předloze. Paluba má celkově působit světle jako v předloze.
> Rozhodnutí k potvrzení beru: mřížka 2 × 2 s otevřenými místy podle kapacity, plnění po sloupcích od přídě, skryté trajekty na úvodu malých telefonů a čára dvojice mezi rampami.
> Zbytek (krátké šipky na úzkých mezerách, popisky Tallinn, Gdańsk a Helsinki na mapě) nech jako otevřené body po v1.4.

#### Doplněk k WP21f: nejplnější pruh (Petr, 8. 12. 2026, verze 1.4)

> Dockside Jam v1.4 – doplněk k WP21f: když se zvětšená auta s mezerami podle předlohy nevejdou do nejdelšího pruhu v kampani, zvětši parkoviště (na úkor prostoru pod tlačítky, na šířku na úkor okraje náměstí). Auta ani mezery kvůli tomu nezmenšuj. Do měření v JSON přidej nejplnější pruh v kampani a jestli se vešel. Pokud se nevejde ani tak, zastav se a pošli mi snímek.

#### Symboly barev zrušené (Petr, 8. 12. 2026, verze 1.4)

Má přednost před vším výše i níže. Ruší pravidla o symbolech barev a přístupnosti barev: §9 (symbol stejného tvaru a barvy na autě, palubní kartě, příští kartě a v Rozpisu, sloupce „Tvar“ a „Barva tvaru“ v tabulce barev, nášivky s kontrastním okrajem, rozlišení bez barev), volbu „Symboly barev“ z rozhodnutí arbitra v1.4 i Petrovo potvrzení „Symboly barev ve výchozím stavu vypnuté“ v „Doplnění po náčrtu“. Název barvy zůstává jen v přístupném popisku (`aria-label`) a v textu Rozpisu.

> Dockside Jam v1.4 – symboly barev úplně ruším. Na autech, trajektech, frontě ani nikde jinde nebudou a nebude ani volba „Symboly barev“ v nastavení. Odstraň je z kódu, z BRIEF (zapiš do LOG, že to ruší dřívější pravidlo o symbolech barev a přístupnosti barev) a z testů. Barvy aut musí být i bez nich jasně rozlišitelné (hlavně oranžová/červená/žlutá a bílá/šedá/černá na telefonu).

### Výzva k otočení a rozložení nábřeží s předností (Petr, 7. 12. 2026, verze 1.3)

Má přednost před vším výše i níže, včetně sekce verze 1.2. Petr v ní potvrdil dvě věci z v1.2: poměr trajektu k autu (stejné měřítko, ořez vrchu trajektu) a mřížku 5 × 5 jako největší. Kolo 1.3 ruší výjimku v1.2 pro nízká okna na šířku na dotykových zařízeních: místo hry je tam výzva k otočení. Na desktopu výjimka platí dál. Krok 0 udělal ředitel. Merge PR dělá ředitel.

> Dockside Jam v1.3 – navazuje na v1.2 (PR #4). Nové kolo, zapiš do BRIEF a LOG a neptej se.
>
> 0. Před začátkem přepni hlavní checkout na main a stáhni ho (git switch main && git pull). Větev release/dockside-jam-v1.2 je mergnutá, smaž ji lokálně i na GitHubu.
>
> Potvrzuji z v1.2:
> - Poměr trajekt vs. auto nech tak, jak je (stejné měřítko, ořez vrchu trajektu).
> - Největší mřížka 5 × 5 je OK.
>
> 1. Telefon na šířku: na dotykovém zařízení na šířku s výškou okna pod 500 px ukaž přes celou obrazovku výzvu „Otoč telefon“ (ikona, CZ/EN). Hra se pod ní pozastaví a po otočení pokračuje. Desktop s nízkým oknem výzvu nedostane.
> 2. Prázdné nábřeží na desktopu: pevné měřítko zůstává, ale pod malou mřížkou nesmí zůstat velká prázdná plocha. Tlačítka dej hned pod parkoviště a zbylé místo rozděl rovnoměrně nad trajekty a pod tlačítka. Ověř na úrovni 3 a 5 × 5 v 1920 × 1080 a 2560 × 1440.
> 3. Drobnosti:
>    - odznak obsazenosti (0/1) nezakrývá roh rampy
>    - silnější čáry paluby na telefonu
>    - karta úvodního menu na 2560 nepřečnívá doleva
>    - před načtením kulisy úvodu neprobliká plochá barva
>    - štítky nad trajekty všude stejný krátký text („Přednost“ / „Poté“), vysvětlení do Rozpisu
> 4. Safari: ověř přes Playwright webkit (CSS zoom, mask, cqw). Co nejde ověřit, napiš do „neověřeno“.
> 5. Ověření: snímky 1920 × 1080, 2560 × 1440, 1366 × 768, 390 × 844, plus 844 × 390 s výzvou k otočení. Visual reviewer porovná s předlohou. PR mergni (povoluju) a pošli odkaz na github.io.

### Jeden sloupec a pevné měřítko s předností (Petr, 7. 12. 2026, verze 1.2)

Má přednost před vším výše i níže, včetně předchozích revizí. Ruší rozložení s parkovištěm vpravo na šířku a rozhodnutí o nízkých oknech na šířku (LOG, WP10 rozhodnutí 1 B a kontrola celku v1). Závazná předloha: [reference/pristav-uroven.png](reference/pristav-uroven.png).

> Verze 1.1 na desktopu pořád neodpovídá předloze (snímek úrovně 3 na 2560 × 1440: parkoviště 4 × 3 roztažené přes celý pravý sloupec, auta 3× větší než trajekty). Oprav v novém kole, zapiš do BRIEF a LOG a neptej se:
>
> Jedno rozložení pro všechny obrazovky jako v předloze a na telefonu: nahoře trajekty, pod nimi fronta, pod ní parkoviště, vše v jednom vystředěném sloupci. Rozložení s parkovištěm vpravo zruš. Na širokém okně má sloupec omezenou šířku podle výšky okna a kulisa kolem něj pokračuje (rozmazaně nebo zrcadleně) podle bodu 4 předchozího zadání. Tlačítka jsou pod parkovištěm.
> Pevné měřítko: velikost políčka se počítá z největší mřížky v kampani (6 × 6), ne z mřížky aktuální úrovně. Menší mřížka je vystředěná a nikdy se neroztahuje. Políčka jsou čtvercová. Vozidlo se vejde do svého políčka (nebo dvou) s okrajem a nikdy ho nepřesahuje. Auto na parkovišti, ve frontě i na palubě má stejné měřítko a trajekt je vůči autu velký jako v předloze (paluba pojme vozidla v jejich skutečné velikosti).
> Paluba: místa na palubě kresli jako namalované bílé čáry na palubě v rozměru vozidla, jako v předloze, ne jako malé čtverečky. Naložené vozidlo stojí v místě ve stejném měřítku.
> Rampa: barvu aut na rampu přenášej tónováním šedé rampy ze spritu (zachovej šipky, pruhované okraje a stín), ne plným obdélníkem přes ni.
> Šipky na prázdných políčkách parkoviště odstraň. Prázdné políčko je jen asfalt s čarami.
> Drobnosti z reportu: dodávka na lichém místě paluby se nesmí kreslit jako dvě auta; na velkém monitoru zvětši úvod a okna úměrně oknu; na mapě ukaž názvy přístavů u bodů; uprav PROTOTYPE.md podle nového pravidla dodávek.
>
> Ověření: snímky hry v 1920 × 1080, 2560 × 1440, 1366 × 768, 390 × 844 a 844 × 390, vždy pro úroveň s malou mřížkou (např. 3) a s největší mřížkou. Porovnej je s předlohou docs/game/reference/pristav-uroven.png a nech zkontrolovat visual reviewera. Výsledek mi pošli se snímky. Na konci PR mergni (povoluju) a pošli odkaz na github.io.

### Hotové sprity a revize grafiky 2 s předností (Petr, 7. 12. 2026)

Má přednost před vším výše i níže, včetně předchozí revize ze 4. 12. 2026 (formát archů „jeden arch na druh, otáčení podle směru“ už neplatí). Závazná předloha herní obrazovky: [reference/pristav-uroven.png](reference/pristav-uroven.png).

> Grafika a chování hry neodpovídají předloze docs/game/reference/pristav-uroven.png. Zapracuj to do stavby, zapiš do BRIEF a LOG a neptej se:
>
> Název: logo a titulek všude „Dockside Jam“, i v češtině. Název „Přístav“ nikde nepoužívej, ani v titulku záložky prohlížeče.
> Sprity: auta, dodávky, karavany, autobusy, kamiony a trajekty jsou hotové kreslené obrázky ve stylu předlohy v ~/Documents/Projekty/hry/dockside-jam-obrazky/sprity/ (16 PNG s průhledným pozadím). Zapracuj je místo zástupných tvarů:
> Vozidla: CAR, VAN, CARAVAN, BUS, TRUCK, každé ve třech směrech: <TYP>-UP (jede nahoru, vidíme záď), <TYP>-DOWN (jede dolů, vidíme předek), <TYP>-LEFT (jede doleva). Doprava = vodorovně zrcadlený LEFT. Vozidla jsou kreslená šikmo jako v předloze, proto je neotáčej, vyber arch podle směru. Každý arch má 10 vozidel v pořadí barev R, B, Y, G, O, V, P, T, W, K (po řádcích zleva doprava). Rozložení archů se liší (5 × 2 na šířku, 5 × 2 na výšku, VAN/BUS/TRUCK-LEFT 2 × 5 na výšku), proto je rozřež podle průhlednosti (souvislé oblasti), ne pevnou mřížkou, a ověř, že každý arch dá přesně 10 vozidel. VAN, BUS a TRUCK zabírají 2 políčka. Šipku, symbol barvy, ×2, plachtu, led a další značky kresli přes sprite.
> Trajekty: FERRY.png je 1 řada s 5 vzhledy trupu (bílý s modrým pruhem, bílý s červeným, modrý, žlutý, zelený), příď nahoře, rampa dole. Paluba je prázdná a rampa šedá: na rampu kresli barvu aut, které trajekt bere, na palubu místa podle kapacity a naložená auta. Vzhled trupu je skin z flotily (výchozí = 1).
> Parkoviště a čekací řada: kresli je sama jako v předloze: tmavý asfalt s bílými čarami, šipkami a „P“ na čekacích místech, přes kulisu.
> Vše převeď na WebP se zachovanou průhledností.
> Velikost: mřížka parkoviště musí vyplnit celou zónu parkoviště v kulise, čekací řada celou šířku nábřeží a trajekty zónu moře, jako v předloze. Herní prvky se škálují spolu s kulisou, ne pevnou velikostí v pixelech.
> Ořez kulisy: na širokém monitoru (16:9, např. 2560 × 1440) se kulisa 3:2 ořízne nahoře i dole a památky zmizí. Kulisa musí být vždy vidět celá na výšku, horní pás s památkami se nikdy neořezává. Když je okno širší než obrázek, vyplň okraje vlevo a vpravo rozmazaným nebo zrcadleným pokračováním kulisy, ne ořezem.
> Popisky: odstraň štítky „1 · Levé“, „2 · Pravé“ a karty „Příští / Žádná další loď“ na moři. Další loď ukazuj malou ikonou trajektu v její barvě za aktuálním trajektem. Když další loď není, nic nezobrazuj. Úroveň a mince patří do horní lišty jako v předloze.
> Okna po konci úrovně: nikdy se neotevřou dvě přes sebe (teď se „Dobré vědět“ otevře přes „Úroveň dokončena“). Nejdřív jen výsledek, další okna (truhla, odemčení, představení funkce) až po jeho zavření, jedno po druhém. Pod oknem je hrací plocha jen tlumená, bez prvků přečnívajících přes okno.
> Počítadlo mincí: mince se připíšou správně, ale lišta je ukáže až po zavření okna výsledku. Ať se aktualizuje hned při zobrazení výsledku, s animací přičtení.
>
> Ověření: pořiď snímky celé hry (úvod, hra, výsledek, truhla, mapa, deník) v 1920 × 1080, 2560 × 1440, 1366 × 768, 390 × 844 a 844 × 390. Porovnej je s předlohou a nech je zkontrolovat visual reviewera. Výsledek mi pošli až se snímky.
>
> Jinak platí původní zadání: neptej se, na konci PR mergni (povoluju) a pošli odkaz na github.io.

## 1. Shrnutí

**Pitch.** Uvolňuj barevná auta po šipkách a plánuj dva trajektové jízdní řády, aby se ti mezi odjezdy nezaplnilo pět čekacích míst, a pluj jimi přes 15 evropských přístavů.

**Název.** **Dockside Jam** v obou jazycích (revize 4. 12. 2026), slug `dockside-jam`. Klíč uloženého profilu je stabilní technický identifikátor `dockside-jam.profile.v1` nezávislý na názvu. Před vydáním ověř katalogy podle §17. [Kontrola názvu](RESEARCH.md#název-dockside-jam)

**Žánr a odlišení.** Logické parkování a třídění pro hráče Bus Fever, Bus Jam a Parking Jam. Harbor Escape už spojuje barevné nakládání, čekací mola, obnovu města i lodní skiny. Ferry Jam sdílí prostředí a výjezdy po šipkách, Car Ferry Jam má více mol. Naše základní rozhodnutí vzniká mezi dvěma nezávislými jízdními řády se společnou frontou, v níž se může rozběhnout řetězový odjezd. Pozdější přístavy přidávají vazby mezi jízdním řádem a parkovištěm. Meta vrstva (série výher, truhly, denní a týdenní úkoly, sbírky) odpovídá žánrovému standardu, odlišení nese cesta 15 skutečnými přístavy a lodní deník. [Průzkum](RESEARCH.md) · [Koncept](CONCEPTS.md)

**Hráč a platforma.** Fanoušek krátkých logických sezení, 2–10 minut. HTML5, CrazyGames, Poki, GitHub Pages jako testovací náhled. Mobil, tablet i desktop, na výšku i na šířku. Pro Poki ověř také portálová okna 640 × 360, 836 × 470 a 1031 × 580 px v poměru 16:9. Primární angličtina, čeština jako druhý jazyk. Pokud jazyk prohlížeče začíná `cs`, vyber češtinu, jinak angličtinu. Ruční volba má přednost.

## 2. Herní smyčky

- **Tah (0,3–1,1 s běžně).** Ťukni na průjezdné auto. Vyjede po šipce, proběhne nakládka a případné odjezdy. Nakládka a další odjezd mohou uvolnit několik míst jediným tahem.
- **Úroveň (0,5–3 min cílově).** Přečti si mřížku, barvy a příští trajekty, uvolni auta ve vhodném pořadí, získej mince, hvězdy a postup v sérii. Restart je okamžitý a zdarma. První 2 úrovně jsou výuka, třetí už lze prohrát. Obtížnost jde ve vlnách: po těžké úrovni přijdou 2 oddechové (§5).
- **Sezení (minuty).** Série výher dává do další úrovně dárkové Zpět (§7). Každá 10. úroveň a každých 25 hvězd otevře truhlu. Mince se utrácejí za 6 vylepšení přístavu, vzhledy trajektů a pomůcky. Při běžném hraní hráč něco koupí nebo dostane zhruba každé 3 úrovně (§7, simulace).
- **Návrat (dny).** 7denní přihlašovací odměna, 3 denní úkoly, týdenní výzva, sbírky (trajekty, razítka, typy vozidel) a 15 přístavů po 20 úrovních. Po 20. úrovni kapitoly hráč získá razítko do lodního deníku a uvidí přeplavbu na mapě.

## 3. Pravidla

### Objekty

- Mřížka má 2–6 sloupců a 2–6 řádků. Souřadnice začínají `[0,0]` vlevo nahoře. Prázdné políčko je průjezdné. Vozidlo má ID podle pořadí v datech, směr `N/E/S/W`, barvu se symbolem a velikost 1 nebo 2. Vozidlo velikosti 1 zabírá 1 políčko. Vozidlo velikosti 2 (dodávka; VAN, BUS nebo TRUCK) zabírá 2 políčka podél osy jízdy: čelo na souřadnici z dat a políčko hned za ním proti směru šipky. Hýbe se jako celek, blokuje obě políčka, dráha výjezdu začíná od čela a směrovku mít nesmí (sekce „Hotové sprity a revize grafiky 2 s předností“, 7. 12. 2026, rozhodnutí arbitra Q1 (A)). Vozidlu velikosti 2 patří 2 místa ve frontě i na palubě. Ve hře má čitelné označení ×2.
- Pro každý výjezd musí být celá přímá cesta od sousedního políčka (u vozidla velikosti 2 od políčka před čelem) přes okraj volná od vozidel a zavřených závor. Výjezd funguje přes kterýkoli okraj. Směr se řídí viditelnou šipkou. Spojka z okraje do čekací řady slouží k animaci.
- Fronta má 5 míst. Auta se řadí podle příjezdu a vizuálně se sesouvají doleva. Na začátku je fronta prázdná. I při okamžitém nalodění musí mít přijíždějící auto celé své místo ve frontě.
- Levé a pravé molo jsou číslované 0/1. Každé má vlastní pevný rozpis trajektů `[barva, kapacita, volitelný kód dvojice]`, kapacita 1–4. Aktivní loď přijímá jen svou barvu a přijede s prázdnou palubou. Po vyčerpání seznamu je molo prázdné. Na každém molu je vidět aktuální a příští loď, kapacita, barva se symbolem a případné označení dvojice. Delší rozpis nesnižuje velikost těchto čtyř karet. Tlačítko Rozpis zobrazí celý zbytek obou seznamů. Karty mají trvalé označení „1 · Levé / Left“ a „2 · Pravé / Right“. Když mají aktivní trajekty stejnou barvu a oba ještě mají místo, levá karta zobrazí označení „Přednost / Priority“ a pravá kartu „Poté / Then“. Popisek obou karet dodá „pokud se auto vejde“. Jakmile je jedna loď plná nebo se změní její barva, značky přednosti zmizí. Při zaměření auta hra zvýrazní rampu, která by ho podle momentální kapacity přijala. Nemá-li dost místa levá, může jej přijmout pravá.
- **Závora přejezdu (§5).** Je součástí konkrétního prázdného políčka a má přidělené molo a fázi 0/1. Je průjezdná právě tehdy, když je zbytek počtu odjezdů z tohoto mola po dělení 2 roven fázi. Každý odjezd ji přepne. Závora dole blokuje průjezd z obou stran. Viditelná značka mola, světlo a tvar závory ukazují vazbu a stav.
- **Směrovka otočného auta (§5).** Každý odjezd z přiřazeného mola otočí šipku auta na mřížce o 90° po směru hodinových ručiček. Jednotka výjezdu zůstává stejná. Na mřížce je kruhová šipka a značka přiřazeného mola.
- **Plachta (§5, od Kodaně).** Auto s příznakem `tarp` má barvu skrytou pod šedou plachtou se symbolem „?“. Barva i symbol se odhalí trvale v okamžiku, kdy má auto po ustálení tahu volnou cestu k výjezdu, tedy dřív, než ho hráč může zvolit. Odhalení animuje sjetí plachty (240 ms). Zpět odhalení nevrací. Řešič plachtu ignoruje, protože barvu zná. Přístupný popisek skrytého auta zní „Zakryté auto / Covered car“.
- **Led (§5, od Tallinnu).** Auto s hodnotou `ice` 1–3 je zamrzlé. Nelze ho zvolit, dokud součet odjezdů z obou mol od začátku pokusu nedosáhne této hodnoty. Párový odjezd se počítá jako 2. Na autě je ledový krunýř s číslem zbývajících odjezdů, při každém odjezdu se číslo sníží a při 0 krunýř praskne (300 ms). Zamrzlé auto blokuje cestu jako běžné auto. Stav je odvoditelný z indexů rozpisů, řešič nepotřebuje nový klíč.
- **Příliv a odliv (§5, od Amsterdamu).** Úroveň s `tide` má stav moře, který se mění podle odjezdů: `D` je součet odjezdů z obou mol od začátku pokusu (párový odjezd = 2), fáze je `floor(D / period) mod 2`, 0 = příliv, 1 = odliv; `period` je 2 nebo 3. Přílivová loď v rozpisu má dvě kapacity: při přílivu `capacity`, při odlivu `lowCapacity` (vždy o 1–2 menší, nejméně 1). Kapacita se určí v okamžiku, kdy loď připluje k molu (stává se aktivní), podle fáze po dokončení odjezdu, který ji přivolal, a do jejího odjezdu se nemění. Lodě na začátku úrovně mají kapacitu podle fáze 0. Neodpluje-li loď, protože pro ni nezbývá dost aut její barvy, hra skončí prohrou „Už žádný výjezd“ jako obvykle. Ukazatel moře u mol ukazuje fázi a počet odjezdů do změny („Odliv za 2“); karty přílivových lodí mají ikonu vlny a obě kapacity, platná je zvýrazněná.
- **Jednosměrky (§5, od Barcelony).** Prázdné políčko s `oneway` má pevný směr `N/E/S/W`. Vozidlo smí přes ně projet jen tehdy, když jede v jeho směru; jinak je to překážka jako zavřená závora. Na políčku nikdy nestojí vozidlo. Jednosměrka se nemění, je to statická úprava průjezdnosti. Na asfaltu je tmavší pruh `#3A4048` s bílými šipkami (chevrony) a přerušovanými okraji, aby se nepletl se šipkou na autě.
- **Párový odjezd (§5).** Trajekty s totožným kódem na různých molech odplují současně, když jsou oba aktivní a plné. Plná loď čekající na partnera blokuje vlastní molo. Běžné lodě odjíždějí samostatně. Lodě ve dvojici mají shodný symbol nad rampou a plná čekající loď ukazuje „Čeká na druhou loď“.

### Tah a vyhodnocení

1. Přijmi zvolený výjezd, pokud je stav rozehraný, auto není zamrzlé, jeho cesta volná a ve frontě je dost souvislé kapacity po sesunutí. Ulož návratový snímek, vyřaď auto z mřížky a připoj ho na konec fronty.
2. Proveď všechny připravené odjezdy v jednom kroku. Připravený je plný samostatný trajekt nebo oba plné trajekty jedné dvojice. Pro každý odešlý trajekt posuň ukazatel rozpisu o 1, nastav prázdnou palubu nástupce a přepočítej stav závor a směrovek. Dvojice se mění atomicky. Po odjezdu zopakuj krok 2.
3. Pokud nic neodplouvá, naloď nejstarší auto ve frontě, pro které existuje vhodná aktivní loď s dostatečnou kapacitou. Pokud může na obě, má přednost levá. Při nalodění odeber auto z fronty a pokračuj od kroku 2. Starší auto se může přeskočit, pokud se teď žádným způsobem nevejde. Na palubě se obsazuje od prvního volného místa.
4. Po úplném ustálení nejdřív zkontroluj výhru. Mřížka i fronta jsou prázdné a všechny trajekty odpluly. Jinak nastává prohra při plné frontě nebo při absenci legálního výjezdu. Pokud nastanou oba důvody, ukaž plnou frontu. Pokud zůstaly jen neodpluté lodě nebo nepřepravená fronta, důvod je „Už žádný výjezd“. Až pak předávej další vstup.

Naplnění trajektu, čekání párové lodě a řetězec odjezdů se nikdy nespouštějí časem. Logika je okamžitá, animace přehraje vzniklou posloupnost.

### Obnova a boostery

| Akce | Dostupnost a přesný výsledek |
|---|---|
| Zpět / Undo | 2 kusy při novém profilu, další po 25 mincích. Vrátí naposledy provedený výjezd včetně fronty, vozidel, lodí, závor a směrovek. Funguje i po prohře. Historie vracených tahů je zásobník. Použití boosteru, mince a dosažený vrchol obsazení se nevracejí. Po zamíchání nebo přidání slotu se historie výjezdů vyprázdní. |
| Zamíchat / Shuffle | 1 kus při novém profilu, další po 45 mincích. V rozehrané úrovni i při prohře „Už žádný výjezd“ mění polohy vozidel na mřížce. Barvy, ID, směry, příznaky kapitoly, fronta a mola zůstávají. Zbývající vozidla se permutují v nejvýš 64 pokusech pomocí Fisher–Yates a xorshift32, zvlášť ve třech skupinách z jednoho proudu (revize 7. 12. 2026, dvoupolíčková vozidla): auta velikosti 1 mezi svými poli, svislá vozidla velikosti 2 mezi svými dvojicemi polí a vodorovná vozidla velikosti 2 mezi svými dvojicemi polí; skupina s méně než dvěma vozidly se nemíchá (podrobně `docs/plan/API.md`, sekce Logika). Seřaď obsazená pole po řádcích zleva doprava a seed nastav na `(20261126 + levelNumber * 65537 + acceptedExits * 257 + appliedShuffles) >>> 0`; nulový nahraď 1. Počty přijatých výjezdů a použitých zamíchání běží za pokus a nevracejí se. Vyber první odlišné rozložení, pro které solver najde řešení při stávající kapacitě do 5 000 navštívených stavů na pokus. Při prohře s plnou frontou je skryté. Pokud řešení nenajde, zobraz výsledek a ponech stav i inventář. Výpočet běží ve workeru, po 2 000 ms nebo zavření zobrazení se zruší bez účtování. |
| +1 místo / Extra space | 0 kusů při novém profilu, získání přímo v pokusu za jedno dobrovolné video nebo 60 mincí. Je dostupné ve hře i při prohře s plnou frontou, pokud nové místo umožní legální výjezd. Celkem 1 přidání za pokus. Kapacita 6 se udrží až do výhry, restartu nebo opuštění pokusu. Za pokusu se uplatní buď zásoba mincí, nebo dokončené video podle zvolené volby. Po udělení znovu proveď vyhodnocení z kroku 4. |
| Dárkové Zpět a Zamíchat ze série | Kusy pro jeden pokus podle stupně série (§7): 0–2 Zpět a od 3. stupně 1 Zamíchat. Chovají se jako Zpět a Zamíchat, spotřebuje se dřív než zásoba z inventáře a jeho použití nesnižuje hvězdy ani neruší podmínku „bez boosteru“. Na konci pokusu nevyužité kusy propadají. Na tlačítkách Zpět a Zamíchat je počet dárkových kusů vidět zvlášť, se značkou série. |
| Booster za video | Při 0 kusech Zpět nebo Zamíchat nabídne okno nákupu vedle ceny v mincích i volbu „Sledovat video“. Po dokončeném videu se 1 kus rovnou použije v tomto pokusu. Nejvýš 1 video za booster na pokus, celkem nejvýš 2 videa za pokus včetně +1 místa. Počítá se jako booster. |
| Restart / Retry | Zdarma, všechna vozidla, mola a fronta do počáteční konfigurace. Zruší šesté místo a historii, již utracené zásoby a mince zůstávají utracené. |
| Nákup pomůcky | Má-li hráč kus v inventáři, tlačítko jej použije. Při 0 kusech otevře okno s cenou, stavem peněženky a potvrzením použití. Uhrazena bude jen skutečně aplikovaná pomůcka. Akce a změna peněženky mají společnou transakci uloženého profilu. |

Počet validních výjezdů se rovná počtu aut v herním řešení bez Zpět. Bonus vychází z obsazenosti a samostatné výhry. Hra nemá časový limit. Nápověda ve výuce ukazuje možné akce, během běžného hraní má hráč k dispozici Rozpis.

| Okrajový případ | Výsledek |
|---|---|
| Auto neprojede nebo se velikostí nevejde do fronty | Krátce se zvýrazní první překážka nebo počet volných míst. Spotřeba a herní stav se nemění. |
| Přílivová loď připluje za odlivu s větší kapacitou, než kolik zbývá aut její barvy | Kapacita se nemění. Loď nikdy neodpluje a po vyčerpání výjezdů nastane prohra „Už žádný výjezd“. Řešič takovou cestu počítá jako prohru. |
| Auto jede proti jednosměrce | Výjezd se nepřijme, jednosměrka se 140 ms zvýrazní jako první překážka. |
| Klepnutí na zamrzlé auto | Krunýř se zatřese (140 ms) a číslo zbývajících odjezdů pulzuje. Stav se nemění. |
| Po vjezdu do 5. slotu se auto naloží | Vyhodnoť celou kaskádu. Pokud je fronta po ustálení pod kapacitou a existuje výjezd, hra pokračuje. |
| Kamion má 1 zbývající místo na palubě | Zůstane ve frontě. Další menší auto již čekající ve frontě může na loď nastoupit, pokud splní pravidla kroku 3. |
| Stejná barva současně na obou molech | Pokud pro nejstarší vhodné auto obě lodě vyhovují, vyhraje levá. |
| Dvě plné označené lodě se stejným kódem | Odjedou současně. Hra vypočte nové stavy obou mol před dalším naloděním. |
| Závora se zavře po odjezdu | Změní až další výjezd. Probíhající tah byl započat v předchozím stavu. |
| Rozpis vyčerpán nebo plná čekající párová loď | Takové molo žádné další auto nepřijme. |
| Video skončí předčasně nebo služba selže | Zachovej původní stav včetně prohry. Při úspěchu se jednorázově přidá místo ke stejnému pokusu. |
| Opustit nebo obnovit stránku | Po potvrzení opuštění končí pokus. Na nové návštěvě je k dispozici poslední dokončená úroveň a další odemčená. Odměny za dříve dokončené úrovně zůstávají uložené. |

## 4. Ovládání

- Myš klikne, dotyk ťukne. Tab přechází mezi tlačítky a mřížkou, šipky uvnitř mřížky vybírají vozidla v daném směru podle nejmenší vzdálenosti a při shodě podle ID. Enter/mezerník aktivuje, Esc zavře otevřené okno nebo otevře pauzu ze hry. Auto má přístupný popisek s barvou, směrem, velikostí a případným blokováním. Slabozraký hráč dostává shodný symbol na autě i lodi.
- Vozidla a tlačítka mají cíl minimálně 44 × 44 CSS px, viditelné zacílení, bez závislosti na najetí myši. Konstrukce mřížky odpovídá stejné aktivaci v obou orientacích.
- Přijmi jeden výjezd z klidového stavu, během jeho animace další výjezdy ignoruj. Aktivace mimo ovládací cíl nebo pouhé přejetí prstem po mřížce nepůsobí. Pauzu lze otevřít i během animace, přerušený pohyb pokračuje po návratu.

## 5. Úrovně a obtížnost

### Obsah jako data

Kampaň je čistě datová. Kód zná jen pravidla a sadu mechanik (`vans`, `gates`, `switches`, `pairs`, `tarp`, `ice`, `tide`, `oneway`). Nový přístav se přidá bez zásahu do kódu: nová složka přístavu, záznam na konec `campaign.json`, vygenerované úrovně a kulisa. Odemčení se vždy počítá ze stavu profilu (přístav je odemčený, když má předchozí 20 výher), takže hráč, který dohrál poslední přístav, uvidí nově přidaný přístav odemčený. Součty (úrovně, hvězdy, razítka) se berou z kampaně, nikde nejsou čísla 300 ani 900 natvrdo. Build najde přístavy přes `import.meta.glob`, test ověří, že každý přístav z `campaign.json` má platný `port.json`, právě 20 úrovní a obě kulisy nebo zástupné parametry.

```text
src/content/
  campaign.json            ["rovinj","venice",…,"valletta"]  pořadí trasy
  economy.json             všechna čísla ekonomiky z §7 a nabídky §12
  ports/<portId>/
    port.json              popis přístavu (níže)
    levels/01.json … 20.json
    bg-portrait.webp       volitelné, jinak zástupná kulisa z port.json
    bg-landscape.webp      volitelné
```

`port.json`:

| Pole | Tvar a význam |
|---|---|
| `id` | `[a-z-]+`, shodné se jménem složky. Klíč v profilu. |
| `name` | `{ "en": "…", "cs": "…" }`, také `country` ve stejném tvaru. |
| `colors` | `{ "relax": n, "normal": n, "hard": n }`, počet barev 5–10 v pořadí tabulky §9. Tier výuka a běžná používá `normal`, oddech `relax`, těžká a finále `hard`. |
| `mechanics` | Pole povolených mechanik ze sady výše. `newMechanic` je jedna z nich nebo `null` u kombinovaného přístavu. |
| `bands` | ID skupiny pásem z tabulky níže (`p1`, `early`, `mid`, `late`). |
| `upgrades` | Přesně 6 položek `{ "id", "name": {en,cs}, "placeholder": {shape, x, y, w, h, colors} }`. `shape` je z pevné sady kreslených tvarů (`planter`, `awning`, `railing`, `crane`, `boat`, `lighthouse`, `lamps`, `bench`, `kiosk`, `flag`, `bollard`, `tree`), souřadnice v % kulisy. Později lze přidat `image`. |
| `ferrySkin` | `{ "id", "name": {en,cs}, "hull", "stripe", "cabin", "ornament", "gold": {"trim", "flag"} }`, barvy hex, `ornament` z pevné sady (`waves`, `stars`, `stripes`, `anchor`, `leaf`, `crown`, `sun`, `snow`). |
| `stamp` | `{ "shape": "circle|hex|shield|star", "ink": hex, "motif": jeden z ornamentů }`. |
| `placeholderBg` | `{ "sea", "stone", "accent", "skyline": "village|lagoon|cliff|fjord|cranes|gables|rocks|walls|canal|bridge|hills|bastion" }`. |
| `mapPos` | `{ "portrait": {x,y}, "landscape": {x,y} }` v % obrázku mapy pro danou orientaci. |

Úroveň má povinné klíče `grid`, `cars`, `berths`, volitelné `gates`, `switches`, `tarps`, `ice`, a metadata `tier`, `seed`, `metrics` (P, K, počet řešení, cílová obsazenost) a `concessions` (seznam použitých ústupků, viz níže) zapsaná generátorem. Klíč úrovně v profilu a v `sourceId` je `<portId>:<číslo 1–20>`. Pořadové číslo úrovně v kampani (zobrazené hráči a použité v seedech) je `(indexPřístavu − 1) × 20 + číslo`, `indexPřístavu` počítá od 1. `campaign.json` se smí jen prodlužovat na konci, existující přístavy se nepřesouvají ani nemažou, takže pořadová čísla jsou stálá.

| Pole | Tvar a omezení |
|---|---|
| `grid` | `[width,height]`, celá čísla 2–6. |
| `cars` | Neprázdné pole `[x,y,dir,color,size]`. Souřadnice jsou v mřížce, žádné dvě entity nesdílejí pole. `dir` je `N,E,S,W`, `color` je jeden z `R,B,Y,G,O,V,P,T,W,K` podle tabulky §9, `size` je 1/2. ID je index od 0. |
| `berths` | Přesně 2 seznamy, každý obsahuje 0–7 položek ve tvaru `[color,capacity]` nebo `[color,capacity,pair]`. Dohromady nejvýše 14 lodí. Kapacita je celočíselná 1–4. Kód dvojice je 1–4 velká písmena A–Z, přesně jednou na každém molu. Součet velikostí aut podle každé barvy zvlášť přesně odpovídá kapacitě lodí téže barvy, včetně barev přítomných jen na jednom molu (u úrovně s `tide` platí pravidlo z řádku `tide`). |
| `gates` | Pole `[x,y,berth,openParity]`, v mřížce, `berth` a `openParity` jsou 0/1. Vlastní pole je jedinečné a bez vozidla. |
| `switches` | Objekt, jehož klíč je ID existujícího auta zapsané desítkově a hodnota je index mola 0/1. |
| `tarps` | Pole ID aut pod plachtou, nejvýš 6. Auto, které má volný výjezd už na začátku, plachtu mít nesmí. |
| `ice` | Objekt ID auta → 1–3 odjezdy, nejvýš 4 auta. Součet hodnoty nesmí přesáhnout počet lodí v rozpisech. |
| `tide` | `{ "period": 2 nebo 3 }`. Jen s ním smí lodě v `berths` mít 4. prvek `lowCapacity` (`[color, capacity, pair nebo null, lowCapacity]`), 1 ≤ lowCapacity < capacity, rozdíl 1–2. Pro každou barvu musí součet velikostí aut ležet mezi součtem nejmenších a největších možných kapacit jejích lodí; přesnou shodu na výherní cestě ověří řešič. |
| `oneway` | Pole `[x,y,dir]`, nejvýš 4. Pole je prázdné, bez závory a jedinečné. |

Prvních 10 pevných úrovní a výuky 21, 41, 61 a 81 jsou v [PROTOTYPE.md](PROTOTYPE.md#data-úrovní). Ostatní úrovně vzniknou generátorem. Pevná je i těžká úroveň 405 (Barcelona 5): žádný kandidát generátoru nesplnil pásmo těžké úrovně s působením všech jednosměrek, proto je ručně upravená v `tools/generator/fixed.ts` a certifikuje se jako každá těžká úroveň (pásmo, 3–4 jednosměrky, působení každého prvku). Barvy se přidávají v pořadí tabulky v §9. Každá úroveň obsahuje přesně předepsaný počet různých barev na autech i v souhrnu obou rozpisů.

### 24 přístavů

| # | Úrovně | Přístav | Barvy relax / běžná / těžká | Mechaniky (nová tučně) | Pásma |
|---:|---|---|---|---|---|
| 1 | 1–20 | Rovinj, Chorvatsko | 5 / 5 / 5 | **dva jízdní řády** | p1 |
| 2 | 21–40 | Split, Chorvatsko | 5 / 6 / 6 | **dodávka ×2** | early |
| 3 | 41–60 | Kotor, Černá Hora | 6 / 7 / 7 | ×2, **závory** | early |
| 4 | 61–80 | Benátky, Itálie | 7 / 8 / 8 | ×2, závory, **směrovky** | mid |
| 5 | 81–100 | Athinios, Santorini | 8 / 9 / 10 | ×2, závory, směrovky, **dvojice** | mid |
| 6 | 101–120 | Istanbul, Turecko | 8 / 9 / 10 | ×2, závory, dvojice | mid |
| 7 | 121–140 | Geiranger, Norsko | 8 / 9 / 10 | ×2, směrovky, dvojice | mid |
| 8 | 141–160 | Hamburk, Německo | 8 / 9 / 10 | ×2, závory, směrovky, dvojice | mid |
| 9 | 161–180 | Kodaň, Dánsko | 8 / 9 / 10 | ×2, směrovky, **plachta** | mid |
| 10 | 181–200 | Stockholm, Švédsko | 8 / 9 / 10 | ×2, závory, plachta | mid |
| 11 | 201–220 | Helsinky, Finsko | 8 / 9 / 10 | směrovky, dvojice, plachta | mid |
| 12 | 221–240 | Tallinn, Estonsko | 8 / 9 / 10 | ×2, směrovky, **led** | mid |
| 13 | 241–260 | Gdaňsk, Polsko | 8 / 9 / 10 | směrovky, plachta, led | late |
| 14 | 261–280 | Amsterdam, Nizozemsko | 9 / 9 / 10 | ×2, led, **příliv a odliv** | late |
| 15 | 281–300 | Dover, Velká Británie | 9 / 9 / 10 | závory, dvojice, příliv | late |
| 16 | 301–320 | Dublin, Irsko | 9 / 9 / 10 | ×2, plachta, led, příliv | late |
| 17 | 321–340 | Honfleur, Francie | 9 / 9 / 10 | směrovky, závory, plachta, příliv | late |
| 18 | 341–360 | Porto, Portugalsko | 9 / 9 / 10 | ×2, dvojice, plachta, příliv | late |
| 19 | 361–380 | Lisabon, Portugalsko | 9 / 10 / 10 | směrovky, závory, led, příliv | late |
| 20 | 381–400 | Gibraltar | 9 / 10 / 10 | ×2, závory, dvojice, led | late |
| 21 | 401–420 | Barcelona, Španělsko | 9 / 10 / 10 | závory, plachta, směrovky (pomocně), **jednosměrky** | late |
| 22 | 421–440 | Marseille, Francie | 9 / 10 / 10 | ×2, dvojice, směrovky, příliv, jednosměrky | late |
| 23 | 441–460 | Neapol, Itálie | 9 / 10 / 10 | směrovky, plachta, led, jednosměrky | late |
| 24 | 461–480 | Valletta, Malta | 9 / 10 / 10 | všech 8 | late |

Úroveň s jednosměrkou má vždy aspoň 1 auto se směrovkou a každá jednosměrka leží na jeho cestě (směrovka se u ní nepočítá do počtu druhů k). Výuka jednosměrky 401 je pevná úroveň s 1 jednosměrkou a 1 směrovkou.

**Výběr mechanik pro úroveň** (deterministicky, seedem úrovně). Dodávka se řídí zvlášť a do počtu druhů se nepočítá. Ostatní mechaniky přístavu (bez `vans`) seřaď podle pořadí v `port.json`, zamíchej Fisher–Yates se seedem kandidáta a vezmi prvních k: výuka k = 1 a je to vždy `newMechanic` (ve Splitu, kde je `newMechanic` dodávka, je k = 0 a výuku obstará 1 dodávka podle tabulky); oddech k = 1; běžná k = min(2, počet); těžká a finále k = min(3, počet). Má-li přístav `newMechanic`, je mezi vybranými vždy (nahradí poslední vybranou). Kombinovaný přístav nemá výuku, jeho pozice 1 je oddech.

| Mechanika | Výuka | Oddech | Běžná | Těžká, finále |
|---|---|---|---|---|
| Dodávka ×2 (je-li v přístavu) | 1 | 1 | 1–2 | 2–3 |
| Závory | 1 | 1 | 1–2 | 2 |
| Směrovky | 1 | 1 | 1–2 | 2–3 |
| Dvojice | 1 | 1 | 1 | 1–2 |
| Plachty | 2 | 2 | 2–4 | 4–6 |
| Led (hodnota 1–3) | 1 | 1 | 1–2 | 2–4 |
| Příliv: přílivové lodě (`period` 2 nebo 3 seedem) | 1 | 1 | 1–2 | 2–3 |
| Jednosměrky | 1 | 1–2 | 2–3 | 3–4 |

Rozsah se volí seedem rovnoměrně. Dodávky: vyber seedem různé lodě s kapacitou ≥ 2 a v každé nahraď 2 jednotková auta její barvy jednou dodávkou. Kapacity lodí se volí rovnoměrně 1–4 a pak se upraví tak, aby počet aut padl do pásma tieru.

### Vlnovitá obtížnost

Každý přístav má stejný rytmus 20 pozic. Po těžké úrovni následují vždy 2 oddechové (u 15 a 19 jedna, protože kapitola končí finále).

```text
pozice: 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20
tier:   V* O  B  B  T  O  O  B  B  T  O  O  B  B  T  O  B  B  B  F
V = výuka (jen přístavy s novou mechanikou, jinak O), O = oddech, B = běžná, T = těžká, F = finále
```

Přístav 1 má výuky na pozicích 1 a 2 (pevné úrovně 1–2), pozice 3–4 jsou běžné podle prototypu.

| Pásmo | Výuka | Oddech | Běžná | Těžká | Finále |
|---|---|---|---|---|---|
| p1 (Rovinj) | K = 0, P = 1, 5–9 aut | K 1–2, P 0,30–0,85, 7–12 aut | K 1–4, P 0,14–0,75, 7–16 aut | K ≥ 3, P 0,01–0,20, 10–16 aut | jako těžká |
| early (2–3) | K = 0, P = 1, 6–10 aut | K 1–2, P 0,35–0,85, 8–14 aut | K 1–6, P 0,06–0,72, 8–18 aut | K ≥ 3, P 0,002–0,16, 12–20 aut | K ≥ 4, P ≤ 0,10 |
| mid (4–12) | K = 0, P = 1, 8–12 aut | K 1–3, P 0,30–0,80, 10–16 aut | K 1–8, P 0,02–0,72, 10–20 aut | K ≥ 3, P 0,002–0,16, 12–20 aut | K ≥ 4, P ≤ 0,10 |
| late (13–24) | K = 0, P = 1, 10–14 aut (Amsterdam, Barcelona) | K 1–3, P 0,25–0,75, 10–18 aut | K 2–8, P 0,02–0,55, 12–20 aut | K ≥ 4, P 0,001–0,12, 14–20 aut | K ≥ 5, P ≤ 0,06 |

Platné hodnoty pásem a počtů prvků mechanik jsou v `src/content/bands.json`; odchylky od tabulek v tomto oddílu viz `docs/decisions/LOG.md` (4. 12. 2026).

Pevné úrovně 1–10 a výuky 21, 41, 61, 81 z PROTOTYPE.md pásmům svých pozic odpovídají (ověřeno 3. 12. 2026: úroveň 7 jako oddech má P 0,337 a K 1). Intervaly jsou včetně hranic. Každá úroveň kromě výuky má aspoň 1 rizikové rozhodnutí, takže jde prohrát i oddechová úroveň. Výuka má aspoň 1 řešení, ostatní běžné a oddechové aspoň 2, těžké a finále aspoň 1. Pásma jsou v `src/content/bands.json`, aby šla ladit bez kódu.

### Měření a výběr

- Řešič prochází stavový graf od začátku bez pomůcek. Klíč zahrnuje ID vozidel zbývajících na mřížce, pořadí ID ve frontě, dva indexy rozpisů a obsazené jednotky palub. Barva je vlastnost vozidla či lodě. Používej všech deset ID barev, bez čtyřbarevných předpokladů nebo slučování podobných odstínů. Závoru, šipku, led a fázi moře lze dopočítat z indexů mol, plachta pravidla nemění, jednosměrka je statická. U úrovně s `tide` klíč navíc obsahuje kapacitu obou aktivních lodí, protože závisí na okamžiku připlutí. Hrany posouvají právě 1 auto z mřížky, graf je acyklický. Počet výherních pořadí počítej přesně pomocí memoizace a BigInt. Minimum tahů je u každé výhry počet aut. 0 výherních pořadí znamená odmítnutí.
- **P** je přesná pravděpodobnost výhry při rovnoměrné náhodné volbě z aktuálně legálních výjezdů. **K** je minimální počet navštívených rizikových stavů v libovolném výherním řešení. Stav je rizikový, pokud existuje legální tah, po kterém žádné řešení bez pomůcek nezbývá. Hodnoty P a K jsou indikátory obtížnosti; potvrď je lidským testem.
- **Generátor** je vývojový nástroj (`npm run levels:generate -- --port <id>`), kampaň se hráči nemění. Pro číslo úrovně a kandidáta použij xorshift32 s nenulovým počátečním seedem `(20261126 + levelNumber * 65537 + candidateIndex) >>> 0`, `candidateIndex` 0–9999. Parametry (barvy, mechaniky, pásmo, tier) bere jen z `port.json` a `bands.json`. Pro C barev vyber nejprve C odjezdů, po jednom pro každou barvu. Přidej 0–4 další odjezdy s opakovanou barvou, celkem nejvýše 14. Rozděl je seedovaně mezi dvě mola s nejvýše 7 loděmi na každém a alespoň 1 lodí na každém. Nastav kapacity a případné dvojice. Rozděl každou kapacitu na jednotková auta a po zavedení i auta velikosti 2. Pomocí Fisher–Yates rozmísti vozidla a směry, přidej prvky mechanik do limitů výše. Po překročení 250 000 memoizovaných stavů odmítni kandidáta. Vezmi první kandidát v pásmu. Když žádný z 10 000 neprojde, generátor použije ústupky v tomto pořadí a po každém zkusí znovu: (1) kandidáti 10 000–49 999; (2) u oddechu a běžné o 1 barvu méně; (3) rozšíření mezí P o 0,05 na každou stranu (dolní mez nejméně 0,001), nejvýš dvakrát; (4) k o 1 menší (ne pod 1 a ne u výuky). Použité ústupky se zapíšou do metadat úrovně a souhrnně do `docs/decisions/LOG.md`. Když neprojde ani po všech ústupcích, generátor skončí chybou s číslem úrovně.
- **Pilotní generování** je první krok stavby obsahu: přístavy 1, 9 a 24 ve všech tierech. Report uvede pro každou úroveň počet zkoušených kandidátů a ústupky. Když víc než 3 úrovně jednoho přístavu potřebují ústupek 3 nebo 4, uprav `bands.json` pro jeho pásmo a zapiš to do `LOG.md` dřív, než se generuje zbytek. Generátor nezapisuje úrovně z `PROTOTYPE.md`, ty jsou pevné.
- Mechanika musí v úrovni opravdu působit. Pro dodávku, závoru, směrovku, dvojici, led, příliv a jednosměrku: na alespoň jedné výherní cestě ovlivní legální výjezdy, obsazenost nebo okamžik odjezdu oproti stejné úrovni bez ní. Plachta pravidla nemění, proto má vlastní kritérium. Ukázková výherní cesta je první výherní pořadí v lexikografickém pořadí ID. Ve výuce stačí, že je na ní aspoň jedno auto pod plachtou aspoň 1 tah zakryté a během cesty se odkryje. V ostatních tierech musí na ukázkové cestě existovat rizikový stav, v němž je auto X ještě zakryté, a auto Y jiné barvy na mřížce takové, že po prohození barev X a Y (součty barev zůstanou zachované) se změní množina bezpečných tahů tohoto stavu. Bezpečný tah je legální tah, po kterém zbývá aspoň jedno řešení bez pomůcek. Kandidáta, kde některý prvek kritérium nesplní, odmítni. Tutéž úroveň se stejnými parametry a seedem vygeneruj v testu dvakrát a porovnej serializaci.
- Standard má 5 čekacích míst ve všech přístavech. Přijmi jen kandidáta, který má výherní cestu s nejvýše 4 obsazenými místy po ustálení každého tahu, a je tedy řešitelný bez boosteru.
- Stejný hlavolam po výměně barev nebo zrcadlení mřížky neopakuj v celé kampani (kanonický otisk úrovně po normalizaci barev a 8 symetrií mřížky musí být jedinečný).
- **Certifikace v CI.** `npm run levels:verify` načte všech 300 uložených úrovní, přepočítá P, K, počet řešení a cílovou obsazenost a porovná je s metadaty a pásmem svého tieru po uplatnění ústupků zapsaných v `concessions` úrovně (počet barev, meze P, k). Ústupky 1 a 4 kontrolu nemění, 2 a 3 ji upraví přesně o zapsanou hodnotu; report vypíše všechny úrovně s ústupky. Neshoda nebo nová úroveň mimo pásmo shodí CI. Report (`tools/report/levels.md`) vypíše všechny úrovně s metrikami a průběh P podle čísla úrovně, aby šla vlna vidět.

## 6. Učení hry

- **1. Směr a paluba.** Na začátku pulzuje průjezdné modré auto. Přes ramínko šipky ukaž krátkou trasu k okraji, při pohybu bodovou stopu ke slotu a k lodi. První loď odpluje po zaplnění. Hráč může zvolit kterékoliv platné auto, značka se potom přesune na další demonstraci.
- **2. Fronta a příští loď.** Řádek pulzuje při prvním čekajícím autě. Pokud se jeho barva shoduje s jednou z viditelných příštích lodí, propoj auto s touto kartou krátkou světelnou stopou. Je-li odpovídající loď až dál, zvýrazni tlačítko Rozpis. Po připlutí vhodné lodě se čekající auto naloží samo. Ukázkový tip „Příští trajekt“ zmizí po odplutí lodi, po 3 s nebo po interakci. Při zahájení jsou obě lodě modré. Značky drží pořadí mol a krátký tip „Napřed levá loď“ ukáže, proč může pravá modrá čekat. Při prvním souběhu trajektů stejné barvy od úrovně 3 se stejný tip jednou připomene. Tip neblokuje volbu.
- **3. První volba.** Oba jízdní řády zůstávají vidět, žádný tah se nezvýrazňuje. Jakmile po tahu zbývá poslední volný slot, jeho obrys změní tvar a čítač ukáže „1 volné místo“. Jednorázová výuková značka jen při prvním takovém stavu.
- **Výuka přílivu (181) a jednosměrek (241)** vzniká stejně. Příliv: ukazatel moře pulzuje při první změně fáze a tip „Za odlivu se vejde méně aut“. Jednosměrka: tip „Jen ve směru šipky“ a pruh pulzuje, když se o něj auto zastaví.
- **Výuka plachty (101) a ledu (141)** vzniká generátorem v pásmu výuky s jediným prvkem nové mechaniky. Plachta: krátký tip „Odkryje se, až bude volná cesta“. Led: tip „Roztaje po odjezdech“ a číslo na krunýři pulzuje při každém odjezdu.
- **Meta prvky** se představí jednou, v okamžiku prvního výskytu: série po první výhře v řadě, truhla po úrovni 10, vylepšení po 2. výhře, denní úkoly po úrovni 3, přihlašovací odměna po první výhře úrovně 1. Každé představení je jedno okno s křížkem a jednou větou.
- První lekce další kapitoly zvýrazní nový prvek pulzem a ikonou, výukový popisek má do 5 slov v každém jazyce. Opakování úrovně zobrazí značky znovu. S omezeným pohybem použij stálé zvýraznění.

## 7. Skóre a odměny

Všechna čísla této sekce jsou v `src/content/economy.json`, kód je čte a nesmí je mít natvrdo. Částky v mincích označené „× F“ se násobí přístavním koeficientem `F = 1 + 0,08 × (indexPřístavu − 1)` (Rovinj 1,00, Valletta 2,84; koeficient je v `economy.json` a ladí se simulací) a zaokrouhlují na nejbližších 5 mincí. U úrovní a vylepšení platí přístav úrovně, u truhel, úkolů a přihlášení nejvyšší odemčený přístav v okamžiku vzniku odměny. Pomůcky se nenásobí.

### Udělování odměn

Každá odměna je `grant`: `{ coins, boosters: {undo, shuffle, space}, skins[], vehicles[], entitlements[] }` s jedinečným `sourceId` (např. `level:venice:17`, `chest:stars:4`, `chest:port:venice:10`, `login:2026-12-03`, `task:2026-12-03:B`, `weekly:2026-W49`, `stamp:gold:venice`, `offer:starter:<transakce>`). Jediná funkce `applyGrant(profile, grant, sourceId)` ji připíše v jedné transakci profilu a `sourceId` zapíše do `claimed`. Druhé připsání stejného `sourceId` nic nezmění. Stejnou cestou později půjdou placené položky (§12), proto je tu i `entitlements`.

### Mince a hvězdy za úroveň

- První výhra úrovně dává podle tieru (§5): výuka a oddech 20 × F, běžná 25 × F, těžká 40 × F, finále 60 × F. Každá nově získaná hvězda nad první přidá 5 × F. Platí `bonus = 5F × (max(0, novéMaximum − 1) − max(0, staréMaximum − 1))`. Opakování se stejným hodnocením dá 0 mincí.
- **1 hvězda** za výhru. **2 hvězdy** za výhru bez boosteru. **3 hvězdy** za výhru bez boosteru a s nejnižším dosažitelným maximem obsazenosti fronty po ustálení tahu. Cíl určí solver, je vidět před prvním výjezdem. Dárkové kusy ze série se za booster nepočítají, ani pro úkol „bez boosteru“. Hvězdy jsou rekord úrovně, sčítají se do celkového a přístavního součtu a neutrácí se.
- Nový profil má 0 mincí, 2 Zpět, 1 Zamíchat a 0 +1 místo. Ceny 25, 45 a 60 mincí. Výhry odemykají úrovně lineárně, postup nikdy nepodmiňuje nákup.

### Série výher

- Profil drží `streak` (celé číslo ≥ 0). Každá výhra ho zvýší o 1. Na 0 ho vrátí pokus, který skončí bez výhry: prohra, kterou hráč uzavře volbou Zkusit znovu, Na úvod, Mapa nebo křížkem, restart rozehraného pokusu (aspoň 1 přijatý výjezd) a opuštění rozehraného pokusu. Pokračování po prohře přes +1 místo sérii zachová, pokud pak hráč vyhraje. Zavření stránky uprostřed pokusu se při příštím startu vyhodnotí jako opuštění.
- Stupeň série určuje dárek do další úrovně: `streak` 1 → 1 dárkové Zpět, 2 → 2 dárková Zpět, 3 a víc → 2 dárková Zpět a 1 dárkové Zamíchat. Dárky platí jen pro nejbližší pokus a nevyužité propadají.
- Ukazatel série (3 kotvy, plné podle stupně) je na výsledku výhry, na začátku úrovně u tlačítek pomůcek a na úvodu. Okno prohry ukáže, co hráč ztratí („Série 3 se ztratí“), a nabídne pokračování za video, pokud je použitelné (§3).

### Truhly

| Truhla | Kdy | Obsah |
|---|---|---|
| Hvězdná | Při každých dalších 25 hvězdách celkem (25, 50, 75 … bez horní meze) | 50 × F mincí a 1 Zpět; každá 4. navíc 1 +1 místo |
| Přístavní | Při první výhře 10. a 20. úrovně každého přístavu | 100 × F mincí a 1 Zamíchat; po 20. úrovni navíc 1 +1 místo |
| Týdenní | Splněná týdenní výzva | 300 × F mincí, 2 Zamíchat, 2 +1 místo |

Truhla vzniká v transakci výhry nebo splnění jako nevyzvednutá položka profilu se svým `sourceId`. Na výsledku úrovně se ukáže zavřená. Klepnutí ji otevře (600 ms, víko a rozlet mincí) a ukáže obsah s tlačítky „Vzít / Collect“ a „Zdvojit za video / Double (video)“. Zdvojení zdvojí celý obsah, jednou za truhlu. Zavření křížkem obsah připíše bez zdvojení. Nevyzvednuté truhly (např. po zavření stránky) jsou vidět na úvodu s počtem a otevřou se stejně. Víc truhel naráz se otevírá postupně.

### 7denní přihlašovací odměna

Funkce se odemkne první výhrou úrovně 1; den 1 se vyplatí hned po návratu na úvod. Pak při prvním zobrazení úvodu v novém UTC dni (pozdějším než `lastLoginClaimDay`) se ukáže okno 7 dní s aktuálním dnem. Pořadí oken na úvodu: přihlašovací odměna, nevyzvednuté truhly, okna odemčení. Ve hře se tato okna neotevírají. Vynechaný den cyklus nemaže, další návštěva dá další den v pořadí. Po 7. dni začne cyklus od 1.

| Den | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Odměna | 30 × F | 2 Zpět | 50 × F | 1 Zamíchat | 80 × F | 1 +1 místo | 150 × F a 1 Zamíchat; v prvním cyklu navíc trajekt „Kapitánský / Captain's“ |

„Vzít“ připíše odměnu, „Zdvojit za video“ ji jednou zdvojí (vzhled trajektu se nezdvojuje). Hodiny vrácené zpět nic nepřipíšou. Okno se ukáže jen jednou za den, odměna se při zavření křížkem připíše také.

### 3 denní úkoly

Odemknou se první výhrou úrovně 3. Každý UTC den se vyberou 3 úkoly, jeden z každého slotu, indexem `xorshift32(20261126 + dayNumber * 7 + slot) mod 3`, kde `dayNumber` je počet dní od 1. 1. 1970 UTC.

| Slot | Odměna | Úkoly (jeden se vybere) |
|---|---|---|
| A | 25 × F | Vyhraj 3 různé úrovně · Naloď 30 aut · Pošli 8 trajektů |
| B | 40 × F | Vyhraj úroveň bez boosteru · Získej 6 hvězd ve výhrách · Vyhraj 2 úrovně za sebou |
| C | 60 × F | Získej 3 hvězdy v jedné úrovni · Vyhraj těžkou úroveň nebo finále · Vyhraj 5 úrovní |

„Vyhraj N úrovní“, „Vyhraj těžkou“ a „Získej hvězdy“ počítají všechny výhry toho dne včetně opakovaných. Do „3 různé“ se opakovaná výhra stejné úrovně nepočítá. „2 za sebou“ je splněno, když série (§7) během dne dvakrát po sobě vzroste bez přerušení. Auta a trajekty se započítají až při výhře pokusu (počet aut a lodí úrovně), ne při jednotlivých odjezdech, aby nešly nafarmit přes Zpět. Počítá se datum UTC v okamžiku uložení výhry. Profil uchovává nejvyšší pozorovaný UTC den, postup a výplatní příznak každého slotu. Novější den vytvoří čistou sadu, starší datum postup nezvyšuje. Odměna se připíše automaticky jednou za slot a den (`task:<datum>:<slot>`). Výsledek úrovně vypíše splněné úkoly a částky.

### Týdenní výzva

Odemkne se první výhrou úrovně 10. Týden je ISO týden v UTC (od pondělí). Výzva se vybere `xorshift32(20261126 + isoWeekNumber * 53 + isoYear) mod 5` z: Vyhraj 25 úrovní · Získej 50 hvězd ve výhrách · Pošli 120 trajektů (počítá se při výhře) · Vyhraj 6 těžkých úrovní nebo finále · Splň 12 denních úkolů. Splnění vytvoří týdenní truhlu. Na úvodu je vstup s postupem a zbývajícími dny.

### Sbírky

**Flotila (vzhledy trajektů).** Výchozí vzhled, 15 přístavních vzhledů a jejich 15 zlatých variant, Kapitánský z přihlášení a 1 skrytý vzhled „Zlatá linka / Gold Line“ pro budoucí startovací balíček (§12, v první verzi nezobrazený). Přístavní vzhled se odemkne automaticky při 45 hvězdách v přístavu, nebo ho lze po první výhře v přístavu koupit za 250 × F. Mince z nákupu se po dosažení prahu nevracejí. Každý přístavní vzhled má také **zlatou variantu** (zlaté lemy, vlajky a ornament, `ferrySkin.gold` v `port.json`), jen za mince: 600 × F, dostupná po razítku přístavu a odemčení základního vzhledu. Je to dlouhodobý cíl pro hráče, kterým zbývají mince. Volba je společná pro obě lodě a projeví se od příštího startu úrovně. Skin mění trup, nástavbu a ornament. Hratelná barevná rampa, symbol, kapacita, značka mola, párové označení a interakční obrys mají u všech skinů stejnou polohu a barvy.

**Lodní deník (razítka).** 15 stránek v pořadí trasy. Každá má razítko přístavu (po 20 prvních výhrách v přístavu) a zlaté razítko (všech 60 hvězd v přístavu, jednorázově 100 × F mincí). Odemčení další kapitoly, razítko a odměna za výhru se uloží spolu.

**Vozidla.** Výchozí typy: osobní auto (velikost 1) a dodávka (velikost 2). Další typy se odemknou počtem razítek přístavů: 3 razítka → karavan (velikost 1), 6 → autobus (velikost 2), 9 → kamion (velikost 2). Odemčení ukáže okno s náhledem a vozidlo v deníku. V záložce Vozidla jde každý odemčený typ zapnout nebo vypnout, výchozí typy vypnout nejdou. Ve hře se typ vozidla volí deterministicky: ze zapnutých typů jeho velikosti seřazených podle pořadí odemčení vezmi index `(levelId * 31 + carId) mod počet`. Typ je čistě vzhled: stejné pole v mřížce, stejná barevná nášivka, šipka, symbol i značka ×2, stejná místa ve frontě a na palubě. Úvodní scéna a mapa používají odemčené typy také.

### Šest vylepšení každého přístavu

Kupují se po řadě. Podmínka: cena v peněžence, předchozí vylepšení a předepsaný počet prvních výher v přístavu. Nekoupená vylepšení starších přístavů zůstávají dostupná. Potvrzená koupě promítne překryv ihned do obrazovky Můj přístav a do herní kulisy tohoto přístavu. Každý krok mění tvar nebo doplňky, nejen barvu. Vylepšení jsou kosmetická.

| Krok | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Cena × F | 100 | 130 | 160 | 190 | 220 | 260 |
| Výher v přístavu nejméně | 2 | 5 | 8 | 11 | 14 | 17 |

| Přístav | Vylepšení 1–6 v pořadí nákupu |
|---|---|
| Rovinj | Květináče na nábřeží, kavárenská terasa, dřevěné zábradlí, výložníky mola, plachetnice u břehu, rozsvícený maják |
| Benátky | Pruhové vyvazovací kůly, markýza kavárny, lavičky u kanálu, zpevněné molo, gondola, sváteční osvětlení |
| Athinios | Květináče na schodech, modré okenice, stíněná terasa, kamenné schodiště, člun s modrým pruhem, světla majáku |
| Geiranger | Dřevěné lavičky, barvený kiosk, zábradlí vyhlídky, plovoucí molo, vyhlídkový člun, večerní lucerny |
| Hamburk | Pruhové sloupky, přístavní kavárna, vyhlídková lávka, překladiště kontejnerů, remorkér, osvětlený jeřáb |
| Kodaň | Lavičky u kanálu, stánek s párky, kolové stojany, dřevěná loď s plachtou, girlandy, plynové lampy |
| Stockholm | Žulové schody, vlajky, kiosek se zmrzlinou, dřevěné molo, parníček, lucerny na skalách |
| Tallinn | Sněhové lucerny, trh se svařákem, opravená hradba, lodní zvon, ledoborec, světla na věžích |
| Gdaňsk | Květinové truhlíky, stánek s jantarem, opravený dřevěný jeřáb, sudy na nábřeží, koga s plachtou, lucerny |
| Amsterdam | Kola u zábradlí, květinový stánek, hausbót, most s lampami, kanálová loď, světelné řetězy |
| Porto | Azulejo lavička, vinný sklep, slunečníky, dřevěný přístavek, loď rabelo, osvětlený most |
| Lisabon | Dlážděný chodník, kavárna s pastéis, tramvajová zastávka, palmy, plachetnice, vyhlídková světla |
| Barcelona | Palmy, stánek s churros, mozaiková lavička, jachetní molo, katamarán, ohňostrojová světla |
| Marseille | Rybí trh, kavárna s pastisem, lavičky, opravené molo, rybářský člun, světla pevnosti |
| Valletta | Barevné balkony, kavárna, dělová bašta, výtah na hradby, loďka luzzu, slavnostní ohňostroj |
| Split | Kamenné lavičky na Rivě, kavárna pod palmami, zábradlí promenády, rozšířené molo, tradiční gajeta, osvětlení paláce |
| Kotor | Květináče u hradeb, konoba s pergolou, kamenné schody, opravené molo, rybářská loďka, světla na hradbách |
| Istanbul | Stánek se simitem, čajovna, lavičky u Bosporu, molo pro vapur, výletní vapur, osvětlení minaretů |
| Helsinky | Tržní stánky, kavárna na nábřeží, lavičky na esplanádě, dřevěné molo, ledoborec, světla katedrály |
| Dover | Lavičky na promenádě, stánek s fish & chips, zábradlí útesů, opravené molo, záchranný člun, maják na útesech |
| Dublin | Pouliční lampy, hospoda s terasou, květinové truhlíky, opravené nábřeží, rybářský trawler, osvětlený most |
| Honfleur | Květináče u přístavu, crêperie, malířské stojany, dřevěné molo, plachetnice, světla na nábřeží |
| Gibraltar | Palmy, stánek s pomeranči, lavičky s výhledem, jachetní molo, výletní loď za delfíny, světla na Skále |
| Neapol | Stánek s pizzou, kavárna s espressem, lavičky na nábřeží, opravené molo, rybářský člun gozzo, světla pevnosti |

### Bilance ekonomiky

Tabulka níže pochází ze simulace 15 přístavů. S 24 přístavy platí kritérium §15 bod 7 nad skutečným `economy.json` a kampaní; výsledek nové simulace je v `docs/decisions/LOG.md`.

Simulace 300 úrovní (skript v [PROTOTYPE.md](PROTOTYPE.md#ekonomika)). Příjem: mince za úrovně, truhly, 3 denní úkoly, přihlášení a týdenní výzva. Výdaje: vylepšení, pak vzhled přístavu (u profilu se 3 hvězdami zdarma za 45 hvězd), zlatý vzhled, pomůcky. Hráč kupuje, jakmile splní podmínku a má mince.

| Profil hráče | Nákupů za 300 úrovní | Průměr / nejdelší mezera mezi nákupy (úrovně) | Zůstatek na konci přístavu 1 / 5 / 10 / 15 |
|---|---:|---|---|
| Běžný: 12 úrovní denně, 2 hvězdy, 1 pomůcka za 40 mincí na 4 úrovně | 94 | 3,2 / 6 | 115 / 130 / 410 / 410 |
| Bez pomůcek, 1 hvězda | 94 | 3,2 / 6 | 165 / 90 / 260 / 340 |
| Pomůcky na každé 2. úrovni, 1 hvězda | 78 | 3,9 / 7 | 175 / 30 / 110 / 230 |
| Pečlivý: 6 úrovní denně, 3 hvězdy, bez pomůcek | 117 | 2,5 / 5 | 10 / 175 / 35 / 955 (nejvyšší zůstatek kdykoli 2 350) |

Typický hráč tedy dostane nebo koupí něco zhruba každé 3 úrovně a zůstatek drží pod cenou další položky: pořád šetří. Vylepšení přístavu jsou hlavní výdaj (1 060 × F za přístav), vzhled trajektu 250 × F a zlatý vzhled 600 × F jsou cíle navíc. Bez zlatých vzhledů by pečlivý hráč se 3 hvězdami nahromadil až 6 575 mincí; se zlatými má pořád na co šetřit. Běžný hráč zlaté vzhledy kupuje jen výjimečně, jsou pro něj dlouhodobý cíl. Zdvojení truhly za video a zlatá razítka simulace nezapočítává, jsou bonusem nad rámec.

## 8. Pocit ze hry

| Událost | Animace | Zvuk | Vibrace při povolení |
|---|---|---|---|
| Výjezd a příjezd na čekací místo | 260 ms, ease-out, po přímé dráze k okraji a spojkou do slotu | Tlumený rozjezd | — |
| Nalodění | 180 ms, ease-in-out, posun po rampě | Dřevěné klapnutí | — |
| Odjezd a příjezd lodě | 420 ms, ease-in-out, příď a pěna, krátký překryv lodí na stejném molu | Lodní tón na odjezd | 18 ms jednou za tah |
| Více akcí po jednom klepnutí | První 2 odjezdy v plné délce, další dílčí akce zrychlit tak, aby sekvence trvala nejvýš 1 800 ms. U souběžných odjezdů s dvojicí animovat obě lodě zároveň. | Nejvýš 2 lodní tóny za tah | — |
| Špatné klepnutí / plná fronta | 140 ms obrys příčiny / 240 ms zvýraznění červeným obrysem a symbolem | Tlumené klepnutí / hlubší dvojtón | 22 ms jen při prohře |
| Výhra a změna přístavu | 500 ms hvězdy / 1 200 ms cesta lodi po mapě | 3 klidné tóny | 30 ms |
| Nákup vylepšení | 300 ms zvýraznění nové části | Jeden měkký tón | — |
| Série výher roste / se ztratí | 320 ms naplnění kotvy s pružným překmitem / 400 ms kotva zešedne a klesne | Stoupající dvojtón / tlumený tón | — |
| Otevření truhly | 600 ms víko, pak rozlet mincí do počítadla 700 ms, počítadlo napočítá do 800 ms | Cinkání mincí | 20 ms |
| Razítko, nový trajekt nebo vozidlo | 450 ms dopad razítka s mírnou rotací / 500 ms otočka náhledu | Razítko: tupé ťuknutí, odemčení: třízvuk | 25 ms |
| Změna přílivu / odlivu | 500 ms posun hladiny u mol a výměna ikony ukazatele | Tiché šplouchnutí | — |
| Odhalení plachty / prasknutí ledu | 240 ms sjetí plachty / 300 ms rozpad krunýře na 6 střepů | Šustnutí / křupnutí | — |

Při `prefers-reduced-motion` vyměň pohyb a blikání za okamžitou změnu nebo ztlumený přechod do 100 ms. Veškerá pravidla, časy a polohy po ustálení jsou shodné.

## 9. Vizuální styl

Vycházej z [předlohy](reference/pristav-uroven.png). Sluncem ohřátý kámen, tyrkysové moře, živě zbarvená auta, dvě rampy a výrazná plocha čekání. Přístav má jednu statickou obrázkovou kulisu na kapitolu. Ve zkušební verzi stačí kresba jednoduchých tvarů v barvách místa. Později lze kulisu vyměnit za dodaný obrázek se stejným výřezem. Auta, lodě, rampy, závory, šipky, čekací sloty, pěna a kosmetická vylepšení jsou samostatné vrstvy. Kontrast interaktivní vrstvy zachovej i nad podrobnou kulisou.

- Moře `#137C93`, kámen `#F4E4C8`, terracotta `#B34830`, hlavní panel `#FFF4DD` s textem `#122D37`, tmavé tlačítko `#0A4254` s textem `#FFFFFF`. Běžný text s kontrastem nejméně 4,5:1, grafika nutná k ovládání nejméně 3:1.
- (Zrušeno v1.4, „Symboly barev zrušené“.) Symbol stejného tvaru a stejné barvy je na autě, palubní kartě, příští kartě i v úplném Rozpisu. Na minimálním mobilu je tvar nejméně 14 × 14 CSS px, čára obrysu alespoň 2 px. Každá barevná nášivka má dvojitý světlý a tmavý kontrastní okraj a stálý tvar. Šipku směru, značku ×2 a symbol barvy zobraz v oddělených vizuálních polích. Název barvy je součástí přístupného popisku a v Rozpisu je vidět i textově. Znaménka pro párový odjezd používej jako kód A–Z mimo barevný symbol.

| Pořadí | ID | Barva | Pozadí | Tvar | Barva tvaru |
|---:|---|---|---|---|---|
| 1 | R | Červená | `#B3324A` | Kosočtverec | `#FFFFFF` |
| 2 | B | Modrá | `#245DBB` | Kruh | `#FFFFFF` |
| 3 | Y | Žlutá | `#F2CE3C` | Trojúhelník | `#101923` |
| 4 | G | Zelená | `#2F803B` | Čtverec | `#FFFFFF` |
| 5 | O | Oranžová | `#F0802B` | Kříž | `#101923` |
| 6 | V | Fialová | `#653B9B` | Pěticípá hvězda | `#FFFFFF` |
| 7 | P | Růžová | `#E878AF` | Srdce | `#101923` |
| 8 | T | Tyrkysová | `#1AB5B0` | Dvě vlny | `#101923` |
| 9 | W | Bílá | `#FAFAF5` | Půlměsíc | `#101923` |
| 10 | K | Antracitová | `#25272E` | Tři svislé pruhy | `#FFFFFF` |

Všechny dvojice symbolu a podkladu mají kontrast alespoň 4,9:1. Bílá i antracitová mají barevnou nášivku se stejným kontrastním ohraničením jako zbytek palety.

- **Plachta a led.** Plachta je šedá `#8A8F98` s tmavým obrysem a bílým „?“ v poli symbolu. Led je světle modrý průsvitný krunýř `#BFE6F5` s 80 % krytím a tmavým číslem `#0A4254` alespoň 14 px. Šipka směru zůstává vidět i pod plachtou a ledem.
- **Typy vozidel.** Osobní auto, karavan, dodávka, autobus, kamion jsou kreslené z jednoduchých tvarů ve stejném pohledu shora/šikmo jako předloha. Karoserie má barvu nášivky, okna, kola a typové prvky (střešní okno karavanu, řada oken autobusu, kabina a návěs kamionu) jsou neutrální. Všechny typy jedné velikosti mají stejný obrys pole a stejné umístění šipky, symbolu a ×2.
- **Kulisa.** Kreslí se přes ni vrstvy hry, proto musí mít volné zóny pro moře s trajekty, rampy, čekací řadu a parkoviště. Přesné zóny pro obě orientace a formát obrázků jsou v [docs/art/PROMPTY.md](../art/PROMPTY.md). Dokud kulisa chybí, hra kreslí zástupnou kulisu z `placeholderBg` v `port.json` (moře, kámen, siluetu města podle typu). **Zarovnání kulisy** je jediné pravidlo: hrana nábřeží v obrázku (na výšku y 40 %, na šířku y 52 %) leží přesně na linii ramp v rozložení. Na výšku je obrázek vodorovně vystředěný, na šířku je svislá hrana nábřeží (x 50 %) na hranici mezi levým sloupcem a mřížkou. Měřítko je nejmenší, při kterém obrázek po tomto posunu pokryje celé okno. Pod hrací prvky hra vloží poloprůhledný podklad, aby kontrast vyhověl i nad detailní kresbou. Vylepšení přístavu mají souřadnice jen ve viditelném středu (na výšku x 15–85 %, v pásu vzdáleného břehu y 0–12 % a ve spodním pásu y 88–100 %; na šířku v horním pásu y 0–10 % a vlevo dole x 0–50 %, y 86–100 %), aby byla vidět i na úzkém telefonu. Ve hře je z nich vidět jen to, co nepřekryjí lišty; to je záměr, hlavní místo pro prohlídku proměny je obrazovka Přístav, která ukáže celou kulisu (`contain`) s vylepšeními, a výsledek výhry, kde lišty zmizí.
- Písmo v UI systémové sans-serif. Logo Georgia Bold se systémovým serif fallbackem. Měřítko písma hlavní akce 20 px, běžného textu alespoň 14 px. Karty 12 px zaoblení, čitelné reliéfní okraje.
- Minimální rozměr 320 × 568 CSS px na výšku, 568 × 320 na šířku. Portrét: lodě nad frontou, mřížka pod ní, spodní lišta pod mřížkou. Landscape s dostatečnou šířkou: mřížka vpravo, mola a fronta vlevo, lišta dostupná dole. Pokud obrazovka v libovolné orientaci výškově nestačí, střední část lze svisle posunout. V úzkém landscape se sloupce složí pod sebe a ovládání nemůže překrývat hrací prvky. Šířka 6 polí po 44 px je 264 px. Na 320 px se vejde včetně mezer 4 px a rezervy pro okraje. Respektuj bezpečné okraje obrazovky, při zvětšení by se měly oblasti přeskupit bez zmenšení cílů.

```text
PORTRÉT · HRA                 LANDSCAPE · HRA
[Úroveň 5] [mince] [pauza]     [Úroveň 5] [mince] [pauza]
[loď L] [loď P]               [loď L] [loď P]   [ mřížka ]
[Příští L] [Příští P]         [Příští L] [Příští P]   [ auta ]
[5 čekacích míst]             [čekací místa]    [  šipky  ]
[   mřížka s auty   ]         [Rozpis]
[Zpět] [Zamíchat] [+1]        [Zpět] [Zamíchat] [+1]
[Rozpis]
```

## 10. Obrazovky a stavy

### Úvod

Celostránková kulisa úvodu (`src/content/ui/intro-portrait.webp` / `intro-landscape.webp`, zástupně kreslená z `placeholderBg` Rovinje), logo **Dockside Jam** (v obou jazycích, revize 4. 12. 2026) na tmavém modrém štítu, krémová písmena a malý symbol rampy. Pod ním nebo vedle něho běží osmivteřinová smyčka s oběma aktuálními a příštími loděmi. Scéna začíná s levou červenou lodí obsazenou 1/2 a pravou žlutou 1/2. Příští loď vlevo je modrá se 2 místy, vpravo zelená se 2 místy. Ve frontě jsou 2 modrá auta. V čase 1 000 ms vyjede červené auto a dokončí první levou loď. V čase 2 000 ms připluje modrá loď, odbaví obě čekající auta a odpluje. V čase 3 600 ms vyjede z mřížky žluté auto a pravá loď odpluje v čase 4 200 ms. Scéna znovu začne po 8 000 ms. Prvky ukázky nejsou ovládací. Při omezeném pohybu ukaž statický snímek obou ramp s rezervou ve frontě.

Hlavní tlačítko při novém profilu „Hrát / Play“ spustí 1. úroveň. Po první výhře „Pokračovat / Continue“ otevře nejnižší nedohranou úroveň, po dokončení kampaně otevře mapu. Vedlejší tlačítka „Úrovně / Levels“, „Můj přístav / Harbor“ a „Nastavení / Settings“. Uložený postup ukazuje dokončené úrovně a hvězdy z celkového počtu podle `campaign.json` (300 a 900 při 15 přístavech), zůstatek mincí a ukazatel série. Vedlejší akce zpřístupní „Lodní deník / Ship Log“ (sbírky). Pod hlavním tlačítkem je řada tří odznaků: „Denní úkoly / Daily Tasks“ se stavem 0–3/3, „Týdenní výzva / Weekly“ s postupem a „Truhly / Chests“ s počtem nevyzvednutých (skrytý při 0). Odznak se zobrazí až po odemčení své funkce.

```text
PORTRÉT · ÚVOD               LANDSCAPE · ÚVOD
┌─────────────────────┐      ┌────────────────────────────────┐
│  Dockside Jam       │      │  Dockside Jam    │  Dvě rampy  │
│  Dvě rampy          │      │  [Pokračovat]    │  Dvě další  │
│  Dvě další lodě     │      │  [Úrovně][Můj přístav] Čekárna │
│  Čekárna            │      │  [Deník][Nastav.] │  Parkoviště│
│  Parkoviště         │      │  Hvězdy / postup / mince       │
│  [Pokračovat]       │      └────────────────────────────────┘
│ [Úrovně][Můj přístav]│
│  [Nastavení]        │
│ Hvězdy · série ⚓⚓⚓ │
│ [Úkoly][Týden][Truhly]│
└─────────────────────┘
```

### Navigace

Každé okno hry, včetně vnořených, má viditelný křížek a samostatnou akci „Na úvod / Home“. Ovládání samotného videa poskytuje portál. Křížek, Esc a běžné tlačítko Zpět plní stejnou návratovou roli. Opuštění rozehrané úrovně z jiné obrazovky vyžádá potvrzení. Potvrzení obsahuje „Odejít na úvod“ a „Zůstat“ i křížek se stejným účinkem jako „Zůstat“. Focus se po zavření vrátí na prvek, který okno otevřel. Otevřené okno přes hru pozastaví animaci a uzamkne hru. Při dokončené nebo prohrané úrovni je křížek z výsledku zkratka do výběru úrovní.

| Stav | Obsah a odchod |
|---|---|
| Načítání | Logo a skutečný stav základních dat, po načtení úvod. Po neúspěchu načtení dat „Zkusit znovu“. Hlavní obrazovka hry nepotřebuje dostupnost reklamního SDK. |
| Úrovně a mapa | Kulisa mapy (`src/content/ui/map-portrait.webp` / `map-landscape.webp`, zástupně stylizované moře se zjednodušeným pobřežím ze SVG cesty) a přístavy z `campaign.json` jako body na `mapPos` dané orientace, spojené trasou. Celá trasa je vidět najednou; bod přístavu má cíl 44 × 44 px, aktuální přístav pulzuje. Projeté úseky jsou plné, budoucí tečkované. Tlačítko přístavu otevře jeho 20 úrovní s hvězdami, zámkem nebo zvýrazněnou další úrovní. Volba odemčeného čísla spustí hru. |
| Můj přístav a nákup | Aktuální odemčený přístav, přepínač odemčených přístavů, šest objektů v pořadí s náhledem, cenou a prahem výher. Nahoře počet provedených úprav z 6 a tlačítko Deník. Klepnutí na dostupný nákup otevře potvrzení. Změna proběhne po potvrzení a uložení. |
| Lodní deník (sbírky) | Tři záložky. Razítka: 15 stránek s razítkem, zlatým razítkem, výhrami a hvězdami; nahoře počet razítek a příští odemčení vozidla („Ještě 2 razítka do autobusu“). Flotila: výchozí, 15 přístavních vzhledů s jejich zlatými variantami (podmínka razítko přístavu a základní vzhled, cena 600 × F) a Kapitánský vzhled s náhledem, prahem, cenou, nákupem a vybavením (skrytá položka se nezobrazuje). Vozidla: 5 typů s náhledem, stavem odemčení a přepínačem pro odemčené nevýchozí typy. Křížek vrací na obrazovku, odkud se deník otevřel. |
| Denní úkoly | Tři řádky s podmínkou, postupem, částkou a značkou automatického vyplacení, čas do půlnoci UTC. Křížek vrací na úvod. |
| Týdenní výzva | Úkol týdne, postup, zbývající dny, náhled týdenní truhly. Křížek vrací na úvod. |
| Truhla | Zavřená truhla, po klepnutí obsah, „Vzít“ a „Zdvojit za video“ (jen když adaptér video umí). Křížek = Vzít. Po zavření další nevyzvednutá truhla nebo návrat, odkud se okno otevřelo. |
| Přihlašovací odměna | Řada 7 dnů, minulé odškrtnuté, dnešní zvýrazněný, budoucí s náhledem. „Vzít“, „Zdvojit za video“, křížek = Vzít. Po zavření úvod. |
| Odemčení | Jedno okno pro nové vozidlo, trajekt, razítko nebo první představení meta prvku: náhled, jedna věta, „Pokračovat“, křížek. |
| Přeplavba | Otevře se tlačítkem „Vyplout“ z výsledku poslední úrovně každého přístavu kromě posledního v `campaign.json` při prvním dokončení. Pohyb po již uložené nové trase. „Další přístav“ po animaci otevře mapu s vybraným odemčeným přístavem. Křížek otevře mapu hned. |
| Hra | Průjezdnost šipkami, auta, mola, čekárna, mince, Zpět, Zamíchat, +1, Rozpis, pauza. Stav Výhra/Prohra až po animaci. |
| Rozpis | Dva samostatně označené seznamy zbývajících lodí od aktuální lodě, barvy, symboly, kapacity a kódy dvojic. Při nedostatku výšky se seznam posouvá svisle a hlavičky mol zůstávají viditelné. Zavření zpět do hry. |
| Pauza | „Pokračovat“, „Restartovat“, „Nastavení“ a „Na úvod“. Restart během rozehrané úrovně vyžádá potvrzení. Křížek obnoví pokus. |
| Výhra | Hvězdy, nové mince, ukazatel série a dárek do další úrovně, truhla (je-li), splněné denní úkoly, „Další úroveň“, nebo „Vyplout“ na konci kapitoly, nebo „Mapa“ po poslední úrovni, a „Zopakovat“. |
| Prohra | Důvod, obsazenost fronty, ztráta série („Série 3 se ztratí“, jen při sérii ≥ 1), „Zkusit znovu“. Dále jen použitelné pomůcky podle §3, video jasně označené ikonou a textem. Křížek otevře mapu. |
| Nastavení | Čeština/English, Zvuky, Hudba a vibrace jako samostatné přepínače. Změna platí okamžitě. Při otevření z pauzy se křížkem vrať do pauzy. |
| Video a nedostupnost | Křížek a „Na úvod“ může hráč použít v potvrzovacím okně před spuštěním videa. Po potvrzení se na stejné obrazovce zobrazí stav čekání a adaptér pozastaví interakci do konečného výsledku SDK. Při chybě nebo přeskočení se následně obnoví interakce; u chyby ukaž krátké vlastní okno nedostupnosti, pokud to pokyny portálu dovolují. Když adaptér předem hlásí zakázané reklamy, video je skryto a zůstává hra za běžných podmínek i mincová cesta. Rozpoznaný adblock Poki nemá vlastní hlášku. |
| Potvrzení pomůcky | Cena, stav mincí, tlačítko použití. +1 nabízí video, pokud ho adaptér umí. Pomůcky mají křížek a „Na úvod“ jako ostatní okna. |

## 11. Zvuk

**Efekty.** Web Audio, vlastní syntéza. Rozjezd filtrovaným šumem se zesílením do 0,12, dřevěné klapnutí 0,18, odjezd směs dvou nízkých sinusů do 0,16, chyba 0,10, výhra třízvuk do 0,20, mince a truhla krátké vysoké sinusy do 0,12. Celková hlasitost efektů 0,5.

**Hudba.** Hotové smyčky od Petra ve `~/Documents/Projekty/hry/dockside-jam-hudba/` (Suno, placený plán s komerčním použitím, záznam v `docs/ASSETS.md`). Do buildu patří jen `menu-loop.mp3` (úvod, mapa, přístav, deník, úkoly) a `gameplay-loop.mp3` (hra, pauza, výsledek). Originály ne.

- Přehrávání přes Web Audio: `decodeAudioData` a `AudioBufferSourceNode` s `loop = true`, ne `<audio loop>` (MP3 má na hranici smyčky ticho).
- Načtení líně po zobrazení úvodu, mimo startovní payload. Hudba začne po prvním vstupu hráče, kdy se odemkne zvukový kontext.
- Hlasitost hudby 0,28 (pod efekty), přechod menu ↔ hra prolnutím 1 000 ms.
- Samostatné přepínače Zvuky a Hudba v Nastavení, obě výchozí zapnuté, uložené v profilu. Ztlumení z portálu (pokud SDK hlásí) má přednost.
- Ztlum vše při běžící reklamě (průběžné i odměňované) a při skryté stránce, po návratu obnov.

Vibrace jsou volitelné a používají se jen tam, kde je podporuje prohlížeč.

## 12. Portál a monetizace

Hra žije z reklamy, ale reklama nesmí rušit hraní. Všechna volání jdou přes jeden adaptér portálu (`src/platform`), který má implementace CrazyGames, Poki a lokální.

### Průběžná reklama mezi úrovněmi

- Adaptér volá `commercialBreak` (Poki) nebo `requestAd('midgame')` (CrazyGames) jen při přechodu z výsledku úrovně (výhra nebo prohra) do další akce: Další úroveň, Zkusit znovu, Zopakovat, Mapa, Na úvod i křížek. Výsledek, truhla a odměny se ukážou dřív než reklama.
- Frekvenci řídí portál; hra si o reklamu řekne při každém takovém přechodu a SDK rozhodne, jestli ji ukáže. Hra si navíc nedrží vlastní časovač.
- Nikdy během pokusu, v pauze, v Rozpisu, při prvním spuštění hry ani před první výhrou úrovně 3. Nikdy při přechodu ze stránky přeplavby nebo z okna nákupu.
- Během reklamy je hra ztlumená a vstup zamčený, po konci (úspěch, chyba i přeskočení) pokračuje zvolená akce. Chyba reklamy se hráči neukazuje.
- Profil s `entitlements` obsahujícím `noAds` průběžnou reklamu nevolá vůbec. Odměňované reklamy zůstávají.

### Odměňovaná reklama (dobrovolná)

| Umístění | Odměna | Limit |
|---|---|---|
| Pokračování po prohře | +1 čekací místo v tomtéž pokusu, série se zachová (§3) | 1 za pokus |
| Booster | 1 Zpět nebo Zamíchat použité hned (§3) | 1 za booster a pokus, celkem 2 videa za pokus |
| Zdvojení truhly | Celý obsah truhly ×2 | 1 za truhlu |
| Zdvojení přihlašovací odměny | Odměna dne ×2 (bez vzhledu) | 1 za den |

Tlačítko videa má ikonu filmové klapky, text „Sledovat video / Watch video“ a modrý styl. Žádost o video vzniká jen klepnutím hráče. Když adaptér hlásí, že video není k dispozici, tlačítko se nezobrazí a zůstává cesta přes mince.

Pravidla adaptéru: interakce se pozastaví ihned při žádosti. Ztlumení se váže na začátek skutečné reklamy nebo na skrytí stránky. Odměna se přidá až po potvrzení dokončení, právě jednou, ke stejnému pokusu nebo truhle (žádost nese jedinečné ID a `sourceId` cíle). Odmítnutí, přeskočení nebo chyba stav nemění. Opožděné ani duplicitní potvrzení zneplatněné či vypořádané žádosti nic nepřipíše. Další žádost se přijme až po uzavření předchozí. U chyby ukaž krátké okno nedostupnosti, pokud to pokyny portálu dovolují.

### Placené položky (připravené, skryté)

V první verzi se nezobrazují a nedají koupit, ale ekonomika s nimi počítá, aby šly zapnout bez přestavby. `economy.json` má pole `offers`:

| ID | Obsah (`grant`) | Výchozí stav |
|---|---|---|
| `starter` | 600 mincí, 3 Zpět, 3 Zamíchat, 3 +1 místo, vzhled Zlatá linka; jednorázová | `visible: false` |
| `no-ads` | `entitlements: ["noAds"]` (vypne průběžnou reklamu); jednorázová | `visible: false` |
| `coins-s` / `coins-m` / `coins-l` | 1 000 / 3 000 / 8 000 mincí | `visible: false` |

Zapnutí znamená: nastavit `visible: true`, doplnit cenu a implementovat metodu adaptéru `purchase(offerId)`, která po potvrzení portálu zavolá `applyGrant` se `sourceId` `offer:<id>:<transakce>`. Obrazovka Obchod (ze záhlaví u mincí) se v první verzi nevykresluje, ale její seznam se generuje z `offers` filtrovaných podle `visible`. Test ověří, že s výchozími daty není obchod ani žádná placená položka nikde vidět a že `applyGrant` s nabídkou `no-ads` vypne volání průběžné reklamy. Ceny a platební kanál (CrazyGames Xsolla, Poki zatím bez nákupů) jsou mimo rozsah.

### Události portálu, ukládání, lokální adaptér

- Adaptér hlásí načítání, připravenost a vstup do aktivního hraní; konec hraní při pauze, výsledku, odchodu či požadavku na reklamu. První signál hraní následuje až po vstupu hráče do hry. Přerušení zahrnuje také Rozpis a ostatní okna. Duplicitní přechod neodesílej a SDK události nevolej během reklamy. Před implementací ověř aktuální SDK. [CrazyGames SDK](https://docs.crazygames.com) · [CrazyGames Ads](https://docs.crazygames.com/requirements/ads/) · [Poki SDK](https://developers.poki.com) · [Poki Quality Requirements](https://developers.poki.com/guide/requirements-quality)
- Jeden verzovaný profil (`dockside-jam.profile.v1`, pole `version` pro migrace) lokálně v `localStorage`. Obsahuje odemčení a hvězdy úrovní, mince, inventář, sérii, nevyzvednuté truhly, `claimed`, nákupy vylepšení, razítka, vzhledy a vybavený vzhled, vozidla a jejich zapnutí, přihlašovací cyklus, denní úkoly, týdenní výzvu, `entitlements`, nastavení. Profil indexuje přístavy podle `id`, ne podle pořadí, aby přidání přístavu nic nerozbilo. Akce měnící ekonomiku a postup se aplikují najednou. Po chybě ukládání zachovej profil v paměti a ukaž, že změny mohou po obnově zmizet. Slučování s portálovým cloudem je mimo první verzi.
- Lokální adaptér nevyžaduje SDK. V normálním lokálním režimu (a na GitHub Pages) je video nedostupné a průběžná reklama se jen zaznamená do diagnostiky. Testovací režim (`?ads=test`) simuluje dokončení, přeskočení, chybu, opakovaný signál dokončení a průběžnou reklamu jako 1 s překryv „Reklama / Ad“.

## 13. Měření

Vnitřní události bez osobních dat a bez externího měřicího SDK. Záznamy jsou použitelné v lokálním testu a mapují se na podporované události portálu. Lokální vývojová diagnostika případně udržuje posledních 500 událostí v paměti.

| Události | Pole a otázka |
|---|---|
| `level_start`, `level_win`, `level_loss`, `level_retry`, `level_exit` | Úroveň, pořadí pokusu v relaci, čas v aktivním hraní, u výsledku vrchol fronty, důvod nezdaru a počet boosterů. Kolik hráčů dohraje 1, 5 a 10? Kde odejdou nebo opakovaně prohrávají? |
| `schedule_open`, `tutorial_hint`, `booster_used` | Úroveň, druh. Hráči si čtou jízdní řády a kdy potřebují pomoc? |
| `ad_request`, `ad_outcome`, `ad_reward` | Druh (průběžná/odměňovaná), umístění (pokračování, booster, truhla, přihlášení, mezi úrovněmi), úroveň, výsledek. Kolik videí hráči dobrovolně zvolí a kolik průběžných reklam portál skutečně pustí? |
| `streak_changed`, `chest_created`, `chest_opened`, `login_reward`, `weekly_progress`, `weekly_done`, `vehicle_unlocked`, `offer_granted` | Herní ID, stupeň, množství, zdvojeno ano/ne. Vrací se hráči kvůli přihlášení a úkolům? Kolik truhel se zdvojí? |
| `port_unlocked`, `upgrade_bought`, `stamp_earned`, `skin_unlocked`, `skin_equipped`, `daily_reward` | Pouze herní ID a množství. Vede herní výhra k další úrovni či návštěvě přístavu? |

Portálové souhrny použij jen v rozsahu dostupném na dané platformě. Retenci i důvody ukončení pro první verzi ověř pozorováním podle §18.

## 14. Technické zadání

TypeScript + Vite a DOM/CSS bez herního enginu. Čistá deterministická logika v `src/game/logic`, ekonomika a meta (odměny, série, truhly, úkoly, sbírky) jako čistý modul `src/game/meta` nad profilem, `src/game/render` animuje posloupnost konkrétních změn vrácenou logikou, `src/platform` zahrnuje CrazyGames, Poki a lokální adaptér. Obsah v `src/content` podle §5 (přístavy, úrovně, `economy.json`, `bands.json`); žádný název přístavu, cena ani počet úrovní není v kódu, sdílená pravidla v testech, solver a generátor v `tools`, překlady v `src/i18n/en.json` a `cs.json`, Playwright v `e2e`. Skripty `lint`, `typecheck`, `test`, `build` a `test:e2e` volá CI. Statický build, bez backendu. Za běhu jen statické soubory stejného buildu a SDK portálu. Cizí grafiku či zvuk lze používat jen s licencí CC0 a odkazem na zdroj v `docs/ASSETS.md`. U finálních kulis do téhož seznamu zapiš původ, autora nebo způsob generování a licenci, pokud se uplatní. [Rozhodnutí o stacku](../decisions/0001-stack.md)

- Cíl 60 fps. V 20s průchodu s kaskádami na Pixelu 6 nebo srovnatelném skutečném mobilu v Chrome při 60 Hz alespoň 95 % intervalů mezi snímky v aktivních animacích trvá nejvýš 20 ms. Dlouhé operace solveru patří do vývojových nástrojů či workeru.
- Stažený úvod do 750 kB komprimovaných (bez hudby a kulis). Build bez hudby a kulis do 3 MB. Hudba (2 smyčky, asi 3,1 MB) a kulisy (WebP, nejvýš 350 kB na obrázek) se načítají líně: hudba po úvodu, kulisa přístavu při jeho otevření, sousední přístav přednačíst. Na studeném startu v Chrome s 10 Mb/s, RTT 150 ms a 4× zpomalením CPU je hlavní tlačítko aktivní do 3 s od navigace bez čekání na reklamu nebo hudbu.
- Hodiny pro denní věci bere `src/game/meta` z jediného zdroje času, který jde v testech nastavit (`?now=` jen ve vývojovém a testovacím buildu).
- Repozitář `dockside-jam` na GitHubu, CI a nasazení na GitHub Pages stejně jako Postcard Trail (`ci.yml`: lint, typecheck, test, build, buildy pro portály, e2e, audit závislostí, secret scan; `pages.yml` při push na `main` a `release/**`). CI navíc spouští `levels:verify`.

## 15. Akceptační kritéria

1. Unit testy pokrývají výjezd všemi směry, kolizi, FIFO s přeskočením, prioritu mola, plnou frontu po kaskádě i záchranu v posledním slotu, dokončení rozpisů, nedostatek výjezdů, kapacitu ×2, cyklickou závoru, otočnou směrovku, současný odjezd dvojice, odhalení plachty a tání ledu včetně párového odjezdu jako 2, kapacitu přílivové lodi podle fáze v okamžiku připlutí (i při řetězovém odjezdu a dvojici) a blokování jednosměrkou ve všech směrech.
2. `levels:verify` certifikuje 300 uložených úrovní: každá je řešitelná bez pomůcek s nejvýš 4 obsazenými místy, metriky odpovídají metadatům a pásmu tieru podle §5, každá mechanika v úrovni působí, otisky úrovní jsou jedinečné. Report ukazuje vlnu (P podle čísla úrovně): v každém přístavu má každá oddechová úroveň vyšší P než nejbližší předchozí těžká. Generátor je deterministický (dva běhy, stejná serializace).
3. Test obsahu: přidání testovacího 16. přístavu jen novou složkou v `src/content/ports` a záznamem v `campaign.json` (fixture v testech) se bez změny kódu projeví na mapě, v deníku, ve flotile, ve vylepšeních a v počtu úrovní a hvězd na úvodu. Uložený profil hráče, který dohrál všech 15 přístavů, má po přidání 16. přístav odemčený a zachová všechny dosavadní odměny a klíče.
4. Playwright z úvodu dohraje první úroveň myší na desktopu i dotykem v mobilním profilu, klávesnicí také. Druhá úroveň označí prioritu levé lodi. Na mobilu 320 px snímek úrovně 300 ukáže v Rozpisu a na kartách lodí všech 10 symbolů, dostupný Rozpis i s vybaveným skinem a zapnutými typy vozidel. Snímek v obou orientacích ukáže oba jízdní řády a celou hrací plochu nebo dostupný posun.
5. Ekonomika (unit testy `src/game/meta` s nastaveným časem): mince za úroveň podle tieru a F, jen rozdíl při zlepšení hvězd; série roste výhrou, maže se prohrou, restartem i opuštěním rozehraného pokusu, přežije pokračování za video; dárková Zpět nesnižují hvězdy; hvězdná a přístavní truhla vzniknou právě jednou, zdvojení jen jednou; přihlašovací cyklus 7 dní bez resetu, hodiny zpět nic nepřipíšou; denní úkoly deterministické podle data, výplata jednou za slot a den, přechod půlnoci; týdenní výzva podle ISO týdne; `applyGrant` je idempotentní podle `sourceId`. Reload obnoví všechno z profilu.
6. Sbírky: razítko po 20 výhrách v přístavu, zlaté razítko při 60 hvězdách, karavan / autobus / kamion po 3 / 6 / 9 razítkách a viditelně jezdí ve hře (snímek), přepínač typu změní vzhled a nezmění pravidla ani řešení; vzhled trajektu za 250 × F i za 45 hvězd; zlatá varianta za 600 × F až po razítku a základním vzhledu; vylepšení podle cen a prahů §7 včetně nákupu vylepšení staršího přístavu později.
7. Simulace ekonomiky z [PROTOTYPE.md](PROTOTYPE.md#ekonomika) spuštěná nad skutečným `economy.json` dá pro běžného hráče průměrnou mezeru mezi nákupy 2–4 úrovně a nejdelší nejvýš 7, a pro profil se 3 hvězdami zůstatek nikdy nad 3 000 mincí.
8. Reklamy přes lokální adaptér v testovacím režimu: průběžná reklama se vyžádá jen na přechodech z výsledku podle §12, nikdy v pokusu ani před první výhrou úrovně 3, a s `noAds` vůbec; odměňované video jen po klepnutí, odměna právě jednou pro pokračování, booster, truhlu i přihlášení; přeskočení, chyba a duplicitní signál nic nepřipíšou. S výchozími daty nejsou placené položky nikde vidět.
9. Hudba se načte až po úvodu, hraje ve smyčce přes Web Audio, prolne se mezi menu a hrou, má vlastní přepínač a je ztlumená během reklamy (ověřeno přes stav zvukového grafu v testu).
10. Dá se navštívit každý stav z §10, každé okno má křížek a cestu na úvod. Po dohrání 20. úrovně přístavu se odemkne další přístav, trasa a razítko.
11. Angličtina i čeština pokrývají všechny obrazovky a stavy včetně názvů 15 přístavů, vylepšení a vzhledů z `port.json`. Všechny cíle mají 44 × 44 CSS px i v minimálním zobrazení, oba režimy pohybu fungují.
12. Prošly `lint`, `typecheck`, `test`, `build`, `levels:verify` a `test:e2e` lokálně i v CI. Velikost buildu a start změřené podle §14. Hra je nasazená na GitHub Pages a dá se v ní zahrát celá kampaň (ověří e2e test, který přes testovací profil odemkne úroveň 300 a dohraje ji podle řešení z řešiče).

## 16. Mimo rozsah první verze

Účty, server, multiplayer, zobrazení a prodej placených položek (jen připravená data a `applyGrant`, §12), denní úroveň a žebříček, náhodně generované úrovně za běhu, obrázky vylepšení (hra kreslí tvary, prompty jsou v [docs/art/PROMPTY.md](../art/PROMPTY.md)), slučování profilu s cloudem portálu. Certifikace a zveřejnění na portálech dělá Petr.

## 17. Rizika a otevřené body

- **K potvrzení Petrem před vydáním.** Název **Dockside Jam** a slug `dockside-jam` podle revize 2; před vydáním ověř katalogy CrazyGames, Poki, Google Play, App Store a itch.io ([kontrola 3. 12. 2026](RESEARCH.md#název-dockside-jam)). Skutečné kulisy dodá Petr, stavba běží se zástupnými.
- **Průběžné reklamy.** Petr je výslovně povolil (rozšíření 3. 12. 2026) a mění tím dřívější zákaz. Hra je volá jen na přechodech z výsledku a frekvenci nechává portálu; pokud portál pouští reklamu příliš často, lze v `economy.json` zapnout vlastní minimum (`interstitialMinLevelsBetween`, výchozí 0 = vypnuto).
- **300 úrovní z generátoru.** Pásma pro pozdní přístavy (P do 0,001, 10 barev, 3 mechaniky) nemusí generátor v 10 000 kandidátech vždy trefit. Postup při selhání je v §5. Čitelnost a zábavnost generovaných úrovní nepotvrdí řešič, jen hraní; kontrolu zaměř na první úrovně každého přístavu, těžké úrovně a finále.
- **Ekonomika** je ověřená simulací, ne hráči. Pečlivý hráč s 3 hvězdami hromadí mince od 5. přístavu. Čísla jsou v `economy.json`, ladí se bez kódu.
- V maximálně zaplněné mřížce a na malé obrazovce hrozí přehlédnutí další lodi nebo vazby. Plachta a led přidávají další vrstvu na autě; ověř čitelnost na 320 px.
- Dostupnost videa závisí na portálu. Bez videa je kampaň plně hratelná a všechny odměny mají cestu přes mince.

## 18. Test s lidmi (dělá Petr)

Dej sestavenou hru (odkaz na GitHub Pages) 20 lidem, alespoň 10 na mobilu a alespoň 10 se zkušeností s žánrem. Pošli jim odkaz bez vysvětlení a nech je hrát nejvýš 10 minut. Nabídni možnost dobrovolně se vrátit, vyzkoušet úroveň 10 nebo vybrané finále v samostatném testovacím buildu. Zaznamenej dokončení 1., 5. a 10. úrovně, čas k prvnímu tahu, délku sezení, první okamžik, kdy hráč prohlédl další trajekt, a zda po prohře zkusil další pokus sám. Zeptej se, co vedlo k prohře a zda by hru hráč poslal dál. V samostatném náhledu deseti barev na šířce 320 px nech účastníky spárovat tři po sobě zobrazená auta s kartami lodí podle symbolů v odstínech šedi a vysvětlit, kterou loď čekají dál. Po prvním nákupu se zeptej, jakou změnu v přístavu vidí. U hráčů, kteří se sami vrátí další den, zaznamenej, jestli je přivedla přihlašovací odměna, denní úkoly nebo série, a jestli je průběžná reklama mezi úrovněmi obtěžovala.

- **Pokračovat.** Alespoň 16 z 20 dohraje úroveň 1 do 90 s a 12 z 20 pokračuje po třetí. Alespoň 8 z 20 dohraje pátou do 10 minut. Alespoň dvě třetiny hráčů, kteří prohráli, dokážou ukázat možné řešení v pořadí lodí nebo uvolnění čekání.
- **Upravit a znovu ověřit.** Když selže první měřítko, uprav rozvržení, šipky nebo výuku. Jestli se hráči dostanou dál bez prohry a popisují řešení jako bezmyšlenkovité, uprav úrovně 3–10 a opakuj test. Jestli hráči prohru chápou, ale přestanou u 5, uprav konkrétní volbu nebo tempo.
- **Pozastavit rozšiřování.** Po jedné cílené úpravě, pokud méně než 10 z 20 chce pokračovat po třetí nebo méně než 5 z 20 dohraje pátou do 10 minut, odlož výrobu finálních kulis a dalšího obsahu. Ověř znovu základní rozhodnutí dvou jízdních řádů.
