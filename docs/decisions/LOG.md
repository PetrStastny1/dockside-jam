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

## 4. 12. 2026 – WP04 úrovně: řešič, generátor a certifikace

Číslování přístavů a úrovní v této sekci je podle kampaně 15 přístavů (před rozšířením na 24); stav po rozšíření je v sekci „WP04 úrovně 24 přístavů“ níže.


Rozhodnuto vývojářem WP04 bez arbitra (dílčí volby v rámci zadání, ladění `bands.json` zadání výslovně svěřuje generátoru). K potvrzení Petrem: ne; zábavnost úrovní a pásma potvrdí až hraní (BRIEF §17).

- **Plachta ve výuce.** Tabulka §5 dává výuce 2 plachty, §6 „jediný prvek nové mechaniky“. Výuka (úroveň 101) má 1 plachtu: `bands.json` `mechanicCounts.tarp.teach` 1–1. Důvod: §6 popisuje přímo výukovou úroveň a jeden zakrytý vůz je čitelnější lekce; tabulka je obecná.
- **Pilotní generování a pásmo late.** Rovinj (p1) a Kodaň (mid) prošly bez ústupku 3 a 4 (jen ústupek 1). Valletta (late) s původním pásmem: 4 úrovně potřebovaly ústupek 3 nebo 4 (8, 13, 19 a 15) a těžká úroveň 5 neprošla ani po všech ústupcích. Rozbor 4 000–6 000 kandidátů: s 10 barvami, 3 druhy mechanik a 14–20 auty je přes 90 % kandidátů neřešitelných a řešitelné mají P typicky pod 0,001. Proto pásmo late v `bands.json` sníží počet aut, meze P a K zůstávají: oddech 10–18 → 10–14, běžná 12–20 → 10–14, těžká 14–20 → 12–16, finále 14–20 → 12–16. Výuka (10–14) beze změny. Valletta pak prošla celá znovu (výsledek v `tools/report/levels.md`). Snížit počet aut místo mezí P bylo zvoleno proto, aby obtížnost (P, K) zůstala podle zadání.
- **Pásmo mid, oddech.** V pilotu Kodaň potřebovala u oddechů 2, 7 a 12 ústupek 2 a oddech 6 neprošel ani po všech ústupcích (8 barev, P 0,30–0,80 s 10–16 auty se náhodně trefí zhruba 1× na 25 000 kandidátů). Oddech pásma mid má proto 10–14 aut místo 10–16 (jako late); ostatní tiery mid beze změny. Oddechy Kodaně se vygenerovaly znovu.
- **Jednosměrky bez směrovek (blocker, předáno manažerovi).** Auto jede jen ve směru své šipky, takže jednosměrka proti jeho směru ho zablokuje navždy (úroveň je neřešitelná) a po směru nebo mimo jeho cestu nic nemění. Kritérium působení §5 proto jednosměrka splní jen s autem se směrovkou. Barcelona (`gates`, `tarp`, `oneway`) směrovky nemá: žádný kandidát výuky 241 ani běžné úrovně neprojde, Barcelona zatím nemá úrovně. Marseille a Valletta směrovky mají, generují se; v Marseille ale těžké úrovně 5, 10 a 15 prošly až po ústupku 4 (bez jednosměrek nebo s menším počtem druhů).
- **Působení mechaniky.** Každý prvek zvlášť (každá dodávka, závora, směrovka, dvojice, zamrzlé auto, přílivová loď, jednosměrka) se porovná se stejnou úrovní bez něj na stavech výherních cest: jiné legální výjezdy, nebo jiná fronta, odjezdy či kapacita připlouvající lodi po výherním tahu. Dodávku nejde odebrat bez změny součtů barev, proto působí, když na výherní cestě čeká ve frontě (2 místa), nevejde se do fronty, nebo naloděním rovnou naplní loď (dřívější odjezd než dvě jednotková auta). Plachta: kritérium §5 se bere pro úroveň (stačí jedno zakryté auto X a jedno auto Y), Y musí mít stejnou velikost jako X, aby zůstaly součty barev. Pevná výuka 21 tak prochází (dodávka sama naplní loď R/2).
- **Otisk úrovně.** Barvy i kódy dvojic se přejmenují podle prvního výskytu v rozpisech, auta se seřadí podle pole, minimum přes 8 symetrií mřížky. Zrcadlení se bere i u směrovek, přestože by se zrcadlená směrovka točila opačně; je to přísnější, než je nutné.
- **Generátor – doplnění §5.** Kandidát má jeden proud xorshift32 v pevném pořadí losování (výběr mechanik, počty prvků, lodě, rozdělení na mola, kapacity, dvojice, příliv, dodávky, úprava kapacit, pořadí vozidel, mřížka, pole, směry, prvky mechanik). Mřížka 2–6 × 2–6 s plochou o 0–3 pole větší než vozidla plus pole závor a jednosměrek. Přílivová loď (kapacita ≥ 2) má `lowCapacity` o 1–2 menší a auta její barvy seedem odpovídají jedné z kapacit. Dodávky jen na lodích bez přílivu. Plachty jen na autech, která na začátku nemají volný výjezd. Kapacity se upravují po jedné na náhodné lodi bez přílivu (dodávková loď ne pod 2). „Aut“ v pásmu je počet vozidel (dodávka je 1).
- **Kola ústupků.** Kandidáti 0–9 999; ústupek 1: 10 000–49 999; ústupky 2, 3, 3 a 4 vždy znovu kandidáti 0–49 999 s novými parametry (ústupek 3 kandidáty nemění, jen meze P, proto používá už změřené kandidáty). Ústupek 2 jen u oddechu a běžné, 4 jen mimo výuku a když má úroveň aspoň 2 druhy mechanik. Generátor navíc u oddechu přijme jen kandidáta s P vyšším, než má nejbližší předchozí těžká úroveň (vlna, kterou kontroluje `levels:verify`).
- **Finále bez dolní meze P** (rozhodnutí WP01) vede k velmi těžkým finále (např. Kodaň 20 má P 0,004 %). Pásmo to dovoluje; zda je to hratelné, ukáže test s lidmi.
- **Pevné úrovně** 1–10, 21, 41, 61, 81 zapisuje `npm run levels:fixed` s `tier` a `metrics`, bez `seed`. Generátor úrovně bez `seed` nepřepisuje.
- **`src/content/content.test.ts`** (WP01): dva testy (počet úrovní při `requireAllLevels`, `loadLevel`) stavěly na tom, že na disku žádné úrovně nejsou. Dostaly prázdný seznam úrovní místo disku, aserce se nezměnily. Je to mimo hranice WP04, uvedeno ve zprávě manažerovi.
- **Úrovně s ústupky** (přehled; podrobně v `tools/report/levels.md`). Ústupek 3 nebo 4: Hamburk 5 (1, 3, 3, 4), 10 (1, 3), 15 (1, 3, 3, 4); Tallinn 15 (1, 3); Amsterdam 1 – výuka (1, 3: P 0,95); Marseille 5, 10, 15 (1, 3, 3, 4). Žádný přístav nemá víc než 3 takové úrovně, další úprava `bands.json` proto nebyla potřeba. Ústupek 2: Geiranger 14, Hamburk 14, Stockholm 8, Tallinn 4. Jen ústupek 1 (víc kandidátů, kontrolu nemění) má dalších 68 úrovní, hlavně běžné a oddechové úrovně přístavů s 9–10 barvami.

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

## 4. 12. 2026 – WP04 úrovně 24 přístavů: generování po rozšíření

Rozhodnuto vývojářem WP04 bez arbitra v rámci rozhodnutí arbitra (a)+(d) a zadání manažera. K potvrzení Petrem: jen výuka 401 (už vede sekce „Jednosměrky v Barceloně“).

- **Úrovně přístavů 2–24** z doby 15 přístavů byly smazány a vygenerovány znovu (čísla v kampani a seedy se přeuspořádáním změnily). Rovinj 11–20 se regenerací nezměnil bajt po bajtu.
- **Pevné výuky** 21, 41, 61, 81 zapisuje `npm run levels:fixed` do složek Splitu, Kotoru, Benátek a Athinia; `levels:verify` u nich ověřuje tier, paletu (6, 7, 8, 9 barev = `colors.normal` přístavu) a působení mechaniky.
- **Výuka jednosměrky 401** (Barcelona 1, `tools/generator/fixed.ts`): mřížka 6 × 3, 11 aut v 10 barvách (`colors.normal` Barcelony), horní řada jede na levé molo, spodní na pravé, auto se směrovkou (molo 2) stojí v prostřední řadě čelem na západ proti jednosměrce `[1,1,E]`. Po prvním odjezdu z pravého mola se otočí na sever a vyjede na loď P (kapacita 2). Bez jednosměrky by hned odjelo do fronty. Řešič: P = 1, K = 0, 2 310 řešení, cílová obsazenost 0; jednosměrka i směrovka působí.
- **Cílené jednosměrky (a).** Generátor nejdřív vybere auta se směrovkou (u úrovně s jednosměrkou vždy aspoň jedno, pomocná směrovka se nepočítá do druhů), pak každou jednosměrku položí na volné pole na cestě některého z nich ve směru, kterým se auto během své lodi může otočit (výchozí směr plus jedno otočení za každou loď jeho mola, nejvýš 4), a natočí ji jinam, takže blokuje jen ten jeden směr. Pole, přes které jede auto bez směrovky, dostane jen jeho směr. Kandidát, u kterého by jednosměrky zablokovaly autu se směrovkou všechny jeho směry, se zahodí. Počty z `bands.json`, kritérium působení po prvcích beze změny.
- **Zrychlení generátoru.** Kandidáta bez výherního pořadí teď vyřadí řešič z `src/game/logic/solver.ts` (prohledávání do hloubky) dřív, než se měří celý graf. Výsledek je stejný (úroveň bez řešení by vyřadilo i měření), jen rychlejší (u Istanbulu 300 kandidátů 2,6 s místo 941 s). Ověřeno regenerací už uložených úrovní Splitu a Gdaňsku bajt po bajtu.
- **Pilot 1, 9, 24** (Rovinj, Kodaň, Valletta) prošel bez ústupku 3 a 4 (Valletta jen ústupek 1 u úrovní 5 a 7). `bands.json` beze změny.
- **Ústupky 3 nebo 4** (podrobně v `tools/report/levels.md`): Athinios 5 (1, 3, 3, 4), 10 (1, 3), 15 (1, 3, 3, 4); Istanbul 5 (1, 3, 3, 4), 10 (1, 3), 15 (1, 3, 3, 4); Geiranger 5 (1, 3); Hamburk 5 (1, 3), 15 (1, 3, 3, 4); Stockholm 10 (1, 3); Helsinky 5 (1, 3, 3, 4), 15 (1, 3), 19 (1, 2, 3); Tallinn 5 (1, 3, 3, 4), 10 (1, 3); Amsterdam 1 – výuka (1, 3), 10 (1, 3, 3, 4); Dover 5, 15 (1, 3, 3, 4); Dublin 10, 15 (1, 3, 3, 4); Barcelona 2 (1, 2, 3, 3), 6 (1, 2, 3, 3), 10 (1, 3, 3, 4); Marseille 10, 15 (1, 3, 3, 4). Celkem 26 úrovní; Athinios, Istanbul, Helsinky a Barcelona mají právě 3, žádný přístav víc než 3, `bands.json` se proto neměnil. Ústupek 2 (bez 3 a 4) má 24 úrovní, jen ústupek 1 dalších 117.
- **Blocker: Barcelona 5 (úroveň 405, těžká) neprošla ani po všech ústupcích** (předáno manažerovi, kritérium ani tabulky se neoslabují). Rozbor všech 50 000 kandidátů s mezemi po ústupcích 3, 3 (P 0,001–0,22, K ≥ 4, 12–16 aut): se 3 druhy se postaví jen 6 099 kandidátů (u ostatních nejde 3–4 jednosměrky položit na cesty aut se směrovkou), 5 607 z nich nemá řešení, 1 je nad limitem stavů, 466 je mimo pásmo a všech 25 zbylých má aspoň jednu jednosměrku bez působení. S ústupkem 4 (2 druhy): 4 274 postavených, 3 948 bez řešení, 2 nad limitem, 312 mimo pásmo, všech 12 zbylých s nepůsobící jednosměrkou. Pokus mimo větev, který pro jednosměrku uvolní pole přesunutím auta bez směrovky, postaví s ústupkem 4 47 275 kandidátů, ale dá také 0 úrovní: 45 698 bez řešení, 1 492 mimo pásmo, všech 85 zbylých s nepůsobící jednosměrkou. Překážkou je tedy kritérium působení u 3–4 jednosměrek v těžké úrovni (`mechanicCounts.oneway.hard` 3–4), ne umístění. Barcelona 6 a 7 (oddech) se negenerují, dokud není úroveň 5 (vlna potřebuje P předchozí těžké). Ostatní těžké úrovně Barcelony (10 a 15) a finále 20 prošly.
- **Ústupek 5 „o 1 jednosměrku méně“ vyzkoušen, nepomohl, vrácen** (rozhodnutí arbitra, 3. kolo k úrovni 405). Meze počtu jednosměrek o 1 nižší (těžká 2–3), po ústupcích 1, 3, 3, 4: z 50 000 kandidátů 6 972 postavených, 6 407 bez řešení, 2 nad limitem stavů, 543 mimo pásmo, 20 v pásmu a všech 20 s nepůsobící jednosměrkou (se 3 druhy 7 138 / 6 557 / 1 / 555 / 25, také všech 25 s nepůsobící jednosměrkou). Kód (commit `1cd91e0`) vrácen, kontrakt `Concession` zůstává 1–4.
- **405 je pevná ručně upravená úroveň** (náhradní postup arbitra d2; k potvrzení Petrem: ano). Vyšla z kandidáta generátoru 46 úrovně 405 (3 druhy): lokálním hledáním se přesouvaly a otáčely jednosměrky, měnila mola směrovek a šipky aut se směrovkou, dokud řešič nepotvrdil pásmo a působení každého prvku. Zapisuje ji `npm run levels:fixed` (`tools/generator/fixed.ts`), bez `seed`. 16 aut, 10 barev, 4 jednosměrky, 3 směrovky, 5 plachet; P 0,00206, K 4, 1 429 436 řešení, cílová obsazenost 3; bez ústupků (pásmo těžké late P 0,001–0,12, K ≥ 4). Ostatní pevné úrovně zapsal `levels:fixed` znovu bajt po bajtu stejně.
- **Barcelona 6 a 7** vygenerovány po 405: 406 (oddech) kandidát 43 162, ústupky 1, 2, 3, 3, P 0,1663, K 1; 407 (oddech) kandidát 33 463, ústupek 1, P 0,3088, K 1. Barcelona má ústupek 3 nebo 4 u úrovní 2, 6 a 10, tedy právě 3.

