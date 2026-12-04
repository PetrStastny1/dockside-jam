# Rozhodnutí

## 26. 11. 2026 – Herní koncept

- **Otázka.** Je konkrétní koncept dost odlišný od námořní konkurence a má viditelnou herní hloubku?
- **Rozhodnutí game_critic.** Vybrán Přístav / Ferry in a Fix. V prototypu 3–5 mají být vidět důsledky volby mezi rampami. Úvod má ukázat oba jízdní řády včetně příštích lodí a řetězový odjezd.
- **Důvod.** Dva nezávislé rozpisy se společnou frontou vytvářejí prostor pro rozhodování. Car Ferry Jam už používá více mol. Ferry Jam používá směrové šipky, čtyři sloty, led i zámky spojené s počtem odjezdů.
- **Zapracování.** Průzkum zahrnuje oba tituly. Pozdější kapitoly používají střídavou průjezdnost, otáčivé směrovky a párové odjezdy. Obě příští lodě mají viditelnou kartu přímo ve hře.
- **K potvrzení Petrem.** Bez dílčího schválení. Finální název je podnět před vydáním.

## 26. 11. 2026 – Kontrola zadání, 1. kolo

- **Verdikt game_critic.** Vrátit k opravě dvou hlavních bodů. Priorita levého mola má být viditelná a naučená před třetí úrovní. Úvodní animace musí respektovat automatické nalodění.
- **Nezávislé ověření.** Kritik přepočítal 13 prototypů v samostatném řešiči a přehrál uvedené výhry i prohry. Ověřil počet řešení, přesné pravděpodobnosti, rizikové stavy i prahy fronty.
- **Zapracování.** Druhá úroveň teď přímo učí prioritu při dvou modrých lodích a obě rampy mají stavové značky. Ve scéně úvodu pravou loď doplní vozidlo, které teprve opustí mřížku. Byla doplněna pravidla výběru úrovní, odměny z videa i evidence assetů.

## 26. 11. 2026 – Kontrola zadání, 2. kolo

- **Verdikt game_critic.** Připraveno ke stavbě. Oba hlavní nálezy uzavřeny. Kritik nezávisle přepočítal upravenou druhou úroveň a ověřil vliv nových mechanismů ve třech finále.
- **Zapracování posledního bodu.** Potvrzovací okno s křížkem a cestou na úvod je před žádostí o video. Od požadavku do výsledku reklamního SDK zůstává herní interakce neaktivní.
- **K potvrzení Petrem.** Finální název před vydáním a dodání finálních kulis. Stavba podle zadání může proběhnout se zástupnými kulisami.

## 26. 11. 2026 – Název po revizi

