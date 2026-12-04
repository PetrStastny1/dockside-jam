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
