// Po prvem uvozu (mongosh --file poizvedbe.mongodb.js) odpri to datoteko
// v razširitvi MongoDB for VS Code. Označi EN blok od use(...) do
// zaključnega .toArray();, nato izberi »Run Selected Lines from Playground«.
// Bloki samo berejo. Uvoz in posodobitve ostanejo v poizvedbe.mongodb.js.

// A1. Pregled analiz po videih.
use('seminarska_poplave');
db.analize.find(
  { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] } },
  { _id: 0, video_id: 1, metoda: 1, teme: 1, kljucne_besede: 1 }
).sort({ video_id: 1 }).toArray();

// A2. Top 10 po pogostosti. Za drug video spremeni prvi filter.
use('seminarska_poplave');
db.besede.aggregate([
  { $match: { video_id: 'v01', del_govora: { $in: ['NOUN', 'PROPN', 'VERB', 'ADJ', 'ADV'] } } },
  { $group: { _id: '$lema', stevilo: { $sum: 1 } } },
  { $project: { _id: 0, lema: '$_id', stevilo: 1 } },
  { $sort: { stevilo: -1, lema: 1 } },
  { $limit: 10 }
]).toArray();

// A3. Top 10 po TF-IDF. DF se izračuna na vseh štirih videih;
// šele potem izberemo v01. Za drug video spremeni drugi $match.
use('seminarska_poplave');
db.besede.aggregate([
  { $match: { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] } } },
  { $group: { _id: { video_id: '$video_id', lema: '$lema' }, stevilo: { $sum: 1 } } },
  { $group: {
      _id: '$_id.lema',
      DF: { $sum: 1 },
      videi: { $push: { video_id: '$_id.video_id', stevilo: '$stevilo' } }
  } },
  { $unwind: '$videi' },
  { $match: { 'videi.video_id': 'v01' } },
  // Imenovalec TF: vse filtrirane besede tega videa.
  { $lookup: {
      from: 'besede',
      localField: 'videi.video_id',
      foreignField: 'video_id',
      pipeline: [{ $count: 'skupaj' }],
      as: 'imenovalec'
  } },
  { $unwind: '$imenovalec' },
  { $project: {
      _id: 0, lema: '$_id', DF: 1,
      TF: { $divide: ['$videi.stevilo', '$imenovalec.skupaj'] },
      IDF: { $ln: { $divide: [4, '$DF'] } }
  } },
  { $set: { TF_IDF: { $multiply: ['$TF', '$IDF'] } } },
  { $sort: { TF_IDF: -1, lema: 1 } },
  { $limit: 10 }
]).toArray();

// A4. Besedne vrste v filtriranih besedah po videih.
use('seminarska_poplave');
db.besede.aggregate([
  { $match: { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] } } },
  { $group: { _id: { video_id: '$video_id', POS: '$del_govora' }, stevilo: { $sum: 1 } } },
  { $project: { _id: 0, video_id: '$_id.video_id', POS: '$_id.POS', stevilo: 1 } },
  { $sort: { video_id: 1, stevilo: -1, POS: 1 } }
]).toArray();

// A5. Povprečna dolžina stavka po videih.
use('seminarska_poplave');
db.stavki.aggregate([
  { $match: { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] } } },
  { $group: {
      _id: '$video_id', stavki: { $sum: 1 },
      povprecje: { $avg: '$stevilo_besed' }
  } },
  { $project: { _id: 0, video_id: '$_id', stavki: 1, povprecje: 1 } },
  { $sort: { video_id: 1 } }
]).toArray();

// A6. Leme, ki se pojavijo v vseh štirih videih.
use('seminarska_poplave');
db.besede.aggregate([
  { $match: { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] } } },
  { $group: { _id: '$lema', videi: { $addToSet: '$video_id' }, pojavitve: { $sum: 1 } } },
  { $match: { videi: { $size: 4 } } },
  { $project: { _id: 0, lema: '$_id', pojavitve: 1 } },
  { $sort: { pojavitve: -1, lema: 1 } }
]).toArray();

// Q1. Video na izbrano temo.
use('seminarska_poplave');
db.videoposnetki.find(
  { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] }, teme: 'poplave in obnova' },
  { _id: 0, video_id: 1, naslov: 1 }
).sort({ video_id: 1 }).toArray();

// Q2. Video z vsaj eno od izbranih iskalnih besed.
use('seminarska_poplave');
db.videoposnetki.find(
  { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] }, iskalne_besede: { $in: ['savinja', 'kamnik', 'hiša', 'vodotok'] } },
  { _id: 0, video_id: 1, naslov: 1 }
).sort({ video_id: 1 }).toArray();

// Q3. Sorodni videi: presek z iskalnimi besedami v01.
use('seminarska_poplave');
const referenca = db.videoposnetki.findOne({ video_id: 'v01' });
db.videoposnetki.aggregate([
  { $match: { video_id: { $in: ['v02', 'v03', 'v04'] } } },
  { $project: {
      _id: 0, video_id: 1, naslov: 1,
      skupne: { $sortArray: { input: { $setIntersection: ['$iskalne_besede', referenca.iskalne_besede] }, sortBy: 1 } }
  } },
  { $set: { stevilo: { $size: '$skupne' } } },
  { $match: { stevilo: { $gt: 0 } } },
  { $sort: { stevilo: -1, video_id: 1 } }
]).toArray();

// Q4. Tema in obdobje objave (datumi so v obliki LLLL-MM-DD).
use('seminarska_poplave');
db.videoposnetki.find(
  {
    video_id: { $in: ['v01', 'v02', 'v03', 'v04'] },
    teme: 'poplave in obnova',
    datum: { $gte: '2024-08-01', $lte: '2024-08-31' }
  },
  { _id: 0, video_id: 1, naslov: 1, datum: 1 }
).sort({ video_id: 1 }).toArray();

// Q5. Vrsta videa in tema.
use('seminarska_poplave');
db.videoposnetki.find(
  { video_id: { $in: ['v01', 'v02', 'v03', 'v04'] }, vrsta: 'informativni prispevek', teme: 'poplave in obnova' },
  { _id: 0, video_id: 1, naslov: 1, vrsta: 1 }
).sort({ video_id: 1 }).toArray();
