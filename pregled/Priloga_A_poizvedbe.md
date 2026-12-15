# Priloga A: poizvedbe in rezultati

Poizvedbe so v datoteki `poizvedbe.mongodb.js`, shranjeni rezultati predhodne izvedbe pa v mapi `rezultati/`.

| Točka | Rezultati |
|---|---|
| 4 in 6 – uvoz in posodobitve | mongodb_export/analize.json, videoposnetki.json; json/ |
| 5.1 – pogostost | osnovne_analize.json → pogostost |
| 5.2 – TF-IDF | osnovne_analize.json → tfidf, top |
| 5.4 – besedne vrste in dolžine stavkov | osnovne_analize.json → pos, dolzine, dolzineVrste |
| 7 – primerjava | osnovne_analize.json → skupne; primerjava.json |
| 8 – iskanje | iskanja.json |

Za pogostost in TF-IDF ponovi poizvedbo za v01, v02, v03 in v04. Za izpis vseh ocen TF-IDF odstrani zadnja dva koraka ($match in $limit). Pri primerjavi uporabi vseh šest dvojic: v01–v02, v01–v03, v01–v04, v02–v03, v02–v04, v03–v04. Rezultati so shranjeni za vse dvojice.

## Pet iskanj

| Poizvedba | Rezultat |
|---|---|
| Q1 – po temi | v01, v02, v03, v04 |
| Q2 – vsaj ena ključna beseda | v01, v02, v03, v04 |
| Q3 – skupne iskalne besede z v01 | v02, v03, v04 |
| Q4 – tema in obdobje | v01, v02, v03 |
| Q5 – vrsta in tema | v01, v02 |

Celotne poizvedbe Q1–Q5 so v datoteki poizvedbe.mongodb.js.
