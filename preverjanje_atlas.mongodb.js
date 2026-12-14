// Preverjanje po nadgradnji Atlasa (14. 12. 2026). Samo branje.
// V VS Code zaženi posamezen blok skupaj z use(...).
use("seminarska_poplave");
({besede: db.besede.countDocuments({}), stavki: db.stavki.countDocuments({}),
  videoposnetki: db.videoposnetki.countDocuments({}), analize: db.analize.countDocuments({})});

use("seminarska_poplave");
db.analize.find({}, {_id:0, video_id:1, kljucne_besede:1});

use("seminarska_poplave");
db.analize.aggregate([
  {$match:{video_id:"v01"}}, {$unwind:"$kljucne_besede"},
  {$sort:{"kljucne_besede.ocena":-1}}, {$limit:5},
  {$project:{_id:0, beseda:"$kljucne_besede.beseda", TF_IDF:"$kljucne_besede.ocena"}}
]);

use("seminarska_poplave");
db.videoposnetki.find({iskalne_besede:"kamnik"},{_id:0,naslov:1,teme:1});
