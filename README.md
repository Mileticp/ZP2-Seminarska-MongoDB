# ZBP2 – Vsebinska analiza videoposnetkov z MongoDB

Analiza štirih slovenskih videoposnetkov o poplavah in obnovi.

- `Porocilo.docx`: opis, viri, postopek in ugotovitve.
- `prepisi/`: TXT, SRT in CSV iz Subtitle Edit.
- `python/`: CLASSLA in priprava JSON.
- `json/`: podatki za uvoz.
- `mongodb_export/`: izvozi štirih zbirk (775 besed, 81 stavkov, 4 videi, 4 analize).
- `poizvedbe.mongodb.js`: uvoz, analize, posodobitve in pet iskanj.
- `rezultati/` in `pregled/Priloga_A_poizvedbe.md`: rezultati poizvedb.

Podatki so že v MongoDB Atlas. V VS Code odpri poizvedbe.mongodb.js ter označi in zaženi posamezno poizvedbo skupaj z vrstico use(...). Pri pogostosti, TF-IDF in primerjavi besedišča po potrebi spremeni video_id.

Uvoz in shranjevanje analiz (točki 4 in 6) sta zakomentirana. Za ponovitev uporabi ločeno prazno lokalno bazo, mongosh in korensko mapo projekta. Ne ponavljaj uvoza na Atlasu.

Viri so navedeni v poročilu. Dovoljenje za javno ponovno objavo celih prepisov ni potrjeno.
