# ZBP2 – Vsebinska analiza videoposnetkov z MongoDB

Analiza štirih slovenskih videoposnetkov o poplavah in obnovi.

- `Porocilo.docx`: opis, viri, postopek in ugotovitve.
- `prepisi/`: TXT, SRT in CSV iz Subtitle Edit.
- `python/`: CLASSLA in priprava JSON.
- `json/`: podatki za uvoz.
- `mongodb_export/`: izvozi štirih zbirk (775 besed, 81 stavkov, 4 videi, 4 analize).
- `poizvedbe.mongodb.js`: uvoz, agregacije, TF-IDF, posodobitve in pet iskanj.
- `rezultati/` in `pregled/Priloga_A_poizvedbe.md`: rezultati poizvedb.

Podatki so že v MongoDB Atlas. Za ponovitev analize v ločeni lokalni bazi MongoDB 7.0 ali novejši iz korenske mape zaženi:

```powershell
mongosh "mongodb://127.0.0.1:27017" --file poizvedbe.mongodb.js
```

Skripta ponovno uvozi zapise v01–v04. Na obstoječem Atlasu je ne zaganjaj ponovno.

Viri so navedeni v poročilu. Dovoljenje za javno ponovno objavo celih prepisov ni potrjeno.