## 4. 12. 2026 – Push `main` vyřešen (Petr)

- Petr pushnul `main` (`cb15c82`), nastavil ho jako výchozí větev a prostředí `github-pages` povoluje nasazení z `main`. Bod „k potvrzení“ ze záznamu „GitHub repozitář a push `main`“ je tím vyřešený. PR z `release/dockside-jam-v1` do `main` otevírá manažer, merguje ředitel po kontrole proti Petrovu zadání.
- Zbývá jen doporučení: ochrana `main` s povinnými kontrolami CI (nastavení repozitáře dělá Petr).

## 4. 12. 2026 – Úroveň 405 (arbitr, 3. kolo)

- **Otázka.** Po cíleném umístění jednosměrek prošlo 477 z 480 úrovní. Barcelona 405 (těžká, late) nemá kandidáta, v němž by působila každá z 3–4 jednosměrek; 406–407 chybí jen kvůli vlně.
- **Rozhodnutí.** (b2) nový ústupek 5 „o 1 jednosměrku méně“ jen pro 405; když nepomůže, (d2) ruční úroveň ověřená řešičem. Plošné snížení počtů (b1) ani kritérium po druzích (c) ne.
- **Výsledek (b2).** Ani s 2–3 jednosměrkami žádný z 20–25 kandidátů v pásmu nemá působící všechny prvky. Ústupek 5 manažer vrátil (nic neřešil a měnil kontrakt), platí náhradní postup (d2): 405 je pevná ručně navržená úroveň certifikovaná jako těžká (řešitelná, P a K v pásmu, každý prvek působí), stejným mechanismem jako výuky.
- **K potvrzení Petrem.** Ano: Barcelona 405 je ručně navržená, ne generovaná.

## 4. 12. 2026 – Revize grafiky a chování hry podle předlohy (Petr)

- **Zadání Petra** (přes ředitele, celé v BRIEF, sekce „Revize grafiky a chování hry s předností“): název Dockside Jam i v češtině, kreslené sprity podle předlohy `docs/game/reference/pristav-uroven.png`, prvky škálované s kulisou a vyplňující zóny, kulisa vždy celá na výšku s rozmazanými okraji, bez štítků mol a karet „Příští“, další loď jako ikona, úroveň a mince v horní liště, okna po úrovni jedno po druhém, počítadlo mincí hned s animací. Ověření snímky 6 obrazovek v 5 rozlišeních a vizuální kontrolou.
- **Rozhodnutí manažera (bez arbitra, dílčí volby v rámci zadání).** Dva balíčky: WP10 game-look (herní obrazovka, sprity, kulisa, horní lišta, počítadlo mincí) a WP11 shell-flow (název, fronta oken po úrovni, ztlumená plocha pod oknem). Archy sprite mají jména souborů podle druhu (`CAR`, `VAN`, `CARAVAN`, `BUS`, `TRUCK`, `FERRY`, `RAMP`, `SLOT`); k 4. 12. dodány `CAR` a `VAN`, ostatní druhy zůstávají zástupné, dokud je Petr nedodá (pak jen spustit skript). Obrazovka vylepšení se v češtině přejmenuje z „Přístav“ na „Můj přístav“. Pořadí lodí dál dostupné v Rozpisu a přes `aria-label`.
- **K potvrzení Petrem.** Ano: názvy souborů archů a „Můj přístav“.

## 4. 12. 2026 – WP08: rozšíření kontraktu herní obrazovky

- Review WP08: otevřený Rozpis nevypínal `gameplayStop` (§12). Manažer pověřil WP08 aditivní změnou `ScreenEvents` (událost zavření Rozpisu) a úpravou sekce Herní obrazovka v `API.md`. Nic se neodebírá, ostatní volající beze změny. K potvrzení: ne.

## 4. 12. 2026 – WP11 mergnut, název v dokumentech

- WP11 po opravě majoru (Domů z okna truhly po výhře) prošel opakovanou kontrolou bez blocker/major a je v `release/dockside-jam-v1`. Úpravu `src/i18n/i18n.test.ts` mimo hranice balíčku manažer přijal: test jen ověřuje nový název ve jmenném prostoru `common` a jinak by padal. K potvrzení: ne.
- Název „Přístav“ odstraněn z nadpisů dokumentů (BRIEF, koncept, prototyp, prompty, rozhodnutí o stacku) a obrazovka vylepšení je v BRIEF, PLAN a API „Můj přístav“. Ponechán jen v historických částech BRIEF a v citacích Petra. K potvrzení: ne.

## 4. 12. 2026 – WP10: nízká okna na šířku a vzhledy trajektů se sprity (arbitr)

- **Otázka 1.** Na nízkém okně na šířku (568 × 320 až 844 × 390) se mřížka s buňkami 44 px nevejde do zóny parkoviště kulisy. První verze přepínala na kulisu na výšku a stránku posouvala.
- **Rozhodnutí 1 (B).** Na šířku se nikdy nepřepíná na kulisu na výšku ani neposouvá. Práh „nízké okno“: zóna parkoviště při velikosti kulisy nedá buňce mřížky úrovně aspoň 44 px (počítá se z mřížky a okna). Nad prahem platí zóny z `docs/art/PROMPTY.md` beze změny. Pod prahem smí mřížka přesáhnout zónu do rozmazaných okrajů a přes horní pás, ovládání a lišta jdou do bočních okrajů, trajekty se zmenší, tip a štítky přednosti jsou překryv; mřížka, trajekty a tlačítka se nepřekrývají. Práh a pravidla jsou na jednom místě (`src/game/render/layout.ts`). Vývojář práh rozšířil i na případ, kdy se do svých zón nevejdou tlačítka nebo čekací řada (jinak by se ovládání na 844 × 390 ořízlo).
- **Otázka 2.** Arch `FERRY` má lodě v barvě lodi, hráč si ale vybírá vzhled trajektu (`ferrySkin`, `fleet.json`).
- **Rozhodnutí 2 (b).** S archem `FERRY` se kreslí vždy sprite v barvě lodi a vzhled se projeví jen překryvem (ornament, vlajka a pruh, zlatý lem) ukotveným ke spritu, z dat, bez názvů vzhledů v kódu a bez zakrytí symbolu barvy. Do dodání archu zůstává zástupné SVG s dosavadními vzhledy.
- **K potvrzení Petrem.** Ano, obě rozhodnutí.

## 4. 12. 2026 – Kontrola celku: rozložení na šířku (spor s vizuálním reviewerem)

- **Otázka.** Vizuální reviewer označil jako blocker, že na šířku stojí mřížka jako sloupec vpravo, ne ve svislé kompozici jako předloha `pristav-uroven.png`.
- **Rozhodnutí arbitra: A.** Rozložení na šířku zůstává podle zón kulis na šířku v `docs/art/PROMPTY.md` (parkoviště x 52–97 %, y 8–95 %), beze změny kódu. Předloha je na výšku, Petr zadal i kulisy na šířku s vlastními zónami; dřívější rozhodnutí WP10 (na šířku se nepřepíná na kulisu na výšku) platí. Nález je vyřízený, ne otevřený blocker.
- **Výtvarný bod.** Část vygenerovaných kulis na šířku (např. Benátky) má v zóně parkoviště zdi a květiny, i když tam má být prázdná dlažba. Návrh: přegenerovat je podle PROMPTY.
- **K potvrzení Petrem.** Ano: sloupec mřížky vpravo na šířku a případné přegenerování kulis na šířku.

## 4. 12. 2026 – Kontrola celku: nálezy a opravy (manažer)

- Reviewer (opus), Codex a QA: majory (Zamíchat za video, zablokované úložiště, okna během reklamy, limit reklamy 90 s, dvě karty) opraveny v `wp/release-robust`. Limit reklamy 90 s zvolil vývojář (video do ~30 s, načtení a závěrečná karta). K potvrzení: ne.
- Vizuální kontrola: ztlumení pod okny silnější (`--color-dim` 84 %), tip a značky přednosti pod oknem skryté, víčko truhly, tlumené boční okraje, kulisa úvodu celá na výšku s rozmazanou výplní (i pod obrázkem na 1920 × 1080 a 2560 × 1440), hvězdy v okně výsledku na nízkém okně, cíle bodů mapy 44 px ověřené e2e. K potvrzení: ne.
- Nález „Rozpis přečnívá nad ztlumení“ změřen: průměrná barva tlačítka 53,96,107 bez okna, 16,36,44 s oknem, leží pod `::backdrop` modálního okna; je to jen tmavé plné tlačítko. Beze změny, hlídá e2e. K potvrzení: ne.
- CI na Linuxu: popisky pomůcek se zalamovaly se širším systémovým písmem; písmo popisků v jedné řadě se teď zmenší s šířkou zóny (`cqw`), test beze změny. K potvrzení: ne.

## 7. 12. 2026 – Hotové sprity a revize grafiky 2 (Petr)

- **Zadání Petra** (přes ředitele, doslova v BRIEF, sekce „Hotové sprity a revize grafiky 2 s předností“): 16 hotových spritů (vozidla ve směrech UP, DOWN, LEFT, doprava zrcadlený LEFT, bez otáčení; FERRY s 5 trupy), VAN, BUS a TRUCK na 2 políčkách, trajekt s rampou v barvě aut a palubou podle kapacity, asfaltové parkoviště a čekací řada, WebP s průhledností, ostatní body revize ze 4. 12. trvají. Snímky 6 obrazovek × 5 rozlišení s vizuální kontrolou.
- **Rozhodnutí arbitra Q1 (A).** Vozidlo velikosti 2 zabírá 2 políčka mřížky podél osy jízdy, hýbe se jako celek, blokuje obě políčka, dráha výjezdu začíná od čela. Pravidla, řešič, generátor, `levels:verify`, BRIEF §3 a `API.md` se upraví; dotčené úrovně se přegenerují a certifikují (číslo, seed jako vstup, mechaniky přístavu a výuky zůstávají; odchylky od seedu do reportu). Ve frontě a na palubě zůstávají 2 místa.
- **Rozhodnutí arbitra Q2 (a).** Nepovinné pole `hullSprite` (1–5, výchozí 1) u vzhledů ve `fleet.json` a `port.json`, přiřazené podle nejbližší barvy trupu a pruhu; překryv (ornament, vlajka, zlatý lem) zůstává.
- **Rozhodnutí arbitra Q3.** Plán v1.1 (WP12, WP13 souběžně, pak WP14) schválen s úpravami: WP12 a WP13 mění v `src/content/types.ts` a `validate.ts` jen svou sekci, WP12 se slučuje první; WP12 nejdřív zveřejní kontrakt logiky a sekci `API.md`; WP14 smí začít po kontraktu WP12 a spritech WP13.
- **K potvrzení Petrem.** Ano: vozidlo na 2 políčkách dál bere 2 místa ve frontě i na palubě. Ostatní ne.

