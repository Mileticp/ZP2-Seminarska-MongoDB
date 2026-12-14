# ZBP2 – Vsebinska analiza videoposnetkov z MongoDB

Analiza štirih slovenskih videoposnetkov o poplavah in obnovi. Prepisi so nastali v Subtitle Edit (Purfview Faster Whisper XXL, large-v3-turbo), jezikovna obdelava pa s CLASSLA.

## Datoteke
- `Porocilo.docx`: opis posnetkov, postopek in ugotovitve.
- `json/`: izvorni JSON-i za uvoz, teme in parametri iskanja.
- `mongodb_export/`: polni izvozi štirih zbirk (775 besed, 81 stavkov, 4 videi, 4 analize).
- `poizvedbe.mongodb.js`: celoten uvoz, agregacije, TF-IDF, updateOne in pet iskanj.
- `poizvedbe_zagovor.mongodb.js`: posamezne poizvedbe za VS Code.
- `posodobi_atlas.mongodb.js`: že izvedena nadgradnja, privzeto samo pregled. Ni je treba ponovno zaganjati.
- `preverjanje_atlas.mongodb.js`: dodatni testi po posodobitvi Atlasa.
- `rezultati/` in `pregled/Priloga_A_poizvedbe.md`: rezultati in povezava s poizvedbami.
- `python/` in `prepisi/`: jezikovna obdelava in vhodna besedila.

## Zagon
Atlas je že posodobljen. Za zagovor se poveži na Atlas in v `poizvedbe_zagovor.mongodb.js` zaženi posamezen blok skupaj z `use(...)`. Ne ponavljaj uvoza.

Za ponovitev celotne analize uporabi ločen lokalni MongoDB 7.0 ali novejši in iz korenske mape zaženi:

```powershell
mongosh "mongodb://127.0.0.1:27017" --file poizvedbe.mongodb.js
```

Ta skripta ponovno uvozi zapise v01–v04 v lokalni bazi `seminarska_poplave`. Ne zaganjaj je na Atlasu. Rezultati se zapišejo v `rezultati/` in `mongodb_export/`.

Polni paket je namenjen oddaji oziroma pregledu pri profesorici. Pred javno objavo preveri dovoljenje za ponovno objavo prepisov ali se dogovori za zasebno oddajo. Glej `Odstopanja_in_pravice.md`.
