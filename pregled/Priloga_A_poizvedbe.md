# Priloga A: koda in dokazila po točkah

`poizvedbe.mongodb.js` je polna izvedljiva priloga k poročilu. Predhodno izpisani rezultati so v `rezultati/`. Parametri za pet iskanj so v `json/iskanja.json`.

| Koda | Izhod po zaganjanju | Kaj najdem v izhodu |
|---|---|---|
| Uvoz + posodobitve (uvod in odsek 6) | mongodb_export/*.json | štiri zbirke; videi vsebujejo teme, TF-IDF leme in širši iskalni seznam |
| Odsek 5.1 | rezultati/osnovne_analize.json → pogostost | 40 vrstic: štiri desetice pogostih vsebinskih lem |
| Odsek 5.2 | rezultati/osnovne_analize.json → tfidf, top | vse ocene in top 10 za vsak ID; dokumentiran imenovalec in DF |
| Odsek 5.4 | rezultati/osnovne_analize.json → pos, dolzine, dolzineVrste, skupne | POS, dolžine stavkov po ID in vrsti, skupne leme ter seštevki |
| Odsek 7 | rezultati/primerjava.json | vseh 6 dvojic, preseki in Jaccard za leme, TF-IDF top 10 ter širše iskalne besede |
| Odsek 8: Q1–Q5 | rezultati/iskanja.json | dejanski zadetki, parametri, naslovi in ujemanja Q3 |

## Pet izvedenih iskanj

Spodnja oblika Q1, Q2, Q4 in Q5 prikazuje jedro uporabljenih filtrov brez izpisne projekcije in razvrstitve. Q3 je dejansko izveden z `$lookup`, `$setIntersection` in `$match`; celotni cevovod je v JS.

```javascript
// Q1: tema
db.videoposnetki.find({teme: "poplave in obnova"});
// Q2: vsaj ena od navedenih iskalnih besed
db.videoposnetki.find({iskalne_besede: {$in: ["savinja","kamnik","hiša","vodotok"]}});
// Q3: referenca v01
// Celotna agregacija: poizvedbe.mongodb.js, oznaka Q3.
// Q4: tema in obdobje
db.videoposnetki.find({teme:"poplave in obnova",datum:{$gte:"2024-08-01",$lte:"2024-08-31"}});
// Q5: vrsta in tema
db.videoposnetki.find({vrsta:"informativni prispevek",teme:"poplave in obnova"});
```