## 7. 12. 2026 – WP12 Pravidla dvoupolíčkových vozidel

- **Kontrakt.** `src/game/logic/types.ts`, `CarData` v `src/content/types.ts` a sekce Logika a Úrovně v `docs/plan/API.md`: `[x, y]` je čelo, záď leží hned za ním proti směru šipky; `board.carCell` drží čelo, `cellCar` obě pole; dráha výjezdu od čela, záď se zvlášť nekontroluje (jede jen po polích, která čelo projelo). Mechaniky: závory a jednosměrky jen na prázdných polích (ani na zádi), dvojice, příliv, plachta a led beze změny. K potvrzení: ne.
- **Směrovka na dodávce je vyloučená** (validace i generátor): otočením by záď vjela do pole, které nemusí být volné. Žádná dosavadní úroveň ji neměla. K potvrzení: ne.
- **Zamíchat s dodávkami** míchá zvlášť auta mezi svými poli, svislé dodávky mezi svislými dvojicemi a vodorovné mezi vodorovnými; dodávka si nechává šipku. Úroveň bez dodávek se míchá stejně jako dřív. K potvrzení: ne.
- **Přegenerování.** Generátor dává dodávky na mřížku před auty (čelo, losovaný směr, při neúspěchu další směry a pole) a počítá s jejich dvěma poli při volbě mřížky; kandidát bez dodávky se losuje přesně jako dřív (test „regenerates a stored level byte for byte“). Přegenerovalo se všech 316 generovaných úrovní s dodávkou v 16 přístavech, standardním postupem od kandidáta 0 se stejným číslem úrovně a vzorcem seedu; zachovat původní seed nešlo, protože dodávka na dvou polích mění volbu mřížky, a tím celý zbytek losu. Všech 316 má tedy jiný kandidát (seed) než ve verzi 1.0, seznam po úrovních v `tools/report/levels.md` (sekce „Přegenerování pro dvoupolíčková vozidla“), původní hodnoty v `tools/report/vans-v1.json`. Úrovně bez dodávek se nezměnily. Výuka mechanik i mechaniky přístavů zůstaly. K potvrzení: ne.
- **Ústupky u přegenerovaných úrovní:** dřív bez ústupku 209, `1` 73, `1,2` 17, `1,3` 7, `1,3,3,4` 11; nyní bez ústupku 207, `1` 84, `1,2` 14, `1,3` 5, `1,3,3,4` 7 (širší meze P z 18 na 12 úrovní, o druh mechaniky méně z 11 na 7). Celkem s ústupky 170 z 480 (dřív 168). `levels:verify` 480/480. K potvrzení: ne.
- **Pevná výuka 21 (Split 1)** upravená v `tools/generator/fixed.ts`: žluté auto o pole doprava, záď dodávky na uvolněném poli; řešení, P, K a cílová obsazenost stejné (20, 1, 0, 0). Ostatní pevné úrovně dodávku nemají. K potvrzení: ne.
- **PROTOTYPE.md** byl ověřen s jednopolíčkovou dodávkou; jeho úrovně s dodávkou (21, 60, 80, 99, 100) se do nových pravidel nevejdou. Testy tabulek PROTOTYPE.md se omezily na úrovně bez dodávky a test výslovně ověřuje, že úrovně s dodávkou validace odmítne; případy s dodávkou testují uložené úrovně kampaně a nové testy mechanik. Samotný dokument je mimo hranice WP12 a zůstal beze změny. K potvrzení: ne.

## 7. 12. 2026 – WP13: sprity ve WebP a `hullSprite` vzhledů trajektů

- **Sprity.** `npm run art:sprites` (`tools/art/sprites.ts`, `slice.ts`) řeže archy `<TYP>-<UP|DOWN|LEFT>.png` a `FERRY.png` podle průhlednosti na souvislé oblasti (práh alfa 64), nepatrné odštěpky (pod 5 % největší oblasti) připojí k nejbližšímu spritu do 2 % delší strany archu, jinak zahodí, řadí po řádcích zleva doprava. Na archu musí být přesně 10 vozidel (5 × 2 na šířku, 2 × 5 na výšku), na `FERRY` přesně 5 trupů; jinak skončí chybou s názvem archu a počtem. Haló slabší než práh se kolem spritu maže (arch `CAR-LEFT` má široký poloprůhledný stín, který spojoval sprity). Soubory `src/game/render/sprites/<typ>-<up|down|left>-<barva>.webp` a `ferry-<1..5>.webp`; východ je zrcadlený `left`.
- **Odchylka od zadání.** Dekódování PNG a kódování WebP dál běží v canvasu Chromia z Playwrightu (Node WebP kódovat neumí bez nové závislosti); hledání oblastí je čisté v Node.
- **`hullSprite`.** Nepovinné pole 1–5 (výchozí 1) ve vzhledech (`fleet.json`, `ferrySkin` v `port.json`), zlaté varianty mají stejný trup. Pravidlo: světlý trup (všechny kanály nad 180) je 1 (pruh blíž modré) nebo 2 (pruh blíž červené); ostatní podle odstínu trupu: modrá a tyrkysová (190–270°) je 3, zelená (70–190°) 5, žlutá, oranžová, červená a hnědá 4. Vzhled, který žádný trup nepřipomíná (hnědé, červené trupy), dostal nejbližší podle odstínu.

| Vzhled | Trup | Pruh | Sprite |
|---|---|---|---|
| default | #FFF4DD | #B34830 | 1 |
| captain | #0A4254 | #F2CE3C | 3 |
| gold-line | #122D37 | #D4A72C | 3 |
| amsterdam-ferry | #1D3557 | #E07B24 | 3 |
| athinios-ferry | #FFFFFF | #2A7DE1 | 1 |
| barcelona-ferry | #FFFFFF | #D64541 | 2 |
| copenhagen-ferry | #F2C14E | #C0392B | 4 |
| dover-ferry | #FBFAF5 | #1F3F73 | 1 |
| dublin-ferry | #F6F3EA | #2E8B57 | 1 |
| gdansk-ferry | #5B3A29 | #E0A030 | 4 |
| geiranger-ferry | #2F4F3A | #E9E2CF | 5 |
| gibraltar-ferry | #FFFFFF | #C8102E | 2 |
| hamburg-ferry | #23313F | #C0392B | 3 |
| helsinki-ferry | #FFFFFF | #2B5F9E | 1 |
| honfleur-ferry | #FFFDF7 | #3D5A99 | 1 |
| istanbul-ferry | #F7F2E8 | #B8322F | 2 |
| kotor-ferry | #FFFFFF | #3A6B4C | 1 |
| lisbon-ferry | #F2B705 | #1E3A5F | 4 |
| marseille-ferry | #F4F1EA | #2E86C1 | 1 |
| naples-ferry | #FCF8EE | #D2553A | 2 |
| porto-ferry | #7B2D26 | #F1E3C6 | 4 |
| rovinj-ferry | #F7F3EA | #C8553D | 2 |
| split-ferry | #F4EFE4 | #2C7DA0 | 1 |
| stockholm-ferry | #1F5AA6 | #F2C53D | 3 |
| tallinn-ferry | #E9F1F7 | #2D5A88 | 1 |
| valletta-ferry | #C8102E | #FFFFFF | 4 |
| venice-ferry | #1F2A44 | #C9A227 | 3 |

Oprava 7. 12. 2026 (v1.1 kontrola): výchozí vzhled `default` má trup 1 podle BRIEFu („výchozí = 1“); tabulka byla zkontrolována proti `fleet.json` a všem `port.json`, všech 27 řádků odpovídá datům.

- **K potvrzení Petrem.** Ne.

## 7. 12. 2026 – Kontrola celku v1.1 (manažer)

- Reviewer (opus): major „deník a okna odemčení kreslí zástupné tvary“ opraven (náhledy ze spritů). BRIEF §3 doplněn o míchání ve skupinách (auta, svislá a vodorovná dvoupolíčková vozidla). K potvrzení: ne.
- Codex: opraveno zapisování profilu z neaktuální karty (změna se aplikuje na nejnovější uložený profil), signály `gameplayStart`/`gameplayStop` až po inicializaci SDK a `loadingFinished`, chyba videa uvnitř otevřeného okna (nikdy dvě okna přes sebe), výchozí vzhled trajektu s trupem 1 podle Petrova zadání. K potvrzení: ne.
- QA: 28 scénářů prošlo, včetně profilu z verze 1.0. Vozidlo velikosti 2 na palubě se kreslí jako jeden sprite přes 2 místa (na lichém místě paluby jako dvě auta). K potvrzení: ne.
- Pages z `release/dockside-jam-v1.1`: prostředí `github-pages` větev odmítá (povolené `main` a `release/dockside-jam-v1`). Nastavení dělá Petr; ředitel ověří github.io po merge do `main`.

## 7. 12. 2026 – Verze 1.2: jeden sloupec a pevné měřítko (Petr)

- **Zadání Petra** (doslova v BRIEF, sekce „Jeden sloupec a pevné měřítko s předností“): jeden vystředěný sloupec na všech oknech (trajekty, fronta, parkoviště, tlačítka), pevné měřítko políčka z největší mřížky kampaně, paluba s namalovanými místy v rozměru vozidla, rampa tónovaná barvou aut, bez šipek na prázdných políčkách, úvod a okna úměrně velkému monitoru, názvy přístavů na mapě, `PROTOTYPE.md` podle pravidla dodávek. **Ruší** rozhodnutí „Kontrola celku: rozložení na šířku“ (arbitr A, v1) a „WP10: nízká okna na šířku“ (rozhodnutí 1 B).
- **Arbitr Q1 (B).** Rozložení a pevné měřítko všude podle Petra; na nízkých oknech na šířku (844 × 390, 640 × 360, 568 × 320) jsou políčka menší než 44 px, auta dostanou neviditelnou zásahovou plochu nejvýš do poloviny sousedního políčka, tlačítka pomůcek zůstávají ≥ 44 px (vedle sloupce jen když se pod něj nevejdou). Vědomá výjimka z BRIEF §15 bod 11 s přesnými rozměry v předávací zprávě.
- **Arbitr Q2.** Ve hře se používá kulisa na výšku na plnou výšku uprostřed s rozmazaným pokračováním po stranách; kulisy na šířku zůstávají v repozitáři, ve hře se nenačítají.
- **Arbitr Q3.** Měřítko z dat kampaně: největší šířka a výška mřížky přes všechny úrovně (dnes 6 a 6, žádná mřížka 6 × 6 neexistuje), bez čísla v kódu. Snímky: úroveň 3 (4 × 3) a copenhagen/15 (5 × 5), navíc jedna mřížka 4 × 6 na 844 × 390.
- **Arbitr Q4.** Plán v1.2 schválen s úpravami; manažer spojil WP17 (PROTOTYPE) s WP16.
- **K potvrzení Petrem.** Ano: cíle aut menší než 44 px na nízkých oknech na šířku (výjimka z §15.11). Ostatní ne; „největší mřížka“ ve snímcích je 5 × 5, protože 6 × 6 v kampani není.

## 7. 12. 2026 – WP15 a WP16: dílčí volby (manažer)

- **Zásahová plocha aut (WP15).** `tapReach = min(mezera + políčko/2, (44 − políčko)/2)`, tedy nejvýš do středu sousedního políčka, jak určil arbitr v Q1. Naměřeno: 844 × 390 políčko 18 px a zásah 44 px; 640 × 360 políčko 16 px a zásah 40 px; 568 × 320 políčko 13 px a zásah 34 px. Pevné měřítko pro mřížku 6 × 6 dává políčka pod 44 px i na 390 × 844 a 1366 × 768. Tam zásahová plocha dosahuje 44 px. Při přímém klepnutí vždy vyhraje auto pod prstem. K potvrzení: ano, spolu s výjimkou z Q1.
- **Změna mimo hranici WP15 přijata.** `e2e/shell-helpers.ts` (`levelModule`) a `e2e/navigation.spec.ts` musely vynechat nový modul `?grid`, jinak by podvržená úroveň rozbila načtení hry. Nic jiného se nemění.
- **PROTOTYPE.md (WP16).** Úrovně 21, 60, 80, 99 a 100 jsou upravené podle pravidla dvoupolíčkových vozidel (60 a 80 na mřížce 5 × 4, výhybka úrovně 80 na autě N), metriky jsou přepočítané a testy prototypu obnovené. K potvrzení: ne.
- **Měřítko úvodu a oken (WP16).** `--shell-scale = min(šířka/900, výška/600)` v mezích 1 až 2,5 přes CSS `zoom` na úvodu a na `dialog.window`. Herní okna (pauza, výsledek) se zvětšují také, herní obrazovka měřítko z mřížky. Firefox podporuje `zoom` od verze 126. Ověřený je jen v Chromiu. K potvrzení: ne.

