// ZBP2 – poizvedbe
// V MongoDB Playgroundu označi in zaženi posamezen blok skupaj z use(...).
// Na Atlasu so podatki že uvoženi. Bloka 4 in 6 sta samo za ponovitev na prazni lokalni bazi.

// 4. Uvoz JSON (mongosh, iz korenske mape, samo lokalno)
/*
db = db.getSiblingDB("seminarska_poplave");
const fs = require("node:fs");
db.videoposnetki.insertMany(JSON.parse(fs.readFileSync("json/videoposnetki.json", "utf8")));
for (const id of ["v01", "v02", "v03", "v04"]) {
    db.besede.insertMany(JSON.parse(fs.readFileSync("json/" + id + "_besede.json", "utf8")));
    db.stavki.insertMany(JSON.parse(fs.readFileSync("json/" + id + "_stavki.json", "utf8")));
}
*/

// 5.1 Deset najpogostejših lem (za druge posnetke spremeni video_id)
use("seminarska_poplave");
db.besede.aggregate([
    {$match: {video_id: "v01", del_govora: {$in: ["NOUN", "PROPN", "VERB", "ADJ", "ADV"]}}},
    {$group: {_id: "$lema", stevilo: {$sum: 1}}},
    {$project: {_id: 0, lema: "$_id", stevilo: 1}},
    {$sort: {stevilo: -1, lema: 1}},
    {$limit: 10}
]);

// 5.2 TF-IDF – izračun za vse štiri posnetke, nato deset najboljših za v01
use("seminarska_poplave");
db.besede.aggregate([
  {$match:{video_id:{$in:["v01","v02","v03","v04"]}}},
  {$group:{_id:{video_id:"$video_id",lema:"$lema"},stevilo:{$sum:1}}},
  {$group:{_id:"$_id.lema",DF:{$sum:1},videi:{$push:{video_id:"$_id.video_id",stevilo:"$stevilo"}}}},
  {$project:{lema:"$_id",videi:1,DF:1,IDF:{$ln:{$divide:[4,"$DF"]}}}},
  {$unwind:"$videi"},
  {$lookup:{from:"besede",let:{v:"$videi.video_id"},pipeline:[
    {$match:{$expr:{$eq:["$video_id","$$v"]}}},{$count:"skupaj"}
  ],as:"imenovalec"}},
  {$unwind:"$imenovalec"},
  {$project:{_id:0,lema:1,DF:1,IDF:1,video_id:"$videi.video_id",stevilo:"$videi.stevilo",
     vse_besede:"$imenovalec.skupaj",TF:{$divide:["$videi.stevilo","$imenovalec.skupaj"]}}},
  {$project:{lema:1,DF:1,IDF:1,video_id:1,stevilo:1,vse_besede:1,TF:1,TF_IDF:{$multiply:["$TF","$IDF"]}}},
  {$sort:{video_id:1,TF_IDF:-1,lema:1}},
    {$match: {video_id: "v01"}},
    {$limit: 10}
]);

// 5.4 Besedne vrste
use("seminarska_poplave");
db.besede.aggregate([
    {$group: {_id: {video_id: "$video_id", vrsta: "$del_govora"}, stevilo: {$sum: 1}}},
    {$sort: {"_id.video_id": 1, stevilo: -1, "_id.vrsta": 1}}
]);

// 5.4 Povprečna dolžina stavkov po videih
use("seminarska_poplave");
db.stavki.aggregate([
    {$group: {_id: "$video_id", povprecje: {$avg: "$stevilo_besed"}, stavki: {$sum: 1}}},
    {$sort: {_id: 1}}
]);

// 5.4 Povprečna dolžina stavkov po vrstah videov
use("seminarska_poplave");
db.stavki.aggregate([
    {$group: {_id: "$tip_teksta", povprecje: {$avg: "$stevilo_besed"}, stavki: {$sum: 1}}}
]);

