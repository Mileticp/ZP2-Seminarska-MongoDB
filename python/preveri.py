"""Neodvisen kontrolni izračun iz JSON z besedami; ne uporablja MongoDB."""
from collections import Counter
from itertools import combinations
from pathlib import Path
import json
from math import isclose, log

ROOT = Path(__file__).resolve().parents[1]
def beri(path):
    return json.loads((ROOT/path).read_text(encoding="utf-8-sig"))
def blizu(a, b):
    return isclose(a, b, rel_tol=1e-12, abs_tol=1e-14)
vids = ["v01","v02","v03","v04"]
video = {r["video_id"]:r for r in beri("mongodb_export/videoposnetki.json")}
analize = {r["video_id"]:r for r in beri("mongodb_export/analize.json")}
assert sorted(video)==sorted(analize)==vids
besede = {v:beri(f"json/{v}_besede.json") for v in vids}
stavki = {v:beri(f"json/{v}_stavki.json") for v in vids}
assert sum(besede.values(),[]) == beri("mongodb_export/besede.json")
assert sum(stavki.values(),[]) == beri("mongodb_export/stavki.json")
for v in vids:
    assert all(r["video_id"]==v for r in besede[v]+stavki[v])
    sids={r["sentence_id"] for r in stavki[v]}
    assert len(sids)==len(stavki[v]) and all(r["sentence_id"] in sids for r in besede[v])
    assert len({(r["sentence_id"],r["token_id"]) for r in besede[v]})==len(besede[v])
counts={v:Counter(w["lema"] for w in rows) for v,rows in besede.items()}
df=Counter(lemma for c in counts.values() for lemma in c)
res=beri("rezultati/osnovne_analize.json")
tfidf={(r["video_id"],r["lema"]):r for r in res["tfidf"]}
assert len(tfidf)==len(res["tfidf"])==sum(len(c) for c in counts.values())
n_zero=0
for v in vids:
    for lemma,n in counts[v].items():
        r=tfidf[v,lemma]; tf=n/len(besede[v]); idf=log(4/df[lemma]); score=tf*idf
        assert (r["DF"],r["stevilo"],r["vse_besede"])==(df[lemma],n,len(besede[v]))
        assert all(blizu(r[k],value) for k,value in {"TF":tf,"IDF":idf,"TF_IDF":score}.items())
        if df[lemma]==4:
            assert r["TF_IDF"]==0 and r["IDF"]==0
            n_zero+=1
    ranked=sorted(counts[v],key=lambda l:(-counts[v][l]/len(besede[v])*log(4/df[l]),l))[:10]
    assert ranked==[r["lema"] for r in res["top"] if r["video_id"]==v]==video[v]["kljucne_besede"]
    assert ranked==[r["beseda"] for r in analize[v]["kljucne_besede"]]
    relevant={"NOUN","PROPN","VERB","ADJ","ADV"}
    freq=Counter(r["lema"] for r in besede[v] if r["del_govora"] in relevant)
    assert sorted(freq.items(),key=lambda x:(-x[1],x[0]))[:10]==[(r["lema"],r["stevilo"]) for r in res["pogostost"] if r["video_id"]==v]
    pos=Counter(r["del_govora"] for r in besede[v])
    assert pos=={r["POS"]:r["stevilo"] for r in res["pos"] if r["video_id"]==v}
    ds=next(r for r in res["dolzine"] if r["video_id"]==v)
    assert blizu(ds["povprecje"],sum(r["stevilo_besed"] for r in stavki[v])/len(stavki[v]))
assert n_zero > 0
for key,rows in beri("rezultati/primerjava.json").items():
    assert len(rows)==len(list(combinations(vids,2)))==6
    terms={v:set(counts[v]) if key=="vse_leme" else set(video[v]["kljucne_besede" if key=="kljucne" else "iskalne_besede"]) for v in vids}
    for r in rows:
        a,b=terms[r["a"]],terms[r["b"]]
        assert set(r["skupne"])==a&b and r["presek"]==len(a&b) and r["unija"]==len(a|b)
        assert blizu(r["jaccard"],len(a&b)/len(a|b))
k=beri("json/iskanja.json")
referenca=set(video[k["referenca"]]["iskalne_besede"])
pred=[
 lambda v:k["tema"] in v["teme"],
 lambda v:bool(set(v["iskalne_besede"])&set(k["kljuci"])),
 lambda v:v["video_id"]!=k["referenca"] and bool(set(v["iskalne_besede"])&referenca),
 lambda v:k["tema"] in v["teme"] and k["od"]<=v["datum"]<=k["do"],
 lambda v:k["tema"] in v["teme"] and v["vrsta"]==k["vrsta"]
]
for i,r in enumerate(beri("rezultati/iskanja.json")):
    expected={v for v in vids if pred[i](video[v])}
    assert expected=={x["video_id"] for x in r["rezultat"]}
    if i==2:
        for x in r["rezultat"]:
            assert set(x["skupne"])==referenca&set(video[x["video_id"]]["iskalne_besede"])
    print(r["oznaka"]+": "+", ".join(sorted(expected)))
print(f"OK: {len(tfidf)} ocen TF-IDF; {n_zero} ničel z DF=4; povezave, izvozi, top 10, POS, stavki, preseki in 5 iskanj.")