## 7. 12. 2026 – Kontrola celku v1.2: měřítko paluby a trajektu (arbitr)

- **Otázka.** Vizuální reviewer a Codex: auta jsou proti trajektům a sloupci mnohem menší než v předloze, protože paluba spritu trajektu tvoří jen asi 32 % jeho výšky a pojme vozidla v měřítku parkoviště jen při trajektu vysokém asi 5–6 políček. Možnosti: A) ponechat a opravit jen neefektivity rozložení, B) A a ořez horní části trajektu, C) paluba a vozidla na ní zmenšená asi 0,5× proti políčku jako v předloze.
- **1. odpověď arbitra: C.** Faktor paluby je jedna pojmenovaná hodnota. Opraví se i popisky přes trajekty, mezery a slabé čáry paluby. 844 × 390 zůstává výjimkou podle Q1. K potvrzení: ano.
- **Konečné rozhodnutí arbitra: B (C zrušena).** Manažer arbitrovi doslovně předložil Petrovo „stejné měřítko … na palubě“ a „Naložené vozidlo stojí v místě ve stejném měřítku“. Arbitr pak C zrušil, protože obě věty porušuje doslovně. Platí stejné měřítko na parkovišti, ve frontě i na palubě a k tomu:
  - ořez jen vrcholu spritu trajektu (stožár, anténa, horní část můstku); trup, paluba a rampa zůstávají celé, a když ořez vypadá uříznutě, zůstane A;
  - opravy z A: popisky nepřekrývají trajekty, menší mezery, výraznější čáry paluby.
- **Důvod.** Psané zadání má přednost před výkladem poměru z obrázku. B dá asi 15–20 % políčka navíc a jde snadno vrátit.
- **K potvrzení Petrem: ano.** Trajekt je vůči autu větší než v předloze (asi 4–5× místo 3×) a nahoře je ořezaný. Kdyby Petr chtěl poměr z předlohy před stejným měřítkem, stačí jeden faktor paluby (varianta C).

## 7. 12. 2026 – Oprava kontroly celku v1.2: dílčí volby (vývojář, manažer)

- Ořez trajektu je `HULL.crop = 0.2` v `layout.ts` (nejvýš 20 % výšky spritu nahoře, s přechodem do vody); `0` vrací variantu A. Vlajka vzhledu se přesunula ze stožáru na přední část můstku, a tedy i v náhledu „Můj přístav“.
- Na úzkém kotvišti (390 × 844, 844 × 390, 320 × 568) se zobrazuje jen „Přednost“ / „Poté“. Vysvětlení „pokud se auto vejde“ zůstává v DOM.
- Tip „Napřed levá loď“ a ukazatel přílivu jsou v pásu pod hranou mola, na nízkých oknech nad tlačítky.
- Malá mřížka stojí vodorovně uprostřed těsně pod frontou. Volné místo na velkých oknech je nad tlačítky. „Vystředěná“ v Petrově zadání chápe manažer vodorovně. K potvrzení: ne.
- Políčko (copenhagen/15) před → po: 1920 × 1080 51 → 57 px, 390 × 844 40 → 44 px, 2560 × 1440 70 → 78 px, 1366 × 768 35 → 38 px, 844 × 390 18 → 17 px, 568 × 320 13 → 12 px.
- **Tip na nízkých oknech (manažer, 3. kolo kontroly).** Na 844 × 390 a 568 × 320 stojí „Napřed levá loď“ a ukazatel přílivu vlevo od sloupce, u hrany mola vedle levé rampy, stejně jako tlačítka podle Q1 stojí vedle sloupce. Vizuální reviewer chtěl štítek uvnitř sloupce. Pod molem by ale zmenšil políčko na 568 × 320 na 11 px a značky aut by se překrývaly. Bereme to jako minor, protože je to třetí kolo kontroly. K potvrzení: ne.
- **Změna mimo hranici opravy.** `src/ui/introScene.ts`: tónovaná rampa v úvodní scéně, stejná jako ve hře.

## 7. 12. 2026 – Verze 1.3: výzva k otočení a rozložení nábřeží (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce „Výzva k otočení a rozložení nábřeží s předností“. Obsahuje:
  - výzvu „Otoč telefon“ na dotykovém zařízení na šířku s výškou pod 500 px, s pauzou hry;
  - tlačítka hned pod parkovištěm a zbylé místo rovnoměrně nad trajekty a pod tlačítky;
  - drobnosti z v1.2: odznak obsazenosti, čáry paluby na telefonu, karta menu na 2560, probliknutí před kulisou úvodu, krátké štítky „Přednost“ / „Poté“ s vysvětlením v Rozpisu;
  - ověření ve WebKitu přes Playwright.
- **Potvrzeno Petrem.** Z v1.2 už nejsou k potvrzení:
  - poměr trajektu k autu (stejné měřítko na parkovišti, ve frontě i na palubě, ořez vrchu trajektu `HULL.crop`);
  - mřížka 5 × 5 jako největší.
- **Manažer (úměrnost).** Jde o běžnou změnu: plán bez arbitra, dva nezávislé balíčky (WP18 herní obrazovka a výzva, WP19 úvod a WebKit), pak kontrola celku.
- **Manažer: výklad zadání.**
  - Za dotykové zařízení se bere `(pointer: coarse)` a za „na šířku“ `(orientation: landscape)` s výškou okna pod 500 px. Desktop s myší výzvu nedostane ani v nízkém okně a tam dál platí výjimka v1.2 (tlačítka vedle sloupce).
  - Pauza pod výzvou se chová jako ruční pauza (zastavený čas a hlášení portálu `gameplayStop`/`gameplayStart`), jen bez okna pauzy. Po otočení hra pokračuje sama, pokud ji hráč předtím ručně nepozastavil.
  - „Tlačítka hned pod parkovištěm“ znamená hned pod mřížkou aktuální úrovně. Blok trajekty, fronta, parkoviště a tlačítka je kompaktní a zbylá výška se dělí rovným dílem nad trajekty a pod tlačítka. Platí na všech oknech, kde výška zbývá, nejen na desktopu.
  - K potvrzení: ne.

## 7. 12. 2026 – WP18 a WP19: dílčí volby (vývojáři, manažer)

- **WP18: kulisa se posouvá s blokem dolů**, aby rampy zůstaly na hraně nábřeží. Nahoru se neposouvá nikdy. Pás nad ní vyplní rozmazaná kopie s přechodem 32 px. Dole z obrazu odjede pás dlažby, což je odchylka od pravidla 4. 12. „kulisa vždy celá na výšku“. Plyne to z Petrova „zbylé místo rovnoměrně nad trajekty a pod tlačítka“. Manažer volbu přijímá s podmínkou kontroly vizuálním reviewerem. K potvrzení: ne.
- **WP18:**
  - Odznak obsazenosti je na přídi můstku nad palubou, popisek „čeká na druhou loď“ uprostřed paluby.
  - Čáry paluby mají tloušťku `max(3px, 0.06 × políčko)` (token `--deck-line-min`).
  - Nízká desktopová okna dostala stejné svislé vystředění bloku.
- **WP19:**
  - „Okraj scény“ je obdélník `.home-picture`. Šířku rozložení úvodu omezuje `--picture-width`.
  - Ve WebKitu `aspect-ratio` a `cqw` pod CSS `zoom` dávaly dvojnásobné měřítko. Scéna úvodu proto používá výslovnou výšku a `--scene-w`.
  - Projekt `webkit` v Playwrightu běží jen s `E2E_WEBKIT=1` (Desktop Safari) a pouští jen `webkit-smoke.spec.ts`. CI ho nespouští.

## 7. 12. 2026 – Kontrola celku v1.3: nálezy a opravy (manažer)

- **Codex (2 major, opraveno):**
  - okna z fronty shellu se otevírala nad výzvou k otočení, teď čekají, dokud výzva nezmizí;
  - zástupná kompozice úvodu mizela po 3 s i bez načtené kulisy, teď zůstává až do dekódování aktuálního obrázku.
- **Vizuální reviewer (2 major, WebKit, opraveno):**
  - Ve WebKitu se nevykreslila rozmazaná vrstva `.home-fill` velká jako okno 2560 na 2x displeji. Vrstva je teď čtvrtinová, s `blur/4` a zvětšená.
  - Herní snímek WebKitu byl v jiném stavu (jiný profil). Je přefocený ve stavu snímků Chromia a rozdíl vykreslení se nenašel (`zoom`, `mask`, `cqw`).
- **Štítky přednosti.** Na úrovni 3 se nezobrazují, protože trajekty mají různé barvy a přednost tam nerozhoduje. Je to dosavadní chování. „Všude stejný krátký text“ manažer chápe jako „kde se štítky zobrazují“. K potvrzení: ne.

## 7. 12. 2026 – Verze 1.4: přestavba herní obrazovky podle předlohy (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce „Přestavba herní obrazovky podle předlohy s předností“. Je nadřazené všem dřívějším pravidlům rozložení.
- **Co ruší:**
  - pevné měřítko podle největší mřížky (v1.2, v1.3, i potvrzení „největší mřížka 5 × 5“ jako základ měřítka);
  - arbitrovo rozhodnutí B „stejné měřítko na palubě“, protože na palubě se teď auto smí zmenšit;
  - kompaktní nábřeží v1.3 tam, kde se rozchází s pásy podle podílu výšky.
- **Nově:** políčko = šířka parkoviště / počet sloupců mřížky úrovně, při vysoké mřížce omezené výškou pásu.
- **PR se nemerguje.** Petr to říká výslovně a platí to i pro ředitele. Po dokončení se PR jen převede z konceptu.
- **Upravené zadání (Petr, týž den).** Původní text v BRIEF nahradilo upravené znění:
  - bod 2: směr ukazují bílé chevrony na asfaltu těsně před přední částí auta a nesmí auto překrývat;
  - nový bod 6: nejdřív náčrt rozložení (úroveň 5, 390 × 844 vedle předlohy) a pokračovat až po Petrově OK.
- **Arbitr: zobrazení informací bez symbolů na autech.**
  1. Směr: sprite podle směru. Chevrony viz upřesnění manažera níže.
  2. „Symboly barev“: malý tvar v rohu auta jen při zapnutém nastavení, výchozí stav vypnuto. Nastavení je v pauze i v nastavení úvodu. K potvrzení: ano.
  3. Mechaniky:
     - ×2 odpadá, dodávka je přes 2 políčka;
     - plachta je kreslená přes auto;
     - led je námraza přes auto s malým číslem zbývajících klepnutí přímo v ledu;
     - výhybka: zahnutý chevron na asfaltu před autem s číslem cílového trajektu v malém bílém kolečku na asfaltu;
     - páry: namalovaná čára na asfaltu mezi auty;
     - brány a jednosměrky zůstávají jako malba na asfaltu.
     - Riziko čitelnosti (led a výhybka na největší mřížce 390 × 844) ověří vizuální reviewer.
  4. Pořadí trajektů: pozdější trajekt je ztlumený a jeho rampa je zavřená pruhovanou zábranou. Bez čísel a štítků. U různobarevných trajektů se nezdůrazňuje nic.
  5. Příští trajekty jsou jen v okně Rozpis, žádná vlajka. K potvrzení: ano, hráč ztrácí přehled o příštím trajektu na hlavní obrazovce.
  6. Obsazenost a volná místa ukazují samotná namalovaná místa. Texty „N volných míst“ a „0/1“ jsou pryč.
  7. Tlačítka:
     - Zpět a Zamíchat jsou velká kulatá;
     - menší kulaté tlačítko otevře panel s „+1 místo“ a „Rozpis“;
     - pauza zůstává v záhlaví;
     - příliv je malá vlnka v záhlaví (jen v přístavech s `tide`), fáze moře se ukáže na kulise;
     - tip „Napřed levá loď“ je jen v Rozpisu.
