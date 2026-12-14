# Odstopanja od navodil in priprava na javno oddajo

| Točka | Kaj sem naredil |
|---|---|
| 1: MongoDB Atlas | Izvedel sem na lokalnem MongoDB 7.0.26, kar je predavateljica v ustnih dopolnitvah dovolila. |
| 2: izbira posnetkov | Dva kratka območna informativna prispevka, en dokumentarec in en primerljiv retrospektivni video. Četrti posnetek ni samostojen dokumentarni film. Podatki in izbor so nespremenjeni. |
| 3: Subtitle Edit/Purfview | Na Linuxu sem dejansko zagnal **Faster Whisper**, ne Subtitle Edit/Purfview. Model **large-v3-turbo**, jezik **slovenščina**, **brez prevajanja**. Za v03 sem analizo opravil na uradnem slovenskem VTT istega filma; tudi moj strojni prepis je v polnem paketu. |
| 3: priprava besedila | Pri v01, v02 in v04 so osnovni pravopisni popravki dokaj omejeni in zapisani v `prepisi/popravki.json`. Seznamu stop besed sem dodal »da«, ki je v pisnih navodilih naveden kot primer. |
| 4–9: skripte in izvoz | Rezultate sem iz MongoDB izvozil prek `find` v štiri JSON datoteke brez internega `_id`, namesto z ločenim `mongoexport`. Avtomatizirane skripte ostajajo nespremenjene. Za zagovor sta dodana preprostejša Python skripta in ločen VS Code Playground. |
| 10: javni repozitorij | Ničesar nisem objavil. `GitHub_oddaja` je predlog vsebine za poznejšo objavo brez prepisov in podatkov, ki bi ohranili zaporedje govora. Celotni podatki so v mapi `Seminarska_MongoDB` za zasebni pregled oziroma prikaz. |

## Kaj je bilo preverjeno pri naslovih

Na [objavi GOV.SI za v01 in v02](https://www.gov.si/novice/2024-08-14-po-poplavah-video-pregled-izvedenih-aktivnosti-ministrstva-in-direkcije-za-vode/) je naslov odseka v01 o **srednji Savi**, govorec v pripadajočem posnetku pa govori o **Kamniški Bistrici pri Kamniku**. To ni zamenjava posnetka; naslov opisuje širše območje, vsebina pa konkretno lokacijo. V poročilu sta razložena oba nivoja. Za v01 in v02 sem uporabil naslova odsekov (izvoz še vedno uporablja oznaki pod posnetkoma). Pri [v03](https://www.gov.si/novice/2024-08-02-poplave-2023-po-letu-dni/) je analiziran film in ne podkast z iste strani. Pri [v04](https://www.gov.si/novice/2025-07-30-video-ko-je-najtezje-znamo-stopiti-skupaj-dve-leti-po-poplavah/) sem poenotil naslov odseka in izdajatelja v Wordu. Izvornih metapodatkov v zbirki nisem prepisoval.

## Javna objava prepisov

V treh izvornih objavah in na strani [O spletnem mestu GOV.SI](https://www.gov.si/o-spletnem-mestu/) nisem našel izrecne odprte licence za objavo celih prepisov. Možnost prenosa posnetka ne dokazuje dovoljenja za ponovno objavo. Glej [uradno pojasnilo o uporabi avtorskih del](https://www.gov.si/teme/avtorska-in-sorodne-pravice/).

Zato javni nabor vsebuje le neurejene leme z besedno vrsto, neurejene dolžine stavkov, opise in izide analiz. Izločil sem izvirne oblike besed, besedilo stavkov, položaje, prepise in videe. Če predavateljica zahteva tudi polne zbirke, ji jih pokaži ali pošlji zasebno, oziroma pred javno objavo najprej preveri pravice pri nosilcu.