- **Otázka.** Jak použít Petrem určený Harbor Shuffle po nálezu přesné shody ve stejném žánru?
- **Rozhodnutí arbitra.** Harbor Shuffle a slug `harbor-shuffle` zůstávají pracovními hodnotami podle zadání. Veřejný anglický název i slug jsou k potvrzení Petrem před vydáním.
- **Důvod.** V App Storu v USA i Česku existuje stejnojmenná hra od LDL Data AB. Identický název je v interní dokumentaci a prototypu možné oddělit od veřejného pojmenování. Lokalizace nese zobrazovaný název, technický identifikátor uloženého profilu je od něj nezávislý. [Nález v App Storu](https://apps.apple.com/us/app/harbor-shuffle/id6821175434)

## 26. 11. 2026 – Kontrola revize návrhu

- **Otázka.** Je rozšířená paleta hratelná s pěti místy a dá se šest úprav financovat průběžným hraním?
- **Verdikt game_critic.** Připraveno ke stavbě, bez blockerů a major nálezů. Nezávislý výpočet ověřil 18 prototypů, výherní i proherní trasy, 15 scénářů s různou kapacitou a ceny šesti úprav. Ověřený minimální kontrast symbolu na barevné nášivce je 4,92:1.
- **Důvod volby kapacity.** Se čtyřmi místy selhala dvě finále. Pět dovoluje současně výhru i prohru s devíti i deseti barvami. Šesté místo zůstává pomůckou.
- **Zapracování.** Ve výuce vede značka od prvního čekajícího auta jen k viditelné příští lodi stejné barvy. Pokud je odpovídající loď až dál, zvýrazní se celý rozpis.
- **K potvrzení Petrem.** Veřejný anglický název a slug před vydáním podle rozhodnutí o názvu výše. Na skutečném mobilním rozhraní zbývá ověřit čitelnost symbolů a rozpisu.

## 3. 12. 2026 – Rozšíření návrhu (Petr: 300 úrovní, odměny, monetizace)

- **Název.** Zapracována revize 2: Dockside Jam, `dockside-jam`, česky Přístav. Kontrola katalogů 3. 12. 2026 bez kolize (RESEARCH.md). Klíč profilu `dockside-jam.profile.v1`.
- **Průběžná reklama.** Petr ji výslovně povolil, ruší tím zákaz z původního zadání. Volá se jen při přechodu z výsledku úrovně, ne před první výhrou úrovně 3, frekvenci řídí portál. Důvod: recenze konkurence kritizují reklamu uprostřed hraní a po odmítnutí bonusu.
- **Mechaniky pro 15 přístavů.** Rozhodnuto bez arbitra (dílčí volba v rámci zadání): 2 nové mechaniky (plachta v Kodani, led v Tallinnu) z Petrových původních nápadů, ostatních 8 přístavů kombinuje dřívější mechaniky. Důvod: 10 nových mechanik by neúměrně zvětšilo stavbu, kombinace dávají 300 úrovní pestrost. Plachta i led nepotřebují nový klíč stavu v řešiči.
- **Typy vozidel jsou jen vzhled.** Karavan, autobus a kamion „jezdí ve hře“ jako vzhled vozidel stejné velikosti, pravidla nemění. Důvod: odemčení ze sbírky nesmí měnit řešitelnost certifikovaných úrovní.
- **Dárková Zpět ze série nesnižují hvězdy.** Jinak by hráč dárek nepoužil. Zamíchat je dárkem až od 3. stupně.
- **Ekonomika.** Simulace (PROTOTYPE.md#ekonomika) ukázala, že ceny 50–150 nechají hráči tisíce mincí. Ceny vylepšení 100–260 × F, vzhled 250 × F; běžný hráč nakupuje průměrně každé 3,2 úrovně.
- **Placené položky.** Jen data (`offers`, `visible: false`), `entitlements` a jediná cesta `applyGrant`. Bez obrazovky obchodu v první verzi.
- **Kulisy.** Zóny pro herní prvky jsou pevné v procentech a hrana nábřeží na stejném místě ve všech obrázcích, aby šla kulisa vyměnit bez kódu. Prompty v docs/art/PROMPTY.md.
- **K potvrzení Petrem.** Celý rozšířený návrh (Petr chtěl jedno schválení).

## 3. 12. 2026 – Kontrola rozšířeného zadání game-critic

- **1. kolo.** Opravit: 2 blockery (plachta neprojde obecným kritériem působení mechaniky; pevná úroveň 7 mimo pásmo oddechu), 8 majorů (barvy pro tier výuka/finále, kritérium vlny, rizika generování 300 úrovní, výběr mechanik, přidávání přístavů daty, dárkové Zamíchat, hromadění mincí u hráče se 3 hvězdami, zóny kulis), 4 minory. Vše zapracováno: vlastní kritérium plachty, P oddechu p1 od 0,30, seedovaný výběr mechanik a počty prvků, pořadí ústupků a pilotní generování, klíče `<portId>:n` a `campaign.json` jen na konec, zlaté vzhledy 600 × F (nová simulace), jedno pravidlo zarovnání kulisy.
- **2. kolo.** Opravit: 1 blocker (plachta ve výuce s K = 0), 2 majory (kritérium plachty přes prohození barev dvou aut, verify uplatní zapsané ústupky), 4 minory. Zapracováno přesně podle návrhů kritika; kritérium plachty je teď prohození barev zakrytého auta s autem jiné barvy na mřížce a změna množiny bezpečných tahů.
- **Rozhodnutí bez dalšího kola.** Skill povoluje 2 kola. Zbylé nálezy měly jednoznačnou opravu navrženou kritikem a nebyl v nich spor, proto arbitr nebyl potřeba.

## 3. 12. 2026 – Schválení Petrem a 2 další mechaniky

- **Petr schválil** rozšířený návrh včetně reklam mezi úrovněmi od výhry úrovně 3, zlatých vzhledů a typů vozidel jen jako vzhledu.
- **Změna od Petra:** příliv a odliv (Amsterdam, úrovně 181–200) a jednosměrky (Barcelona, 241–260) z původního zadání. Kapacita přílivové lodi se určí při připlutí podle fáze `floor(D / period) mod 2`, aby se uprostřed nakládky neměnila; řešič proto bere do klíče kapacity aktivních lodí. Jednosměrka je statická úprava průjezdnosti. Kombinované přístavy 11, 12, 14 a 15 je dostaly do seznamu mechanik (Lisabon místo dvojic závory, aby měl jiný mix než Porto).

## 3. 12. 2026 – Plán stavby (arbitr)

- **Otázka.** Schválit plán stavby `docs/plan/PLAN.md` (8 balíčků v 5 vlnách, nejvýš 2 vývojáři souběžně)?
- **Rozhodnutí arbitra.** Schváleno s úpravami: jmenné prostory v i18n a sekce v API.md podle balíčku; hranice WP05/WP06 (herní obrazovka vystaví události, okna a nákupy napojí WP06); CI vypsané podle §14, `levels:verify` přidá WP04; repozitář a `pages.yml` s `release/**` zakládá stavba, blokace se neobcházejí; co nejde ověřit (60 fps na skutečném mobilu, test s lidmi, skutečné SDK) se v REPORT.md přizná.
- **Důvod.** Plán pokrývá všechna kritéria §15, úpravy zavírají mezery mezi balíčky předem.
- **K potvrzení Petrem.** Ne (organizace práce). Název a slug zůstávají k potvrzení před vydáním podle §17.

## 4. 12. 2026 – WP01 základ: dílčí volby v datech a kontraktech

Rozhodnuto vývojářem WP01 bez arbitra (dílčí volby v rámci zadání, jdou změnit úpravou dat). K potvrzení Petrem: ne.

- **Zóny vylepšení.** `placeholder` má jednu sadu souřadnic pro obě orientace, proto leží jen v průniku povolených zón §9: x 15–85 %, y 0–10 % (4 místa) a x 15–50 %, y 88–100 % (2 místa). Validátor hlídá zónu i nepřekrývání.
- **`bands.json`.** Obsahuje rytmus 20 pozic (počet úrovní přístavu je jeho délka), pásma p1/early/mid/late s mezemi K, P, počtu aut a minimem řešení, `mechanicKinds` a tabulku počtu prvků mechanik. Pásmo p1 má vlastní rytmus (výuka na pozicích 1 a 2). BRIEF neuvádí počet aut a dolní mez P pro finále early/mid/late: počet aut je převzatý z těžké úrovně téhož pásma, dolní mez P zůstává otevřená.
- **Plachta ve výuce.** Tabulka §5 dává výuce 2 plachty, §6 mluví o „jediném prvku nové mechaniky“. Data drží tabulku (2); generátor (WP04) to může upravit v `bands.json`.
- **Led.** „Součet hodnoty nesmí přesáhnout počet lodí“ validátor bere jako součet hodnot všech zamrzlých aut.
- **`fleet.json`.** Vzhledy, které nepatří přístavu (výchozí, Kapitánský, skrytá Zlatá linka), jsou v samostatném souboru se stejnými barevnými poli jako `ferrySkin`, aby jejich názvy nebyly v kódu ani v i18n.
- **Metadata úrovně** (`tier`, `seed`, `metrics`, `concessions`) jsou ve schématu volitelná, protože pevné úrovně z PROTOTYPE.md je zatím nemají. `metrics.solutions` je řetězec (počet může přesáhnout 2^53), `concessions` je seznam čísel kroků 1–4 v pořadí použití (krok 3 nejvýš dvakrát).
- **Přístav 3** má `id` `athinios` a název „Athinios, Santorini“ v obou jazycích, země Řecko. Rovinj má prázdný seznam mechanik a `newMechanic: null`.
- **Mapa.** `mapPos` je stylizovaná projekce zeměpisných souřadnic s posunem blízkých přístavů (Rovinj a Benátky, Barcelona a Marseille, Porto a Lisabon), aby body byly od sebe aspoň 44 px na mapě 320 × 480 i 568 × 300. Dodaná mapa je může upravit.
- **Kontrakt platformy** má navíc `track(event)` pro události §13 a výsledek videa `busy` pro žádost podanou před uzavřením předchozí.
- **Texty** umí kromě `{parametrů}` i plurálové tvary (`one`/`few`/`many`/`other` podle `Intl.PluralRules`), protože čeština je potřebuje u počtů.

## 4. 12. 2026 – GitHub repozitář a push `main`

- **Stav.** Repozitář `PetrStastny1/dockside-jam` vytvořen jako veřejný (jako Postcard Trail, kvůli Pages). Pages zapnuté se zdrojem GitHub Actions, prostředí `github-pages` povoluje větev `release/dockside-jam-v1`. Push `release/dockside-jam-v1` proběhl, první nasazení na Pages doběhlo.
- **Blokace.** Push `main` zablokoval hook (`guard.py`: „Push na main/master je zakázaný“). Neobcházel jsem ho. Na GitHubu proto zatím `main` není a výchozí větev je `release/dockside-jam-v1`. Pro PR je potřeba, aby Petr (nebo ředitel s jeho svolením) jednou pushnul lokální `main` (2 commity s dokumentací): `git -C ~/Documents/Projekty/hry/dockside-jam push -u origin main`, a nastavil `main` jako výchozí větev.
- **K potvrzení Petrem.** Ano (push `main`, výchozí větev, ochrana `main` s povinnými kontrolami CI).

## 4. 12. 2026 – WP02 logika a WP03 meta: dílčí volby vývojářů

Rozhodnuto bez arbitra (dílčí volby v rámci zadání). K potvrzení Petrem: ne, pokud není uvedeno jinak.

- **Důvod prohry.** Zůstávají-li auta na mřížce a žádné se nevejde, je důvod „plná fronta“ (i u dodávky při 1 volném místě). Při prázdné mřížce s neodplutými loděmi nebo frontou je důvod „Už žádný výjezd“ (BRIEF §3 krok 4 obsahuje obě věty; zvolen výklad podle věty o nepřepravené frontě).
- **+1 místo** je ve hře vždy dostupné, po prohře jen když nové místo umožní legální výjezd; limit na pokus bere logika z `economy.json`.
- **Zamíchat.** Každý z 64 pokusů míchá původní rozložení dalším během stejného proudu xorshift32; pokus se stejným rozložením se počítá.
- **F pro truhly a úkoly** se bere z nejvyššího odemčeného přístavu před výhrou, která odměnu vytváří (přístavní truhla po 20. úrovni má F dohraného přístavu).
- **Výhra, která odemyká funkci** (úroveň 3 úkoly, úroveň 10 týdenní výzva), se do ní sama nezapočítá.
- **Zlaté razítko** 100 × F podle přístavu razítka.
- **Opuštění nebo restart pokusu bez výjezdu** sérii nemaže; dárky se berou podle série při startu pokusu.
- **Výsledek pokusu** meta přijme jen jednou a jen pro rozehraný pokus téže úrovně (oprava z review).
- **Neplatný nebo novější uložený profil** se nahradí novým a UI dostane `loadProblem`; první uložení původní data přepíše (otevřený bod z review: zvážit zálohu).
- **Simulace ekonomiky** nad skutečným `economy.json`: běžný hráč průměrná mezera 3,09, nejdelší 7 (na hranici kritéria §15.7), 3hvězdičkový nejvyšší zůstatek 1 085.

## 4. 12. 2026 – WP04 generování: pilot a pásma (souhrn manažera)

- **Pilot** (Rovinj, Kodaň, Valletta podle číslování 15 přístavů) vedl ke zúžení počtu aut v pásmu late (oddech 10–14, běžná 10–14, těžká a finále 12–16) a mid oddech 10–14; plachta ve výuce 1 kus (§6 „jediný prvek“). P a K beze změny. Podrobnosti v sekci WP04 na větvi `wp/wp04-levels`, přenesou se při merge.
- **Otevřený bod.** Některé těžké úrovně (Hamburk, Marseille) potřebovaly ústupek 4 (méně druhů mechanik). Ověří hraní.

## 4. 12. 2026 – Jednosměrky v Barceloně (arbitr, 2 kola)

- **Otázka.** Jednosměrka je statická; bez auta se směrovkou buď auto natrvalo zablokuje, nebo nepůsobí, takže Barcelona (gates, tarp, oneway) nesplní kritérium působení §5 a generátor nenajde kandidáty.
- **1. kolo – rozhodnutí A.** Barcelona dostane `switches`; úroveň s jednosměrkou má vždy aspoň 1 směrovku, výuka 1 pomocnou. Výsledek: prošlo jen 7 z 20 úrovní, výuka vůbec (nejvyšší P 0,835).
- **2. kolo – rozhodnutí (a)+(d).** Generátor umisťuje každou jednosměrku cíleně na cestu auta se směrovkou, v orientaci blokující jen některé směry, do nichž se auto otočí, a nikdy proti směru auta bez směrovky (všechny přístavy s `oneway`). Výuka jednosměrky (401) je pevná ručně navržená úroveň ověřená řešičem (P = 1, K = 0, jednosměrka působí), jako 21, 41, 61, 81. Kritérium §5, pravidla hry ani tabulky počtů se nemění. Když nevýuková úroveň ani tak neprojde, nové posouzení (ne automaticky oslabení kritéria).
- **Důvod.** Petr chtěl jednosměrky jako novinku pozdních přístavů; cílené umístění opravuje generátor, ne zadání. Ruční výuka má precedens.
- **K potvrzení Petrem.** Ano: Barcelona má kvůli jednosměrkám i směrovky (pomocně) a výuka 401 obsahuje jednu směrovku navíc.

## 4. 12. 2026 – Rozšíření na 24 přístavů a hotové kulisy (Petr)

- **Zadání Petra.** 24 přístavů v pořadí `docs/art/PROMPTY.md`, každý 20 úrovní (480 celkem), příliv zůstává v Amsterdamu, jednosměrky v Barceloně, nové přístavy do kombinací; hotové obrázky (52 PNG) místo zástupných kulis. BRIEF doplněn o sekci s předností a novou tabulku §5.
- **Rozložení mechanik (rozhodnutí manažera bez arbitra, dílčí volba v rámci zadání).** Nové mechaniky se zavádějí v přístavech 2–5 jako dřív (Split dodávka, Kotor závory, Benátky směrovky, Athinios dvojice), aby pevné výuky 21, 41, 61, 81 (barvy 6, 7, 8, 9) zůstaly platné beze změny. Plachta zůstává v Kodani, led v Tallinnu (tematicky). Geiranger a Hamburk se stávají kombinovanými přístavy. Pásma: p1 přístav 1, early 2–3, mid 4–12, late 13–24. Barvy: 8/9/10 do Gdaňsku, 9/9/10 Amsterdam–Porto, 9/10/10 od Lisabonu. Kombinace nových přístavů: Istanbul (×2, závory, dvojice), Helsinky (směrovky, dvojice, plachta), Dover (závory, dvojice, příliv), Dublin (×2, plachta, led, příliv), Honfleur (směrovky, závory, plachta, příliv), Gibraltar (×2, závory, dvojice, led), Neapol (směrovky, plachta, led, jednosměrky).
- **Vylepšení nových přístavů** podle tabulky v BRIEF §7 (zvolil manažer).
- **Ekonomika.** Koeficient F roste do 2,84 (Valletta). Kritérium §15 bod 7 se ověří simulací nad 480 úrovněmi; případná úprava čísel jen v `economy.json` a zápis sem.
- **Pilotní generování** po změně: přístavy 1, 9 a 24.
- **K potvrzení Petrem.** Ano: rozložení mechanik a barev do 24 přístavů, pořadí zavedení mechanik (Benátky nově učí směrovky, Athinios dvojice), názvy vylepšení nových přístavů.

## 4. 12. 2026 – WP09 obsah 24 přístavů: dílčí volby vývojáře

Rozhodnuto vývojářem WP09 bez arbitra (dílčí volby v rámci zadání, jdou změnit úpravou dat). K potvrzení Petrem: jen body označené „k potvrzení“.

- **Pořadí mechanik v `port.json`** podle pořadí v tabulce §5 (generátor je míchá od tohoto pořadí). Barcelona podle zadání WP09 `gates, switches, tarp, oneway` (tabulka §5 uvádí směrovky až za plachtou).
- **Nové přístavy.** Anglické názvy vylepšení přeložil vývojář (např. „Kamenné lavičky na Rivě“ = „Stone benches on the Riva“, „Výletní vapur“ = „Excursion vapur“). Tvary zástupných kreseb, barvy, vzhledy trajektů, razítka a `placeholderBg` zvolil vývojář v duchu stávajících přístavů. Gibraltar má zemi „British territory / Britské území“ (tabulka §5 zemi neuvádí). Vzhled trajektu Helsinek je „Nordic Ice / Severský led“, aby se nejmenoval stejně jako tallinnský „Baltic Frost / Baltský mráz“. K potvrzení: ano (názvy vzhledů trajektů a země Gibraltaru).
- **Obrázky.** 52 PNG převedeno skriptem `tools/art/convert.ts` na WebP s nejvyšší kvalitou do 350 000 B (kvalita 0,4–0,85; mapy 0,4 a 0,45, Porto 0,45–0,5). ffmpeg na stroji nemá libwebp a instalace `webp` přes Homebrew byla zamítnutá, proto kóduje canvas Chromia z Playwrightu (už je v devDependencies), bez nové závislosti. Kontrola rozměru, velikosti a úplnosti v `tools/art/pictures.test.ts`.
- **Hrana nábřeží úvodu** je v `src/content/ui/intro.json` v px obrázku (952/1536, 563/1024), typ `IntroBackdrop` v `types.ts`, načtení `loadIntroBackdrop()` v `src/content/index.ts`. Mimo `Content`, aby se neměnil tvar `ContentModules`, který staví testy jiných balíčků.
- **`mapPos`** (oprava po review). Mapa se ukazuje celá (BRIEF §10), takže na 320 × 480 má obrázek 320 × 480 a na 568 × 300 jen 450 × 300; bod má 44 px (cíl dotyku), tedy 14 % šířky mapy na výšku a 10 % na šířku. Každý bod začíná na skutečném místě přístavu v kresbě `map-portrait.webp` / `map-landscape.webp` a posouvá se jen podél pobřeží nebo do vnitrozemí, ne na otevřené moře (ověřeno vykreslením bodů přes obrázky). Jadran je na kresbě užší než dva body: Benátky, Rovinj, Split a Kotor leží na úseku dlouhém 57 px (na výšku) a 59 px (na šířku), ale potřebují 3 × 44 px, a Benátky jsou na šířku jen 34 px od Neapole. Proto se obětuje Split, který se odsune do chorvatského vnitrozemí severovýchodně za Dinárské hory; ostatní body zůstávají u svého přístavu (do 22 px, tedy skutečné místo leží uvnitř bodu). Posun od skutečného místa v px obrazovky, na výšku: Benátky 21 (západně od laguny v Pádské nížině, ne v Alpách), Rovinj 11 (chorvatské pobřeží proti špičce Istrie), Kotor 14 (pobřeží Černé Hory), Neapol 8 (u zálivu), Amsterdam 3 (pobřeží), Split 38 (vnitrozemí). Na šířku: Benátky 22 (Pádská nížina západně od laguny), Rovinj 20 (Rijeka nad Istrií, ne v Alpách), Kotor 13 (pobřeží Černé Hory), Neapol 1 (na pobřeží u zálivu), Amsterdam 5 (pobřeží), Split 48 (vnitrozemí). Sousedé posunuti, aby zůstal odstup, změna proti předchozí hodnotě: na výšku Marseille 18 a Barcelona 13 podél pobřeží, Hamburk 3, Kodaň 2, Gdaňsk 4; na šířku Marseille 10, Barcelona 7, Valletta 5, Honfleur 6, Istanbul 5, Hamburk 5, Dover 4, Gdaňsk 2, Kodaň 1. Ostatní body beze změny. Test hlídá odstup 44 px a celý bod uvnitř mapy. Pokud WP06 zobrazí mapu větší (cover nebo zoom), lze Split vrátit na pobřeží. K potvrzení: ano (Split mimo své místo).
- **Ekonomika** nad 480 úrovněmi a skutečným `economy.json` beze změny čísel: běžný hráč 158 nákupů, průměrná mezera 3,04, nejdelší 7 (kritérium 2–4 a ≤ 7 splněno, na hranici jako u 15 přístavů); 1 hvězda bez pomůcek 3,12 / 6; pomůcka každou 2. úroveň 3,50 / 7; 3hvězdičkový nejvyšší zůstatek 1 425 (≤ 3 000). `economy.json` se nemění.

## 4. 12. 2026 – Push `main` vyřešen (Petr)

- Petr pushnul `main` (`cb15c82`), nastavil ho jako výchozí větev a prostředí `github-pages` povoluje nasazení z `main`. Bod „k potvrzení“ ze záznamu „GitHub repozitář a push `main`“ je tím vyřešený. PR z `release/dockside-jam-v1` do `main` otevírá manažer, merguje ředitel po kontrole proti Petrovu zadání.
- Zbývá jen doporučení: ochrana `main` s povinnými kontrolami CI (nastavení repozitáře dělá Petr).

## 4. 12. 2026 – Úroveň 405 (arbitr, 3. kolo)

- **Otázka.** Po cíleném umístění jednosměrek prošlo 477 z 480 úrovní. Barcelona 405 (těžká, late) nemá kandidáta, v němž by působila každá z 3–4 jednosměrek; 406–407 chybí jen kvůli vlně.
- **Rozhodnutí.** (b2) nový ústupek 5 „o 1 jednosměrku méně“ jen pro 405; když nepomůže, (d2) ruční úroveň ověřená řešičem. Plošné snížení počtů (b1) ani kritérium po druzích (c) ne.
- **Výsledek (b2).** Ani s 2–3 jednosměrkami žádný z 20–25 kandidátů v pásmu nemá působící všechny prvky. Ústupek 5 manažer vrátil (nic neřešil a měnil kontrakt), platí náhradní postup (d2): 405 je pevná ručně navržená úroveň certifikovaná jako těžká (řešitelná, P a K v pásmu, každý prvek působí), stejným mechanismem jako výuky.
- **K potvrzení Petrem.** Ano: Barcelona 405 je ručně navržená, ne generovaná.