- **Upřesnění manažera k chevronům (podle upraveného bodu 2).** Chevrony začínají hned za přední hranou auta ve směru jízdy:
  - když je políčko před autem prázdné, leží v něm;
  - když je obsazené, zmenší se do mezery mezi políčky a nikdy nepřekryjí žádné auto;
  - u výjezdu z mřížky leží v okrajovém pruhu parkoviště.
  - Arbitrovo „při blokaci šipku vynechat“ tím nahrazuje Petrovo nové znění. K potvrzení: ne.
- **Postup.** Nejdřív balíček WP20 jen pro náčrt rozložení (pásy sloupce, parkoviště přes celou šířku, velká auta, fronta P, tlačítka). Pak náčrt Petrovi přes ředitele. Zbytek (WP21) až po jeho OK.

## 7. 12. 2026 – WP20 rozložení: dílčí volby (vývojář, manažer)

- **Trajekty:**
  - na telefonu se trajekt rozšíří nejvýš na 40 % šířky sloupce, aby sahal k 9 % výšky (při 35 % by horní hrana byla na 13,9 %); na 1920 × 1080 má 35 %;
  - středy trajektů jsou na 28 % a 72 % šířky.
- **Sloupec:**
  - šířka je nejvýš 941 : 1672 (poměr předlohy) a sloupec je vystředěný;
  - fronta a parkoviště mají okraj 8 px od hrany sloupce.
- **Políčko:** šířka parkoviště / sloupce mřížky, u vysoké mřížky omezené výškou pásu. Úroveň 5: 86 px na 390 × 844, 118 px na 1920 × 1080.
- **Fronta:** auta ve frontě jsou menší z políčka a místa (68 px na 390 × 844). Fronta je užší než parkoviště a mají jiný počet míst.
- **Tlačítka:**
  - velká kulatá tlačítka mají jen ikonu (název je v `aria-label`);
  - malé tlačítko „Další“ otevírá panel s „+1 místo“ a „Rozpis“; po „+1 místo“ se panel nezavírá;
  - připomínka přednosti jednou rozpulzuje tlačítko „Další“ místo tipu. Lekce úrovně 2 už tip nezobrazuje a vysvětlení je v Rozpisu.
- **Paluba:** místa na palubě se zmenší na velikost paluby. Arbitrovo B je zrušené zadáním v1.4.
- **Změna mimo hranici přijatá manažerem.** `campaign.spec.ts`, `ads.spec.ts`, `release-visual.spec.ts`, `shell.spec.ts` a `webkit-smoke.spec.ts` otevírají panel „Další“ před Rozpisem nebo „+1 místo“. `campaign.spec.ts` už nečeká odstraněné `.next-ferry` a `.ferry-info`.
- K potvrzení: ne.

## 7. 12. 2026 – Verze 1.4: náčrt rozložení schválen, jeden pohled jako předloha (Petr)

- **Rozložení náčrtu WP20 Petr schválil.** Doplnění je doslova v BRIEF („Doplnění po náčrtu: jeden pohled jako předloha“):
  - celá hrací plocha v šikmém pohledu kulisy (~60°), políčko zkrácené do hloubky (0,85–0,9 šířky);
  - asfalt s texturou a kamenný obrubník;
  - opotřebované bílé čáry a chevrony;
  - stín pod auty;
  - fronta P namalovaná na dlažbě;
  - trajekt v barvě nákladu, rampa jako sklopený nájezd, stání na palubě v perspektivě;
  - textury generuje Petr podle přesné specifikace, ne gradient;
  - rozlišitelná oranžová, červená a žlutá.
- **Potvrzeno Petrem, už není k potvrzení:**
  - „Symboly barev“ jsou ve výchozím stavu vypnuté;
  - další trajekty jsou jen v Rozpisu;
  - trajekt má na telefonu šířku 40 %;
  - platí rozhodnutí arbitra o mechanikách.
- **Postup.** Nejdřív specifikace textur (`docs/art/PROMPTY.md`, sekce „Herní plocha v1.4“) a nejlepší náčrt bez nich, s jasně označenými částmi, které na textury čekají. Pak STOP do Petrova OK a textur.

## 7. 12. 2026 – Verze 1.4: doplňky A–D (Petr) a nový náčrt

- **Doplňky Petra** jsou doslova v BRIEF, sekce verze 1.4: „Doplněk A: barva hrací plochy“, „Doplněk B: tlačítka“, „Doplněk C: na šířku kulisy L“, „Doplněk D: kulisa přes celou obrazovku, bez rozmazaných boků“ a „Postup po doplňcích A–D“. Do BRIEF se dostaly až v tomto běhu: předchozí manažer skončil s koncem session dřív, než je zapsal. Text „Doplnění po náčrtu“ v BRIEF je úplný (body 1–8, potvrzení a požadavek na nový náčrt).
- **Co doplňky C a D ruší:**
  - pravidlo „jeden sloupec všude“ z v1.2 (BRIEF, „Jeden sloupec a pevné měřítko s předností“) a „Platí dál: jeden vystředěný sloupec“ z úvodu v1.4. Na šířku (desktop a každé okno na šířku mimo telefon s výzvou k otočení) se hraje na kulise L s trajekty a frontou vlevo a parkovištěm vpravo. Na výšku zůstává sloupec s pásy v1.4;
  - pravidlo v1 (revize 4. 12. 2026, potvrzené ve v1.2) „kulisa vždy celá na výšku, horní pás s památkami se nikdy neořezává, okraje vyplní rozmazané pokračování“ a zarovnání kulisy podle linie ramp v §9. Kulisa hry, úvodu i mapy je cover a herní prvky se počítají ze souřadnic kulisy. Rozmazané okraje zůstávají jen jako záloha pro okna širší než 16:9.
- **Měřítko na šířku (C):** auto má na parkovišti, ve frontě i na palubě stejnou velikost a vůči trajektu poměr z předlohy. Když se scéna nevejde, zmenší se celá jedním faktorem. Výjimka v1.4 na výšku (auto se smí na palubě zmenšit) na šířku neplatí.
- **Dílčí volby manažera** (k potvrzení: ne):
  - Náčrt pokrývá herní obrazovku. Cover úvodu a mapy (D4) a snímky na všech pěti rozlišeních (D6) přijdou v kole po Petrově OK.
  - Okno širší než 16:9: scéna má stejné měřítko jako okno 16:9 téže výšky (kulisa oříznutá nahoře a dole o stejných ~8 %) a boky vyplní rozmazané pokračování (záloha podle D5).
  - Textury a obrázky tlačítek se nenahrazují přechodem barev. Náčrt je ukáže v nejlepší podobě bez nich a části, které čekají na obrázky, jsou v náčrtu a ve zprávě označené. Specifikace jsou v `docs/art/PROMPTY.md`, sekce „Herní plocha v1.4“.
- **Postup.** Balíček WP21a „view-sketch“ ve worktree `.worktrees/wp21-view`: jednotný šikmý pohled, teplý asfalt, tlačítka podle B, rozložení na šířku podle kulisy L a cover. Kontrola náčrtu jedno kolo (visual reviewer, opravují se jen blocker), pak náčrt Petrovi a STOP do jeho OK.

## 8. 12. 2026 – Verze 1.4: náčrt 2 (WP21a) a kontrola náčrtu

- **Náčrt 2** je na větvi `wp/wp21-view` (commit `b79c9df`, worktree `.worktrees/wp21-view`), do `release/dockside-jam-v1.4` se mergne až po Petrově OK a po code review celého WP21. Kontroly manažera: lint, typecheck, test, build OK; e2e `game-screen` a `rotate-prompt` 78 prošlo.
- **Měřítko auto : trajekt na šířku (C)** (rozhodnutí manažera, k potvrzení: ano). Předloha sama má auto na palubě 0,74× menší než na parkovišti, doplněk C ale chce stejnou velikost auta všude. Poměr k trajektu se proto bere podle auta na palubě (předloha 0,208 šířky trupu, náčrt 0,19, tj. −7 až −9 %). Proti autu na parkovišti předlohy (0,281) je auto o 31 % menší. Druhá možnost (poměr podle parkoviště) by zvětšila trajekty o 35 % a scéna by se musela celá zmenšit, aby se trajekty vešly do moře. Rozdíl dorovná hlubší paluba nových trupů (PROMPTY, FERRY-<n>-PAINT).
- **Parkoviště na šířku je menší ostrov na náměstí** (důsledek C: jedno měřítko celé scény a políčko 122 px omezené velikostí trajektu; k potvrzení: ano).
- **Stav na snímku úrovně 5:** rovinj/5 nedosáhne stavu 1 čekající + 1 na palubě (prohledáno do šířky), náčrt ukazuje 2 čekající + 1 na palubě. K potvrzení: ne.
- **Největší mřížka kampaně:** kotor/15 (5 × 5).
- **Kontrola náčrtu (visual reviewer, 1 kolo, Petr: jedno kolo stačí):** bez blockeru. Rampy na hraně nábřeží splněno (0 px), odstín asfaltu splněn (ΔE2000 0,4–0,6). Otevřené major, opraví se ve stavbě po OK a po dodání obrázků:
  - jednotný pohled zatím nesplněn: místa na palubě jsou ploché obdélníky (na kotor/15 přesahují přes zábradlí), rampa je bez tloušťky, sklonu a stínu, parkoviště a fronta působí jako deska bez obrubníku s boční hranou, auta na parkovišti bez stínu;
  - přechod asfaltu do dlažby je ostrý světlý rám bez prachu;
  - fronta P má tmavé zaoblené rámečky míst (působí jako krabice);
  - poměr auto : trajekt na šířku (viz výše).
  - Minor: tlačítka na 1920 stojí na kamenném lemu kulisy; plaketa počtu na telefonu 18 px; v 5 × 5 auta přesahují čáry; auto na palubě na telefonu 29 px.

## 8. 12. 2026 – Verze 1.4: Petr k náčrtu 2, parkoviště a fronta ve 3D

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Po náčrtu 2: parkoviště a fronta ve 3D“. Směr náčrtu 2 je OK, hlavní problém je rovné (2D) parkoviště a fronta.
- **Rozhodnuto Petrem (dřívější body „k potvrzení“ z 8. 12. tím končí):**
  - **B1:** velikost auta se řídí parkovištěm podle předlohy (auto vyplní stání), fronta má stejnou velikost aut, na palubě se auto zmenší tak, aby se vešlo (v předloze asi o čtvrtinu). Nahrazuje volbu manažera „poměr podle auta na palubě“.
  - **B2:** na šířku parkoviště vyplní náměstí (s okrajem) a trajekty vyplní moře, každé se škáluje samo. Ruší na šířku „zmenši celou scénu jedním faktorem“ a „nikdy přes celou plochu roztažené“ z doplňku C. Políčka zůstávají čtvercová v rovině parkoviště a v perspektivě.
- **Postup:** rychlý náčrt jen parkoviště a fronty P v perspektivě roviny (úroveň 5, 390 × 844, vedle předlohy), sbíhání změřené z předlohy, jedno kolo vizuální kontroly zaměřené na to, jestli plocha působí 3D. Pak STOP do Petrova OK. Práce pokračuje ve `wp/wp21-view` nad náčrtem 2. Nepushovat, nemergovat.

## 8. 12. 2026 – Verze 1.4: Petr dodal obrázky herní plochy

- **Petr dodal všech 12 obrázků** podle PROMPTY „Herní plocha v1.4“ do `~/Documents/Projekty/hry/dockside-jam-obrazky/hotove/`: ASPHALT, PAINT-WEAR, CURB, RAMP, BUTTON-ROUND, BUTTON-ROUND-PRESSED, BUTTON-PLAQUE, FERRY-1-PAINT až FERRY-5-PAINT.
- **Petrovy poznámky (doslova):**
  > - ASPHALT: průměr barvy dorovnaný na #907f79.
  > - PAINT-WEAR: bílá s alfou ~75 % a průhlednými ošoupanými místy.
  > - CURB: pásy neodpovídají přesně 112/128 px – řezy 9-slice změř z obrázku.
  > - FERRY-*-PAINT: celý trup v barvě nákladu (jako v předloze), ne jen pruh; bez rampy. Některé trupy se v archu dotýkají, takže je řež pevnou mřížkou 5 × 2, ne podle průhlednosti. Rozšiř art:sprites o tyto archy.
  > - Všechny obrázky vizuálně zkontroluj ve hře; když něco nesedí, napiš mi přesně co a vygeneruju to znovu.
  >
  > Zapoj je a pak pokračuj podle mé předchozí zprávy (parkoviště v perspektivě – nejdřív náčrt jen parkoviště a fronty na 390 × 844, pak čekej na OK).
