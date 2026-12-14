"""Lematizacija besedila in priprava JSON za MongoDB."""
from pathlib import Path
import json
import re
import classla

projekt = Path(__file__).resolve().parents[1]
izhod = projekt / "json"
izhod.mkdir(exist_ok=True)

# Seznam iz predavanj z dodano besedo »da«, tako kot pri prvem izračunu.
stop_besede = set("""a ali ampak bi bil bila bile bili bilo biti blizu bo bodo bom bomo boste bova boš brez če cel cela
celo da dan danes do dol dva ga gor hoče hočem i in iz ja jaz je ji jih jim jo ju kaj kam kar kateri katere katerega
katerem katero kdaj kdo ker ki kje kjer kot krog lahko le lep malo manj med me mi mnogo moj moja moje mu na nad
naj najbolj nam nas naš naša naše ne nek neka neki nekaj ni nikar nikoli nima nimam nisem niti no ob oba od
okoli on ona oni ono osem pa po pod pol poleg polno ponovno pred prej pri proti razen res s sam sama sami same
se sedaj sem smo so spet sta ste stran tako tam te tega tej tem težko ti tista tiste tisti tisto tja to toda tu
tudi tvoj tvoja tvoje u v vendar več ves vsa vse vsi za zato zelo že zdaj čeprav kajti ko koli medtem nato potem
ravno skoraj""".split())

# Modele naložimo samo prvič:
# classla.download("sl")
nlp = classla.Pipeline("sl", processors="tokenize,pos,lemma", use_gpu=False)
videi = json.loads((projekt / "json" / "videoposnetki.json").read_text(encoding="utf-8"))

for video in videi:
    video_id = video["video_id"]
    besedilo = (projekt / "prepisi" / f"{video_id}.txt").read_text(encoding="utf-8-sig")
    dokument = nlp(besedilo.strip())
    besede = []
    stavki = []

    for sentence_id, stavek in enumerate(dokument.sentences, 1):
        podatki = {
            "video_id": video_id,
            "sentence_id": sentence_id,
            "tip_teksta": video["vrsta"],
            "vir": video["vir"]
        }
        stevilo_besed = 0

        for token_id, token in enumerate(stavek.words, 1):
            beseda = token.text.strip().lower()
            lema = (token.lemma or beseda).strip().lower()
            del_govora = token.upos
            if del_govora in ("PUNCT", "NUM", "SYM") or not re.search(r"[^\W\d_]", beseda):
                continue

            # Stop besede štejem v stavku, ne shranim pa jih v zbirko besede.
            stevilo_besed += 1
            if beseda in stop_besede or lema in stop_besede:
                continue
            besede.append({
                **podatki, "token_id": token_id, "beseda": beseda,
                "lema": lema, "del_govora": del_govora
            })

        if stevilo_besed:
            stavki.append({
                **podatki, "besedilo": stavek.text, "stevilo_besed": stevilo_besed
            })

    with (izhod / f"{video_id}_besede.json").open("w", encoding="utf-8") as f:
        json.dump(besede, f, ensure_ascii=False, indent=2)
    with (izhod / f"{video_id}_stavki.json").open("w", encoding="utf-8") as f:
        json.dump(stavki, f, ensure_ascii=False, indent=2)

    print(video_id, "- besede:", len(besede), "- stavki:", len(stavki))