// 6. Shranjevanje izračunanih analiz in posodobitev videov.
// Izvoz mongodb_export/analize.json vsebuje rezultate prejšnjih agregacij in ročno določene teme.
// Samo na prazni lokalni bazi po uvozu iz točke 4, ne na obstoječem Atlasu.
/*
db = db.getSiblingDB("seminarska_poplave");
const fs = require("node:fs");
const analize = JSON.parse(fs.readFileSync("mongodb_export/analize.json", "utf8"));
db.analize.insertMany(analize);
for (const analiza of analize) {
    const kljucne = analiza.kljucne_besede.map(b => b.beseda);
    const iskalne = [...new Set(kljucne.concat(analiza.pogostost.map(b => b.lema)))];
    db.videoposnetki.updateOne({video_id: analiza.video_id}, {
        $set: {kljucne_besede: kljucne, iskalne_besede: iskalne, teme: analiza.teme}
    });
}
*/

// 7.1 Besede, ki se pojavljajo v vseh štirih videih
use("seminarska_poplave");
db.besede.aggregate([
    {$group: {_id: "$lema", videi: {$addToSet: "$video_id"}, stevilo: {$sum: 1}}},
    {$match: {$expr: {$eq: [{$size: "$videi"}, 4]}}},
    {$sort: {stevilo: -1, _id: 1}}
]);

// 7.2 Ključne besede, značilne samo za posamezen video (DF = 1)
use("seminarska_poplave");
db.analize.aggregate([
    {$unwind: "$kljucne_besede"},
    {$match: {"kljucne_besede.DF": 1}},
    {$project: {_id: 0, video_id: 1, beseda: "$kljucne_besede.beseda", ocena: "$kljucne_besede.ocena"}},
    {$sort: {video_id: 1, ocena: -1, beseda: 1}}
]);

// 7.3 Primerjava vseh lem dveh videov.
// Ponovi za vseh šest dvojic, tako da spremeniš ID-ja v $match.
use("seminarska_poplave");
db.besede.aggregate([
    {$match: {video_id: {$in: ["v01", "v02"]}}},
    {$group: {_id: "$lema", videi: {$addToSet: "$video_id"}}},
    {$match: {$expr: {$eq: [{$size: "$videi"}, 2]}}},
    {$group: {_id: null, skupne: {$push: "$_id"}, presek: {$sum: 1}}}
]);

// 7.3 Skupne ključne besede dveh videov (top TF-IDF).
// Za širši seznam spremeni kljucne_besede v iskalne_besede.
use("seminarska_poplave");
db.videoposnetki.aggregate([
    {$match: {video_id: {$in: ["v01", "v02"]}}},
    {$sort: {video_id: 1}},
    {$group: {_id: null, seznami: {$push: "$kljucne_besede"}}},
    {$project: {_id: 0, skupne: {$setIntersection: [
        {$arrayElemAt: ["$seznami", 0]}, {$arrayElemAt: ["$seznami", 1]}
    ]}}},
    {$project: {skupne: 1, presek: {$size: "$skupne"}}}
]);

// 8. Q1 – po temi
use("seminarska_poplave");
db.videoposnetki.find({teme: "poplave in obnova"}, {_id: 0, video_id: 1, naslov: 1});

// Q2 – vsaj ena ključna beseda
use("seminarska_poplave");
db.videoposnetki.find({
    iskalne_besede: {$in: ["savinja", "kamnik", "hiša", "vodotok"]}
}, {_id: 0, video_id: 1, naslov: 1});

// Q3 – skupne iskalne besede z v01
use("seminarska_poplave");
db.videoposnetki.aggregate([
    {$match: {video_id: "v01"}},
    {$lookup: {from: "videoposnetki", let: {kw: "$iskalne_besede"}, pipeline: [
        {$match: {video_id: {$ne: "v01"}}},
        {$project: {_id: 0, video_id: 1, naslov: 1, skupne: {$setIntersection: ["$iskalne_besede", "$$kw"]}}},
        {$set: {stevilo: {$size: "$skupne"}}},
        {$match: {stevilo: {$gt: 0}}},
        {$sort: {stevilo: -1, video_id: 1}}
    ], as: "ujemanja"}},
    {$unwind: "$ujemanja"},
    {$replaceWith: "$ujemanja"}
]);

// Q4 – tema in obdobje
use("seminarska_poplave");
db.videoposnetki.find({
    teme: "poplave in obnova", datum: {$gte: "2024-08-01", $lte: "2024-08-31"}
}, {_id: 0, video_id: 1, naslov: 1});

// Q5 – vrsta in tema
use("seminarska_poplave");
db.videoposnetki.find({
    vrsta: "informativni prispevek", teme: "poplave in obnova"
}, {_id: 0, video_id: 1, naslov: 1});