- **Důsledky:** řezy CURB se měří z obrázku, ne ze specifikace. Archy FERRY-<n>-PAINT se řežou pevnou mřížkou 5 × 2 a `art:sprites` se o ně rozšíří (WP04 vlastní `tools/`, rozšíření skriptu povoluje manažer v rámci WP21; `package.json` beze změny, pokud skript už existuje). Celý trup je v barvě nákladu, takže tónovaný pás z náčrtu 2 odpadá.
- **Postup:** náčrt WP21b (parkoviště a fronta v perspektivě, 390 × 844) použije ASPHALT, PAINT-WEAR a CURB. Ostatní obrázky (RAMP, tlačítka, trupy) se zapojí v kole po Petrově OK, pokud je vývojář nezapojí už teď bez zdržení náčrtu. Obrázek, který ve hře nesedí, se Petrovi nahlásí přesně: soubor, co je špatně, jak upravit prompt.

## 8. 12. 2026 – Verze 1.4: symboly barev zrušené (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Symboly barev zrušené“.
- **Co ruší:**
  - BRIEF §9: symbol barvy na autě, trajektu, frontě, palubní a příští kartě a v Rozpisu, tvary a barvy tvarů v tabulce barev, nášivky s kontrastním okrajem a pravidlo o rozlišení bez barev (přístupnost barev);
  - rozhodnutí arbitra v1.4, bod 2 („Symboly barev“ jako malý tvar v rohu auta při zapnutém nastavení);
  - Petrovo potvrzení „Symboly barev ve výchozím stavu vypnuté“ (Doplnění po náčrtu). Volba v nastavení nebude.
- **Co zůstává:** název barvy v `aria-label` a jako text v Rozpisu (není to symbol).
- **Nově:** barvy aut musí být rozlišitelné samy. Měří se ΔE2000 mezi všemi dvojicemi 10 barev na spritech, hlavně O/R/Y a W/šedá/K na telefonu. Dvojice pod prahem se nahlásí Petrovi s archem, barvou a přesnou úpravou promptu.
- **Postup:** samostatný malý balíček WP22 no-symbols (worktree `.worktrees/wp22-nosymbols`), souběžně s WP21b, protože jde o jiné soubory (Rozpis, úvodní scéna, symboly, testy). Práh rozlišitelnosti zvolil manažer: ΔE2000 ≥ 20 pro každou dvojici barev karoserie (k potvrzení: ne).

## 8. 12. 2026 – Verze 1.4: náčrt 3 (parkoviště a fronta v perspektivě), WP22 a rozlišitelnost barev

