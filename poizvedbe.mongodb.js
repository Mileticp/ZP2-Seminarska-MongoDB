// ZBP2: mongosh "mongodb://127.0.0.1:27017" --file poizvedbe.mongodb.js
// Zaženi v korenski mapi projekta. Ob ponovitvi osveži le točno določene
// zapise v01–v04 v namenski bazi; ne briše drugih baz, zbirk ali drugih ID-jev.
const fs = require("node:fs");
const b = db.getSiblingDB("seminarska_poplave");
const beri = p => JSON.parse(fs.readFileSync(p, "utf8"));
const shrani = (p, x) => fs.writeFileSync(p, JSON.stringify(x, null, 2) + "\n");
const vrni = (c, q) => b[c].aggregate(q).toArray();
const videi = beri("json/videoposnetki.json");
const ids = videi.map(v => v.video_id);
if (ids.join(",") !== "v01,v02,v03,v04") throw new Error("Pričakujem štiri ID-je.");
const teme = beri("json/teme.json");

for (const zbirka of ["analize","videoposnetki","stavki","besede"]) {
  b[zbirka].deleteMany({video_id: {$in: ids}});
}
b.videoposnetki.insertMany(videi);
for (const v of ids) {
  b.besede.insertMany(beri("json/" + v + "_besede.json"));
  b.stavki.insertMany(beri("json/" + v + "_stavki.json"));
}
b.videoposnetki.createIndex({video_id:1},{unique:true});
b.analize.createIndex({video_id:1},{unique:true});
b.besede.createIndex({video_id:1,sentence_id:1,token_id:1},{unique:true});
b.stavki.createIndex({video_id:1,sentence_id:1},{unique:true});
const nasKorpus = {$match:{video_id:{$in:ids}}};
const zanimive = ["NOUN","PROPN","VERB","ADJ","ADV"];

// 5.1: najpogostejše vsebinske leme (enkrat na pojavitev). $limit uporabim ločeno za vsak video.
const pogostost = ids.flatMap(v => vrni("besede", [
  {$match:{video_id:v,del_govora:{$in:zanimive}}},
  {$group:{_id:"$lema",stevilo:{$sum:1}}},
  {$project:{_id:0,video_id:{$literal:v},lema:"$_id",stevilo:1}},
  {$sort:{stevilo:-1,lema:1}}, {$limit:10}
]));

// 5.2: TF-IDF za vse leme v štirih posnetkih. TF uporablja vse obdržane zapise v besede.
const tfidf = vrni("besede",[
  nasKorpus,
  {$group:{_id:{video_id:"$video_id",lema:"$lema"},stevilo:{$sum:1}}},
  {$group:{_id:"$_id.lema",DF:{$sum:1},videi:{$push:{video_id:"$_id.video_id",stevilo:"$stevilo"}}}},
  {$project:{lema:"$_id",videi:1,DF:1,IDF:{$ln:{$divide:[ids.length,"$DF"]}}}},
  {$unwind:"$videi"},
  {$lookup:{from:"besede",let:{v:"$videi.video_id"},pipeline:[
    {$match:{$expr:{$eq:["$video_id","$$v"]}}},{$count:"skupaj"}
  ],as:"imenovalec"}},
  {$unwind:"$imenovalec"},
  {$project:{_id:0,lema:1,DF:1,IDF:1,video_id:"$videi.video_id",stevilo:"$videi.stevilo",
     vse_besede:"$imenovalec.skupaj",TF:{$divide:["$videi.stevilo","$imenovalec.skupaj"]}}},
  {$project:{lema:1,DF:1,IDF:1,video_id:1,stevilo:1,vse_besede:1,TF:1,TF_IDF:{$multiply:["$TF","$IDF"]}}},
  {$sort:{video_id:1,TF_IDF:-1,lema:1}}
]);
const top = ids.flatMap(v=>tfidf.filter(x=>x.video_id===v).slice(0,10));

// 5.4: besedne vrste in stavki. POS meri filtrirane zapise, dolžina stavka ne odstrani stop besed.
const pos = vrni("besede",[nasKorpus,{$group:{_id:{video_id:"$video_id",POS:"$del_govora"},stevilo:{$sum:1}}},
  {$project:{_id:0,video_id:"$_id.video_id",POS:"$_id.POS",stevilo:1}},{$sort:{video_id:1,stevilo:-1,POS:1}}]);
const dolzine = vrni("stavki",[nasKorpus,{$group:{_id:"$video_id",stavki:{$sum:1},
  besede:{$sum:"$stevilo_besed"},povprecje:{$avg:"$stevilo_besed"},min:{$min:"$stevilo_besed"},max:{$max:"$stevilo_besed"}}},
  {$project:{_id:0,video_id:"$_id",stavki:1,besede:1,povprecje:1,min:1,max:1}},{$sort:{video_id:1}}]);
const dolzineVrste = vrni("stavki",[nasKorpus,{$group:{_id:"$tip_teksta",stavki:{$sum:1},povprecje:{$avg:"$stevilo_besed"}}},{$sort:{_id:1}}]);
const skupne = vrni("besede",[nasKorpus,{$group:{_id:"$lema",videi:{$addToSet:"$video_id"},pojavitve:{$sum:1}}},
  {$match:{$expr:{$eq:[{$size:"$videi"},ids.length]}}},
  {$project:{_id:0,lema:"$_id",pojavitve:1}},{$sort:{pojavitve:-1,lema:1}}]);

