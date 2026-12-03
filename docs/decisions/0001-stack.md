# Vykreslování Přístavu

**Rozhodnutí.** TypeScript, Vite a HTML DOM/CSS. Hrací mřížka, auta, rampy a čekací místa jsou samostatné prvky. Pozice vyrůstají z mřížky, pohyb z transformací. Pozadí přístavu je jeden statický obrázek, ve zkušební verzi stačí zástupná kulisa.

**Důvod.** Tah má konečnou animaci po předem známé dráze. Základní HTML tlačítka dávají přístupné ovládání, velké cíle a popisky pro klávesnici i čtečky. Hra nepotřebuje fyzikální simulaci ani herní engine. Herní stav a řešič sdílejí čistá pravidla bez DOM.
