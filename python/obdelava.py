"""Razdelitev na stavke, lematizacija ter priprava JSON za MongoDB."""
from pathlib import Path
import argparse, json, re
import classla

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "json"
# Seznam iz priloge, dopolnjen z besedo »da« (primer v 3. točki navodil).
STOP = set("""a ali ampak bi bil bila bile bili bilo biti blizu bo bodo bom bomo boste bova boš brez če cel cela
celo da dan danes do dol dva ga gor hoče hočem i in iz ja jaz je ji jih jim jo ju kaj kam kar kateri katere katerega
katerem katero kdaj kdo ker ki kje kjer kot krog lahko le lep malo manj med me mi mnogo moj moja moje mu na nad
naj najbolj nam nas naš naša naše ne nek neka neki nekaj ni nikar nikoli nima nimam nisem niti no ob oba od
okoli on ona oni ono osem pa po pod pol poleg polno ponovno pred prej pri proti razen res s sam sama sami same
se sedaj sem smo so spet sta ste stran tako tam te tega tej tem težko ti tista tiste tisti tisto tja to toda tu
tudi tvoj tvoja tvoje u v vendar več ves vsa vse vsi za zato zelo že zdaj čeprav kajti ko koli medtem nato potem
ravno skoraj""".split())

def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

parser = argparse.ArgumentParser()
parser.add_argument("--prenesi-modele", action="store_true")
args = parser.parse_args()
if args.prenesi_modele:
    classla.download("sl", type=None, processors={"tokenize":"standard","pos":"standard","lemma":"standard"})
videos = json.loads((OUT/"videoposnetki.json").read_text(encoding="utf-8"))
# CLASSLA 2.2.3 privzeto odpre veliko POS datoteko dvakrat: drugič le za
# slovar pregibanja. Isti slovar ponovno uporabim za besede tega korpusa.
# Ohranim isti model, iste slovarske zadetke in prvo ujemanje po (oblika, XPOS).
import gc
import torch
izvirni_load = torch.load
cache = {}
tokenizer = classla.Pipeline("sl", type=None, processors={"tokenize":"standard"}, use_gpu=False)
oblike=set()
for v in videos:
    tekst=(ROOT/"prepisi"/f"{v['video_id']}.txt").read_text(encoding="utf-8-sig").strip()
    oblike.update(w.text.lower() for s in tokenizer(tekst).sentences for w in s.words)
def beri_enkrat(path, *args, **kwargs):
    if not isinstance(path, (str, Path)) or Path(path).parent.name != "pos":
        return izvirni_load(path,*args,**kwargs)
    if path not in cache:
        checkpoint=izvirni_load(path,*args,**kwargs)
        checkpoint["dicts"]=[r for r in checkpoint["dicts"] if r[0] in oblike]
        cache[path]=checkpoint
        gc.collect()
    return cache[path]
try:
    torch.load = beri_enkrat
    nlp = classla.Pipeline("sl", processors="tokenize,pos,lemma", use_gpu=False)
finally:
    torch.load=izvirni_load
    cache.clear()
OUT.mkdir(exist_ok=True)
povzetki = []
for video in videos:
    vid = video["video_id"]
    text = (ROOT/"prepisi"/f"{vid}.txt").read_text(encoding="utf-8-sig").strip()
    doc = nlp(text)
    besede, stavki = [], []
    for sid, sentence in enumerate(doc.sentences, 1):
        info = {"video_id":vid,"sentence_id":sid,"tip_teksta":video["vrsta"],"vir":video["vir"]}
        stevilo = 0
        for tid, word in enumerate(sentence.words, 1):
            surface = word.text.strip().lower()
            lemma = (word.lemma or surface).strip().lower()
            pos = word.upos
            if pos in {"PUNCT","SYM","NUM"} or not re.search(r"[^\W\d_]",surface):
                continue
            stevilo += 1
            if surface in STOP or lemma in STOP:
                continue
            besede.append({**info,"token_id":tid,"beseda":surface,"lema":lemma,"del_govora":pos})
        if stevilo:
            stavki.append({**info,"besedilo":sentence.text,"stevilo_besed":stevilo})
    assert besede and stavki, f"Ni podatkov: {vid}"
    save(OUT/f"{vid}_besede.json",besede)
    save(OUT/f"{vid}_stavki.json",stavki)
    povzetki.append({"video_id":vid,"pred_stop_besedami":sum(r["stevilo_besed"] for r in stavki),
                      "po_filtriranju":len(besede),"unikatne_leme":len({w["lema"] for w in besede}),
                      "stavki":len(stavki)})
save(ROOT/"rezultati"/"priprava.json",povzetki)
print(json.dumps(povzetki,ensure_ascii=False,indent=2))