// 6: teme so ročno določene po ogledu vsebine in rezultatov, ne glede na naslov sam.
const osnovni = {pogostost,tfidf,top,pos,dolzine,dolzineVrste,skupne};
shrani("rezultati/osnovne_analize.json",osnovni);
if (process.env.SEMINAR_OSNOVE === "1") {
  printjson({verzija:db.version(), videi:ids, besede:b.besede.countDocuments({video_id:{$in:ids}})});
  quit();
}
for (const v of ids) {
  if (!teme[v]?.teme?.length) throw new Error("Manjka utemeljitev tem: "+v);
  const kljucne_besede = top.filter(x=>x.video_id===v).map(x=>({beseda:x.lema,ocena:x.TF_IDF,DF:x.DF}));
  b.analize.insertMany([{video_id:v,metoda:"TF-IDF",kljucne_besede,
    teme:teme[v].teme,utemeljitev:teme[v].utemeljitev,pogostost:pogostost.filter(x=>x.video_id===v)}]);
  const r = b.videoposnetki.updateOne({video_id:v},{$set:{
    kljucne_besede:kljucne_besede.map(x=>x.beseda),
    iskalne_besede:[...new Set([...kljucne_besede.map(x=>x.beseda),...pogostost.filter(x=>x.video_id===v).map(x=>x.lema)])],
    teme:teme[v].teme}});
  if (r.matchedCount!==1) throw new Error("Posodobitev "+v);
}

// 7: šest dvojic. Uporabim Jaccard: presek / unija (delež skupnih lem).
function primerjaj(zbirka, polje) {
  return vrni(zbirka,[nasKorpus,
    {$group:{_id:"$video_id",besede:{$addToSet:polje}}},
    {$project:{_id:1,besede:{$cond:[{$isArray:{$arrayElemAt:["$besede",0]}},{$arrayElemAt:["$besede",0]},"$besede"]}}},
    {$sort:{_id:1}},{$group:{_id:null,v:{$push:"$$ROOT"}}},
    {$project:{a:"$v",b:"$v"}},{$unwind:"$a"},{$unwind:"$b"},{$match:{$expr:{$lt:["$a._id","$b._id"]}}},
    {$project:{_id:0,a:"$a._id",b:"$b._id",skupne:{$sortArray:{input:{$setIntersection:["$a.besede","$b.besede"]},sortBy:1}},
      unija:{$size:{$setUnion:["$a.besede","$b.besede"]}}}},
    {$set:{presek:{$size:"$skupne"}}},{$set:{jaccard:{$divide:["$presek","$unija"]}}},
    {$sort:{presek:-1,a:1,b:1}}
  ]);
}
const pare = {vse_leme:primerjaj("besede","$lema"),kljucne:primerjaj("videoposnetki","$kljucne_besede"),iskalne:primerjaj("videoposnetki","$iskalne_besede")};
shrani("rezultati/primerjava.json",pare);

// 8: pet iskanj po vsebini. Parametri so navedeni v json/iskanja.json.
const k = beri("json/iskanja.json");
const prikaz = {_id:0,video_id:1,naslov:1,datum:1,vrsta:1,teme:1};
const izpis = filter => b.videoposnetki.find({video_id:{$in:ids},...filter},prikaz).sort({video_id:1}).toArray();
const izhod = [
  {oznaka:"Q1",namen:"Po temi",parametri:{tema:k.tema},rezultat:izpis({teme:k.tema})},
  {oznaka:"Q2",namen:"Vsaj ena ključna beseda",parametri:{kljuci:k.kljuci},rezultat:izpis({iskalne_besede:{$in:k.kljuci}})},
  {oznaka:"Q3",namen:"Skupne ključne besede z izbranim videom",parametri:{referenca:k.referenca},rezultat:vrni("videoposnetki",[
    {$match:{video_id:k.referenca}},
    {$lookup:{from:"videoposnetki",let:{ref:"$video_id",kw:"$iskalne_besede"},pipeline:[
      {$match:{video_id:{$in:ids},$expr:{$ne:["$video_id","$$ref"]}}},
      {$project:{_id:0,video_id:1,naslov:1,skupne:{$sortArray:{input:{$setIntersection:["$iskalne_besede","$$kw"]},sortBy:1}}}},
      {$set:{stevilo:{$size:"$skupne"}}},{$match:{stevilo:{$gt:0}}},{$sort:{stevilo:-1,video_id:1}}
    ],as:"ujemanja"}},{$unwind:"$ujemanja"},{$replaceWith:"$ujemanja"}
  ])},
  {oznaka:"Q4",namen:"Tema in obdobje",parametri:{tema:k.tema,od:k.od,do:k.do},rezultat:izpis({teme:k.tema,datum:{$gte:k.od,$lte:k.do}})},
  {oznaka:"Q5",namen:"Vrsta in tema",parametri:{tema:k.tema,vrsta:k.vrsta},rezultat:izpis({teme:k.tema,vrsta:k.vrsta})}
];
shrani("rezultati/iskanja.json",izhod);
const stanja = {};
for (const [coll,sort] of Object.entries({
  besede:{video_id:1,sentence_id:1,token_id:1},stavki:{video_id:1,sentence_id:1},
  videoposnetki:{video_id:1},analize:{video_id:1}
})) {
  const dokumenti=b[coll].find({video_id:{$in:ids}},{_id:0}).sort(sort).toArray();
  shrani("mongodb_export/"+coll+".json",dokumenti);
  stanja[coll]=dokumenti.length;
}
const status={verzijaMongoDB:db.version(),baza:b.getName(),dokumenti:stanja,izvedene_poizvedbe:izhod.map(x=>({oznaka:x.oznaka,zadetki:x.rezultat.length}))};
shrani("rezultati/mongodb.json",status);
printjson(status);
for(const q of izhod) print(q.oznaka+" "+q.namen+": "+q.rezultat.map(x=>x.video_id).join(", "));
