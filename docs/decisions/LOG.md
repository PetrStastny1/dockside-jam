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