- **WP21b** (`wp/wp21-view`, 1b777d0, fa14519): parkoviště a fronta jako roviny v CSS 3D (`rotateX` 16° podle předlohy), auta svislá a zmenšená podle hloubky, ASPHALT, PAINT-WEAR a CURB zapojené. Náčrt `docs/design/v14/sketch3-plane-l5-390x844.png` ve větvi.
- **Odchylka od kritéria hloubek řad** (rozhodnutí manažera, k potvrzení: ne): předloha je malba a její řady nejsou pravidelné (156 / 217 / 187 px, prostřední nejhlubší). Skutečná perspektiva se sbíháním změřeným z předlohy (0,858, náčrt 0,864) dává pravidelně se zkracující řady (0,909 a 0,905). Poměr šířek, světlo a velikost aut odpovídají předloze. Kritérium ±2 p. b. pro hloubky řad se nepoužije.
- **Visual reviewer náčrtu 3 (1 kolo):** plocha se čte jako 3D rovina, bez blockeru. Otevřené major na stavbu po OK: přední stěna obrubníku 2,2 px proti 6 px v předloze; prázdná stání nejsou ohraničená každé zvlášť (C „každé stání ohraničené“). Minor: zkracování řad mírné, obdélníkový stín pod autem, ošoupání čar není vidět.
- **WP22 no-symbols** (mergnuto do `wp/wp21-view`, fc87afa): symboly barev pryč z kódu, CSS, tokenů a testů (volba „Symboly barev“ nikdy nevznikla). Opravena chyba řezání archů z v1.1: 16 spritů autobusů a kamionů nahoru a dolů mělo jinou barvu, než říká jejich název (např. oranžový autobus jedoucí nahoru se kreslil fialově). Zdrojové archy byly správně, chyba byla v `tools/art/slice.ts`. Nový e2e `sprite-colours.spec.ts` hlídá barvu každého spritu. Review: 1 major (test v CI přeskočený) opraven, minor opraveny; zbývá minor: `readProfile` propouští neznámá pole profilu (WP03).
- **Rozlišitelnost barev** (ΔE2000, nejmenší přes všechny archy, práh 20): pod prahem je jen R/O 14,2 (VAN-UP). O/Y 23,5, R/Y 39,5, W/K 52,9, W proti plachtě 20,6, K proti plachtě 28,7. Petrovi navržena tmavší červená (#B80C0C) ve všech arších vozidel; oranžová zůstává.
- **Obrázky:** ASPHALT v pořádku. PAINT-WEAR přegenerovat (skoro žádná ošoupaná místa). CURB funguje, přegenerování volitelné. Prompty jsou v PROMPTY.

## 8. 12. 2026 – Verze 1.4: Petr k náčrtu 3 („ještě ne“)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Po náčrtu 3: ještě ne“:
  > 1. Auta: sprite auta vyplní stání jako v předloze – cca 85 % šířky políčka (vodorovné auto) a 85 % hloubky (svislé), ne 65 %. Auto stojí uprostřed stání.
  > 2. Parkoviště vyplní svůj pás: když má úroveň méně řad, zvětši políčka (omezeno šířkou), ať pod mřížkou nezůstává prázdná dlažba. Plocha parkoviště = mřížka + obrubník.
  > 3. Perspektiva musí být vidět: boky parkoviště a fronty se sbíhají (dole o ~10 % širší než nahoře), zadní řady menší. Teď jsou boky svislé.
  > 4. Trajekty: zapoj nové obrázky FERRY-1-PAINT až FERRY-5-PAINT (celý trup v barvě nákladu) a ASPHALT, PAINT-WEAR, CURB, RAMP, BUTTON-* z dockside-jam-obrazky/hotove/. Místa na palubě kresli v perspektivě paluby (lichoběžník, obrys čar + ikona auta jako v předloze), ne bílé obdélníky; naložené auto stojí na palubě se stínem.
  > 5. Porovnání: náčrt ukazuj kromě 390 × 844 i v okně 9:16 (např. 432 × 768), kde se dá srovnat s předlohou 1:1 – včetně měření: šířka políčka, šířka auta v políčku, šířka trajektu vůči šířce obrazovky.
  >
  > Pošli náčrt 4 (úroveň 5, 390 × 844 a 432 × 768 vedle předlohy) a čekej na OK.
- **Upřesnění ředitele a manažera** (k potvrzení: ne):
  - Bod 3: sbíhání musí být vidět okem. Spodní hrana vnějšího obrubníku parkoviště i fronty má být asi o 10 % širší než horní (změřit i pohledem). Viditelné sbíhání má přednost před změřeným úhlem 16°: když ho 16° s nynější perspektivou nedá, mění se síla perspektivy nebo výška pohledu.
  - Bod 4: zapojí se všechny zbývající obrázky (FERRY-*-PAINT řezané mřížkou 5 × 2 a rozšíření `art:sprites`, RAMP, BUTTON-*). PAINT-WEAR a CURB mohou přijít znovu, jejich parametry musí jít snadno vyměnit.
  - Bod 5: pro obě okna se měří šířka políčka, šířka auta v políčku (%) a šířka trajektu vůči šířce obrazovky, vždy vedle hodnoty předlohy.
  - Při úpravě políček podle bodu 2 se opraví i majory z kontroly náčrtu 3 (přední stěna obrubníku, každé stání ohraničené), protože jde o stejnou plochu.
  - Kontrola: jedno kolo vizuální kontroly, která projde Petrovy body 1–5 jeden po druhém.

## 8. 12. 2026 – Verze 1.4: červená auta přebarvená skriptem (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Červená auta přebarvená skriptem“:
  > Dockside Jam v1.4 – červená auta nepřegenerovávej v ChatGPT. Přebarvi červené sprity všech vozidel skriptem (posun do karmínové kolem #B80C0C, světla max #E04040, bez oranžového nádechu; oranžová zůstává #F26B09). Pak přepočítej ΔE2000 všech dvojic a do náčrtu 4 přidej tabulku. Skript dej do nástrojů pro sprity (art:sprites), ať jde zopakovat. PAINT-WEAR a CURB přegeneruju podle PROMPTY.md.
- **Upřesnění ředitele** (k potvrzení: ne): přebarvení je deterministický krok uvnitř `art:sprites` nad zdrojovými archy, ne ruční úprava výstupu, takže nový běh skriptu dá stejný výsledek. Test hlídá, že červená je v karmínovém cíli a oranžová se nezměnila. ΔE2000 se přepočítá pro všechny dvojice (O/R/Y, W/šedá/K a plachta) a tabulka jde s náčrtem 4. PAINT-WEAR a CURB přegeneruje Petr, ve hře musí jít vyměnit.
- **Postup:** součást WP21c (náčrt 4).

## 8. 12. 2026 – Verze 1.4: náčrt 4 (WP21c)

- **WP21c** (`wp/wp21-view`, b5235a1, 6078c19):
  - auta vyplní stání (obrázek 0,89 / 0,85);
  - parkoviště vyplní pás;
  - viditelné sbíhání (obrubník parkoviště 0,886, fronty 0,881; úhel 16° zůstal, upravená síla perspektivy);
  - zapojené všechny obrázky: trupy FERRY-*-PAINT řezané mřížkou 5 × 2, RAMP, BUTTON-*, povrchy přes `tools/art/surfaces.ts`;
  - paluba v perspektivě;
  - červená přebarvená skriptem v `art:sprites`.
  Kontroly manažera: lint, typecheck, test, build OK. Vývojář: celá e2e v Chromiu 202 prošlo, WebKit smoke 3.
- **Fronta bere hloubku z pásu parkoviště**, aby auto ve frontě mělo stejnou velikost jako v zadní řadě (B1). Na 432 × 768 je proto políčko menší (0,191 šířky okna). Předloha má 0,241, ale jen 3 sloupce, úroveň 5 jich má 4. K potvrzení: ne.
- **Červená:** průměr karoserie #be090a, oranžová beze změny. R/O je 23,4 na průměrných barvách, ale nejhorší sprite (BUS-LEFT) má 19,0, tedy těsně pod prahem 20. Otevřený bod: buď o stupeň tmavší cíl, nebo přijmout. Rozhodne Petr nad náčrtem.
- **Visual reviewer náčrtu 4 (1 kolo):** bez blockeru.
  - Major, otevřené pro stavbu po OK: stín naloženého auta na palubě není čitelný; lichoběžník paluby je skoro obdélník.
  - Minor: zadní řady jen o ~13 % menší; karoserie podél stání vyplňuje méně než v předloze; obrubník tenčí; užší políčko kvůli 4 sloupcům.
- **Obrázky:**
  - ASPHALT, RAMP a BUTTON-* jsou v pořádku.
  - PAINT-WEAR a CURB: Petr je přegeneruje podle PROMPTY.
  - FERRY-*-PAINT: trupy se dotýkají a mají různou šířku (293–312 px). Do promptu doplnit: „at least 24 px of fully transparent space between neighbouring ferries, all ten hulls exactly the same width“.

## 8. 12. 2026 – Verze 1.4: Petr k náčrtu 4 („zatím ne OK“)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Po náčrtu 4: ještě jedno kolo“:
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
- **Co ruší:**
  - obrubník kolem parkoviště a fronty (Doplnění po náčrtu bod 2, Doplněk A „obrubník + písek/prach“, Po náčrtu 2 bod A3) a obrázek CURB; okraj plochy je tenký, světlý a prolnutý do dlažby jako v předloze;
  - kreslení čtvercových políček: každé auto má stání podle svého směru (svislé auto úzké a dlouhé, vodorovné široké a krátké), auto ho vyplní na 85–90 % v obou rozměrech. Logická mřížka úrovně a pravidla tahu se nemění.
- **Volba manažera ke stáním** (k potvrzení: ne): logická buňka zůstává; stání se kreslí kolem auta v jeho směru (délka auta podél směru, šířka napříč, auto 85–90 % stání), v pravidelném rastru buněk. Prázdná buňka je holý asfalt bez vlastního rámu, takže nevznikají velká pole různých velikostí. Dvoupolíčková vozidla mají jedno stání přes dvě buňky.
- **Hustá úroveň pro srovnání (bod 3):** úroveň kampaně se 3 sloupci a nejvyšším počtem aut na začátku; vybere vývojář a zapíše ji do měření.
- **Červená (bod 7):** cíl se ztmaví tak, aby ΔE2000 R/O byla aspoň 20 i v nejhorším spritu. Test se upraví na nový cíl.
- **Obrázky:** CURB se přestává používat. RAMP a okraj plochy: když je bez nového obrázku nejde udělat, pošle se Petrovi přesná specifikace a pokračuje se nejlepší verzí s nynějšími obrázky. PAINT-WEAR se zapojí, až ho Petr dodá.
- **Postup:** WP21d sketch5 ve `wp/wp21-view`, jedno kolo vizuální kontroly, pak STOP do Petrova OK. Nepushovat, nemergovat.

## 8. 12. 2026 – Verze 1.4: jízdní pruhy místo stání, nový PAINT-WEAR (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Oprava k bodu 2 náčrtu 4 a nový PAINT-WEAR“:
  > Nový PAINT-WEAR je v /Users/petrstastny/Documents/Projekty/hry/dockside-jam-obrazky/hotove/PAINT-WEAR.png (1024×1024, bílá 100 % + plně průhledná ošoupaná místa 23 %, dlaždice bez švu). Zapoj ho do náčrtu 5; fullAlpha převod už není potřeba, krytí je binární.
  > Oprava k bodu 2: předloha nemá mřížku stání, ale jízdní pruhy s bílými čárami a směrovými šipkami, ve kterých auta stojí natěsno. Udělej to stejně jako v předloze – čáry oddělují pruhy, ne jednotlivá auta.
- **Co ruší:** stání pro každé auto z bodu 2 „Po náčrtu 4“ i volbu manažera ke stáním (LOG výše). Parkoviště má jízdní pruhy oddělené tenkými bílými čarami, se směrovými šipkami, a auta v nich stojí natěsno jako v předloze. Vyplnění auta 85–90 % platí dál vůči šířce pruhu a rozteči aut.
- **PAINT-WEAR:** nový soubor (bílá 100 %, 23 % plně průhledných míst) se zapojí bez převodu `fullAlpha`.
- **Hustá úroveň pro srovnání** (volba manažera, k potvrzení: ano): Petr napsal „3 sloupce, podobné úrovni 12 v předloze“, ale předloha má 4 sloupce. Náčrt 5 proto ukáže marseille/15 (3 × 6, nejvíc aut ze 3sloupcových úrovní), rovinj/12 (4 × 3 jako předloha) a úroveň 5. Petr vybere, kterou hustou úroveň chce pro srovnání dál.
- **Výsledky prvního průchodu WP21d** (stání, a63bb6c až 44cf5f6):
  - zadní řada o 27,5 % menší;
  - sbíhání boků 0,61–0,67 (předloha 0,858, Petr chtěl víc);
  - asfalt světlejší, ΔE k předloze asi 9;
  - R/O 22,9;
  - rampa skloněná deska bez nového obrázku.
  Pruhy se doplní ve stejném balíčku.

## 8. 12. 2026 – Verze 1.4: náčrt 5 (WP21d)

- **WP21d** (`wp/wp21-view`, a63bb6c až 6a4e1b3):
  - obrubník a CURB pryč, asfalt světlejší (L 65–67, ΔE k předloze 7–9);
  - jízdní pruhy místo stání, auto 0,86–0,88 pruhu i rozteče;
  - zadní řada o 25,5 % menší, sbíhání parkoviště 0,63–0,70;
  - paluba ve 2 sloupcích, vzadu užší (0,80–0,89);
  - rampa jako skloněná deska;
  - červená o stupeň tmavší (R/O nejméně 22,9);
  - nový PAINT-WEAR bez fullAlpha.
  Kontroly manažera: lint, typecheck, test, build OK. Vývojář: celá e2e v Chromiu 204 prošlo.
- **Šipky pruhů** (volba vývojáře, k potvrzení: ano): samostatné šipky pruhů nejsou. Pruhy v našich úrovních nemají jeden směr (auta v pruhu míří proti sobě a mění se po zamíchání), směr ukazují chevrony před auty.
- **Visual reviewer náčrtu 5 (1 kolo):** bez blockeru. Splněno: zadní řada, červená, auto v pruhu číselně, obrubník pryč. Major, otevřené:
  - rampa pořád působí plochá, chce nový obrázek RAMP-3D;
  - asfalt má ostrou hranu, není prolnutý; u marseille/15 je úzký ostrov;
  - velká prázdná pole v řídkých řadách a slabé čáry a šipky pruhů;
  - marseille/15 působí řídce, hustotou je předloze blíž rovinj/12.
  Minor: nejmenší auto bez dosahu 40,8 px (s dosahem 46 px), trajekt o 10 % širší, slabý stín na palubě, PAINT-WEAR na snímku sotva znát.

## 8. 12. 2026 – Verze 1.4: Petr k náčrtu 5 („NE, krok zpátky“)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Po náčrtu 5: NE, doslovně podle předlohy“:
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
- **Co ruší:** cíl 25–30 % a silnější sbíhání z „Po náčrtu 4“ bod 6. Perspektiva se vrací na úroveň předlohy: zadní řada nejvýš o 10–15 % menší, parkoviště skoro obdélník.
- **Rozhodnuto Petrem (dřívější body k potvrzení):**
  - srovnávací úroveň je rovinj/12, úroveň 5 už se neukazuje;
  - chevrony před auty místo samostatných šipek pruhů bere, musí ale být stejně výrazné jako šipky v předloze;
  - RAMP-3D dodá Petr, do té doby zůstává nynější rampa.
- **Upřesnění ředitele a manažera** (k potvrzení: ne):
  - Náčrt 6 se doslovně měří proti předloze v pixelech.
  - Velikost parkoviště se bere z pásu, ne z pevného měřítka buňky ani z velikosti mřížky: asi 95 % šířky okna a výška až k tlačítkům.
  - Šířka auta odpovídá šířce auta v předloze jako podíl šířky okna.
  - Manažer před odesláním porovná složené snímky sám a když náčrt předlohu viditelně nepřipomíná, nechá ho opravit. Dvakrát po sobě „NE“ nesmí přijít.

## 8. 12. 2026 – Verze 1.4: doplnění k náčrtu 6, RAMP-3D a překryv s předlohou (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Doplnění k náčrtu 6: RAMP-3D a překryv s předlohou“:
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
- **Co ruší:** povinnost „skutečné perspektivy roviny (CSS 3D)“ z „Po náčrtu 2“ bod A1. Smí to být plochá mřížka s naznačenou perspektivou, rozhoduje shoda s předlohou.
- **Přijetí náčrtu:** shoda v překryvu – parkoviště ±3 % šířky okna, auto ±10 % velikosti, trajekty a tlačítka na stejném místě. Odchylky se změří a jdou do tabulky.
- **Překryv jen ve vývoji** (ředitel, k potvrzení: ne): přepínač podmíněný `import.meta.env.DEV` nebo dev parametrem v adrese. Do produkčního buildu se nedostane obrázek předlohy ani kód přepínače, ověří se v build výstupu.
- **RAMP-3D** se převede přes `tools/art/surfaces.ts`, chevrony kreslí kód.

## 8. 12. 2026 – Verze 1.4: náčrt 6 (WP21e)

- **WP21e** (`wp/wp21-view`, 07de85a, 9df8da9, 7895e3e). Rozložení herní obrazovky je doslova podle předlohy, laděné v překryvu (`?reference`, jen ve vývojovém buildu, v `dist` není):
  - parkoviště vyplní pás (asfalt 0,98 šířky okna dole);
  - buňka je nejvýš rozteč předlohy, takže auta nikdy nejsou větší než v předloze;
  - zadní řada o 10 % menší;
  - plochá mřížka s naznačenou perspektivou místo CSS 3D (bod 2b);
  - pruhy 3 px, šipky jako v předloze;
  - RAMP-3D zapojený, chevrony bílé v poměru předlohy.
- **Shoda v překryvu (bod 2c) na 432 × 768:** parkoviště 2,4 bodu (limit 3), auto 4,5 % (limit 10), trajekty 1,3 bodu, tlačítka 1,1 bodu. Na 390 × 844 trajekty o 3,4 bodu širší, protože úzký sloupec je záměrně zvětšuje (v1.4, 40 % na telefonu).
- **Šipky** (volba manažera, k potvrzení: ne): ve volném políčku je šipka v plné velikosti předlohy. V mezeře mezi auty je co největší, ale nikdy nepřekryje auto, takže tam je kratší (0,029–0,072 šířky okna). Mezera mezi auty je jako v předloze (0,033).
- **Visual review:**
  - Kontrola celku: rozložení sedí, šipky byly slabé (major) a na 390 nad mřížkou zůstávala prázdná plocha asfaltu (major).
  - Kontrola oprav: prázdná plocha, čáry 3 px a „…“ 44 px opraveny. Šipky vyřešil další krok, náčrt zkontroloval manažer.
  - Otevřené minor: tvar aut (brouci proti sedanům předlohy; sprity jsou Petrovy), chybějící scenérie předlohy (dům, maják, lana), na 390 dlažba mezi frontou a parkovištěm, „…“ navíc proti předloze.

## 8. 12. 2026 – Verze 1.4: náčrt 6 schválen, dodělávka (Petr)

- **Zadání Petra** je doslova v BRIEF, sekce v1.4, „Náčrt 6 schválen, dodělávka“:
  > Dockside Jam v1.4 – náčrt 6: OK. Pokračuj na dodělávku s těmito úpravami (pořád nemergovat do main bez mého OK k PR):
  >
  > 1. 390 × 844 (a podobné úzké vysoké telefony): odstraň pás prázdné dlažby mezi frontou a parkovištěm. Parkoviště drž těsně pod frontou jako v předloze; volné místo nejdřív využij na větší parkoviště (auta ale nejvýš o 10 % větší než v předloze), zbytek dej pod tlačítka.
  > 2. Paluby trajektů: místa na palubě jako v předloze – mřížka podle kapacity (2 sloupce), naložená auta velká (šířka auta na palubě ≈ 0,2 šířky trajektu jako teď, ale celá paluba vyplněná místy, ne jedno malé auto uprostřed prázdné plochy). Prázdná místa se světlou ikonkou auta jako v předloze.
  > 3. Pak podle plánu: rozložení na šířku, úvod a mapa přes celou obrazovku, snímky v pěti rozlišeních, code review, PR a CI. Před PR mi pošli snímky (390×844, 432×768, 1366×768, 1920×1080, 844×390) vedle předlohy.
  >
  > Sprity aut (brouci vs. sedany předlohy) teď neměň – řešíme samostatně po v1.4.
- **Co mění:** na úzkých vysokých telefonech je parkoviště těsně pod frontou. Volné místo zvětší parkoviště, auta nejvýš o 10 % větší než v předloze, a zbytek jde pod tlačítka. Pevné pásy v1.4 pro frontu a parkoviště tam neplatí.
- **Paluby:** celá paluba vyplněná místy podle kapacity ve 2 sloupcích. Auto na palubě má asi 0,2 šířky trajektu. Prázdná místa mají světlou ikonu auta.
- **Sprity vozidel** se ve v1.4 nemění (brouci proti sedanům předlohy se řeší po v1.4).
- **Brána (ředitel):** před pushem `release/**` (nasazuje sdílený náhled) a před otevřením PR STOP. Řediteli se pošlou snímky 390 × 844, 432 × 768, 1366 × 768, 1920 × 1080 a 844 × 390 vedle předlohy a verdikt vizuální kontroly. U 844 × 390 se uvede, jestli jde o dotykové zařízení (výzva k otočení) nebo myš. Do `main` se nikdy nemerguje.
- **Postup manažera** (k potvrzení: ne):
  - Dva souběžné balíčky v oddělených souborech:
    - WP21f ve `wp/wp21-view`: body 1 a 2, rozložení na šířku podle B2, snímky hry;
    - WP23 cover ve `wp/wp23-cover`: úvod a mapa přes celou obrazovku (D4), body přístavů na mapě přepočtené podle ořezu.
  - Potom code review celého WP21 a WP23, merge do `release/dockside-jam-v1.4` a kontrola celku (reviewer opus, QA, Codex, vizuální kontrola).

## 8. 12. 2026 – Verze 1.4: upravené znění OK k náčrtu 6 (Petr)

- **Platí upravené znění** zprávy, doslova v BRIEF, sekce v1.4, „Náčrt 6 schválen, dodělávka (… upravené znění)“. Nahrazuje první verzi zapsanou výše:
  > Dockside Jam v1.4 – náčrt 6: OK. Pokračuj na dodělávku s těmito úpravami (pořád nemergovat do main bez mého OK k PR):
  >
  > 1. Auta větší: brouci zůstávají, ale ať vyplní své pruhy jako sedany v předloze. Zvětši sprity aut na parkovišti zhruba o 15–20 % (u brouka hlavně do šířky a výšky, ať působí stejně „plně“ jako auta předlohy), tolerance ±10 % z bodu 2c pro velikost auta tím ruším. Mezery mezi auty za sebou drž jako v předloze, šipky nesmí překrýt auta. Stejně zvětši auta ve frontě a na palubách.
  > 2. 390 × 844 (a podobné úzké vysoké telefony): odstraň pás prázdné dlažby mezi frontou a parkovištěm. Parkoviště drž těsně pod frontou jako v předloze; volné místo nejdřív využij na větší parkoviště, zbytek dej pod tlačítka.
  > 3. Paluby trajektů: místa na palubě jako v předloze – mřížka podle kapacity (2 sloupce), naložená auta velká, celá paluba vyplněná místy, ne jedno malé auto uprostřed prázdné plochy. Prázdná místa se světlou ikonkou auta jako v předloze.
  > 4. Pak podle plánu: rozložení na šířku, úvod a mapa přes celou obrazovku, snímky v pěti rozlišeních, code review, PR a CI. Před PR mi pošli snímky (390×844, 432×768, 1366×768, 1920×1080, 844×390) vedle předlohy.
- **Změny proti první verzi:**
  - auta na parkovišti, ve frontě a na palubách jsou zhruba o 15–20 % větší, u brouka hlavně do šířky a výšky, aby vyplnila pruhy jako sedany předlohy;
  - tolerance ±10 % velikosti auta (bod 2c) a strop „nejvýš o 10 % větší než předloha“ se ruší;
  - mezery mezi auty za sebou zůstávají podle předlohy a šipky nesmí překrýt auta.
- **Dál platí:** brána před pushem `release/**` a před PR (snímky 390 × 844, 432 × 768, 1366 × 768, 1920 × 1080, 844 × 390 vedle předlohy, u 844 × 390 dotyk nebo myš), do `main` se nikdy nemerguje, sprity vozidel se nemění.

## 8. 12. 2026 – Verze 1.4: doplněk k WP21f, nejplnější pruh (Petr)

- **Petrova zpráva doslova** (také v BRIEF, sekce v1.4, „Doplněk k WP21f: nejplnější pruh“):
  > Dockside Jam v1.4 – doplněk k WP21f: když se zvětšená auta s mezerami podle předlohy nevejdou do nejdelšího pruhu v kampani, zvětši parkoviště (na úkor prostoru pod tlačítky, na šířku na úkor okraje náměstí). Auta ani mezery kvůli tomu nezmenšuj. Do měření v JSON přidej nejplnější pruh v kampani a jestli se vešel. Pokud se nevejde ani tak, zastav se a pošli mi snímek.
- **Jak to provedu (manažer):**
  - nejplnější pruh se počítá z dat všech 480 úrovní, ne odhadem;
  - do měřicího JSON přibude úroveň, pruh a počet aut nejplnějšího pruhu a to, jestli se vejde na 390 × 844, 432 × 768 a na velikostech na šířku;
  - když se nevejde ani po zvětšení parkoviště, práce se zastaví a řediteli jde snímek té úrovně;
  - brána před pushem `release/**` a před PR dál platí.

## 8. 12. 2026 – Verze 1.4: scéna úvodu na malém telefonu (manažer, k potvrzení)

- **Otázka:** úvod je teď přes celé okno (cover) a trajekty musí ležet na hraně nábřeží obrázku. Na malém telefonu se mezi hranu nábřeží a kartu menu nevejdou. Co s tím?
- **Rozhodnutí:** karta menu má přednost. Scéna se zmenšuje po krocích: plná, jen fronta, jen trajekty, a nakonec se skryje.
  - Na 390 × 844: trajekty a fronta (nový hráč), jen trajekty (vracející se hráč s řádkem odznaků).
  - Na 360 × 640 a 375 × 667: trajekty u nového hráče, u vracejícího se hráče skryté.
  - Na 320 × 568: skryté vždy.
  - Obrázek přístavu je vidět vždy.
- **Důvod:**
  - ovládání musí zůstat celé vidět;
  - zmenšovat trajekty mimo hranu nábřeží by porušilo doplněk D;
  - zmenšovat kartu by šlo proti cílům 44 px.
- **K potvrzení Petrem:** ano.

## 8. 12. 2026 – Verze 1.4: místa na palubách (arbitr, k potvrzení)

- **Otázka:** bod 3 dodělávky chce „mřížka podle kapacity (2 sloupce), … celá paluba vyplněná místy, ne jedno malé auto uprostřed prázdné plochy“. Kapacitu 1 má 3497 trajektů, 2 má 1082, 3 má 435 a 4 má 163. Paluba dělená podle kapacity proto u 90 % trajektů nechává malé auto v dlouhém místě. Vizuální reviewer to označil jako major.
- **Rozhodnutí (arbitr, možnost B):**
  - paluba je vždy pevná mřížka 2 sloupce × 2 řady míst velikosti auta;
  - otevřeno je přesně `capacity` míst se světlou ikonou auta a plní se od přídě;
  - zbylá místa jsou zavřená: ztmavená nebo šrafovaná, bez ikony, odlišená i bez barvy;
  - auto vyplní své místo a je stejně velké u všech kapacit;
  - logika ani data se nemění.
- **Důvod:** jen tak platí všechny části pokynu najednou (celá paluba v místech, velká auta, světlé ikony) a kapacitu ukazuje počet otevřených míst.
  - Možnost „jen světlejší ikona“ nechává malé auto v dlouhém místě.
  - Možnost „místa jen u přídě“ nechává prázdnou palubu.
  - Možnost „auto velké jako místo“ by měnila velikost aut trajekt od trajektu.
- **K potvrzení Petrem:** ano. „Mřížka podle kapacity“ se tu vykládá jako pevná mřížka 2 × 2, ve které je otevřeno tolik míst, kolik je kapacita.

## 8. 12. 2026 – Verze 1.4: pořadí otevřených míst na palubě (manažer, k potvrzení)

- **Otázka:** při kapacitě 2 se nedají splnit obě pravidla „otevřená místa od přídě“ a „dodávka zabírá dvě místa za sebou“. Prázdný trajekt ukazuje otevřenou přední řadu, dodávka pak zajede i na místo, které bylo vidět zavřené. Týká se to 401 trajektů s dodávkou stejné barvy.
- **Rozhodnutí:** otevřená místa se plní po sloupcích od přídě: (levý, příď), (levý, záď), (pravý, příď), (pravý, záď).
  - Kapacita 1: levé místo u přídě.
  - Kapacita 2: celý levý sloupec.
  - Kapacita 3: levý sloupec a pravé místo u přídě.
  - Kapacita 4: všechna místa.
  - Dodávka tak vždy stojí jen na místech, která byla vidět jako otevřená, a zavřené místo se nikdy neotevře ani neobsadí.
- **Důvod:** zavřené místo musí hráči spolehlivě říkat „sem nic nepřijde“. První místo dál leží u přídě. Jde jen o vykreslení, dá se levně vrátit.
- **K potvrzení Petrem:** ano.

## 8. 12. 2026 – Verze 1.4: kontrola celku a upřesnění mechanik

- **Kontrola celku (reviewer opus, Codex, QA, vizuální kontrola) na dab3c3b.** Reviewer a Codex shodně našli tyto nálezy:
  - při přestavbě zmizelo značení ledu a výhybky (blocker);
  - kód dvojice je jen pro čtečky (blocker);
  - chybí pořadí trajektů stejné barvy (major);
  - posunuté body mapy se překrývají (major);
  - auto na palubě je na obrazovce jen o 12,9–14,1 % větší (major).
  QA ani vizuální kontrola blocker ani major nenašly. Opravy jdou ve větvích `wp/release-mechanics` a `wp/release-map`.
- **Upřesnění bodu 3 rozhodnutí o mechanikách (arbitr), páry.** Data ani logika žádné dvojice aut neznají, páry jsou dva trajekty se stejným kódem (BRIEF §5 „Párový odjezd“). Proto:
  - kód dvojice je jako cedulka u rampy každého spárovaného trajektu;
  - když jsou oba aktivní trajekty spárované, spojí jejich rampy namalovaná čára na asfaltu nábřeží;
  - informaci nese cedulka a text „Čeká na druhou loď“, čára je jen spojnice.
  K potvrzení: ne. Jde o upřesnění v duchu potvrzeného rozhodnutí a BRIEF §5.
- **Upřesnění bodu 3, výhybka (arbitr).**
  - Ohnutá šipka zůstává před autem.
  - Kolečko s číslem cílového trajektu (aspoň 14 px) leží před autem, když je políčko volné.
  - Když je políčko před autem obsazené, leží kolečko v okrajovém pruhu asfaltu na konci dráhy auta. Víc koleček v jedné řadě stojí vedle sebe a nepřekrývají se.
  - Kolečko nikdy nepřekrývá auto.
  Důvod: v mezeře 7–10 px by číslo nebylo čitelné. K potvrzení: ne, jde to levně změnit.
- **Mapa (manažer).** Bod, který by cover ořízl nebo který leží na cíli jiného přístavu, se posune na nejbližší volné místo na viditelné mapě. Cíle 44 px se nikdy nepřekrývají. Ostatní body sedí na datech ±2 px. K potvrzení: ne.

## 8. 12. 2026 – Verze 1.4: číslo mola u výhybky na autě (arbitr)

- **Otázka:** kolečko s číslem mola v okrajovém pruhu (upřesnění výše) nejde přiřadit k autu. Vizuální reviewer to označil jako major. Kolečka se navíc na kraji překrývají (code reviewer, blocker; geiranger/20 a další).
- **Rozhodnutí (arbitr, možnost d):** kolečko s číslem mola (aspoň 14 px) leží vždy na zadním rohu vlastního auta, proti směru jízdy. Ohnutá šipka zůstává před autem na asfaltu. Nahrazuje to větu o okrajovém pruhu, kód pro okrajový pruh a rozmisťování koleček se odstraní.
- **Důvod:**
  - přiřazení k autu je jednoznačné;
  - kolečka se nikdy nepřekrývají a není potřeba algoritmus rozmístění;
  - odpovídá to precedentu čísla v ledu na autě.
  Pravidlo „bez symbolů přes auto“ se týkalo symbolů barev a šipek směru.
- **K potvrzení Petrem:** ne, jde to levně změnit.

## 8. 12. 2026 – Verze 1.4: brána, na výšku OK, na šířku oprav (Petr)

- **Petrova zpráva doslova** (také v BRIEF, sekce v1.4, „Brána v1.4: na výšku OK, na šířku oprav“):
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
- **Potvrzeno Petrem, už není k potvrzení:**
  - paluby jako pevná mřížka 2 × 2, otevřených tolik míst, kolik je kapacita;
  - místa na palubě se plní po sloupcích od přídě;
  - na malých telefonech se trajekty na úvodu skryjí;
  - čára dvojice vede mezi rampami.
- **Otevřené body po v1.4:**
  - krátké šipky v úzkých mezerách (např. split/10 na telefonu);
  - popisky Tallinn, Gdańsk a Helsinki na mapě 390 × 844.
- **Postup (manažer):**
  1. Push `release/dockside-jam-v1.4`, který nasadí Pages, a PR do `main` bez merge. Počkat na CI a Pages.
  2. Ve stejné větvi oprava na šířku (1366 × 768, 1920 × 1080, 2560 × 1440):
     - parkoviště vyplní náměstí na výšku i na šířku s malým okrajem;
     - auta se zvětší úměrně;
     - fronta P je přímo nad parkovištěm nebo těsně vedle něj;
     - Zpět, Zamíchat a „…“ jsou v jedné skupině;
     - mince a pauza jsou vpravo nahoře;
     - žádná velká prázdná dlažba, případně se posune výřez kulisy.
  3. Oprava palub pro všechna rozložení:
     - zavřená místa v barvě paluby s jemným světlým šrafováním;
     - prázdná otevřená místa s bílou ikonou;
     - paluba celkově světlá.
  4. Brána: snímky 1366 × 768 a 1920 × 1080 vedle předlohy pošlu Petrovi před commitem opravy na šířku. Do jeho OK nic necommitovat ani nepushovat.
