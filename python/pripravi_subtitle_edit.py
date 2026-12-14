"""Iz štirih SRT iz Subtitle Edit pripravi TXT in primerjavo s prejšnjim prepisom."""
import json
import re
from pathlib import Path
from difflib import SequenceMatcher

projekt = Path(__file__).resolve().parents[1]
prepisi = projekt / "prepisi"
posnetki = ("v01", "v02", "v03", "v04")


def preberi_srt(pot):
    vrstice = pot.read_text(encoding="utf-8-sig").splitlines()
    besedilo = []
    podnapisi = 0
    znotraj = False
    for vrstica in vrstice:
        if re.match(r"^\d\d:\d\d:\d\d[,.]\d+\s+-->\s+", vrstica):
            znotraj = True
            podnapisi += 1
        elif not vrstica.strip():
            znotraj = False
        elif znotraj:
            besedilo.append(re.sub(r"<[^>]*>", "", vrstica).strip())
    if not besedilo:
        raise ValueError(f"V {pot.name} ni besedila s časovnimi oznakami.")
    return " ".join(" ".join(besedilo).split()), podnapisi


def besede(tekst):
    return re.findall(r"[^\W\d_]+", tekst.casefold())


def razdalja(a, b):
    # Najmanjše število vstavitev, izbrisov in zamenjav besed.
    prej = list(range(len(b) + 1))
    for i, prva in enumerate(a, 1):
        spodaj = [i]
        for j, druga in enumerate(b, 1):
            spodaj.append(min(spodaj[-1] + 1, prej[j] + 1, prej[j-1] + (prva != druga)))
        prej = spodaj
    return prej[-1]


podatki = []
for video in posnetki:
    novo, st_novih = preberi_srt(prepisi / "subtitle_edit" / f"{video}.srt")
    staro, st_starih = preberi_srt(prepisi / "izvirni" / f"{video}.srt")
    analizirano = (prepisi / "prejsnji_txt" / f"{video}.txt").read_text(encoding="utf-8-sig")
    a, b, c = besede(staro), besede(novo), besede(analizirano)
    spremembe = []
    for vrsta, i, j, k, l in SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if vrsta != "equal" and max(j-i, l-k) <= 8:
            spremembe.append({"staro": " ".join(a[i:j]), "novo": " ".join(b[k:l])})
    podatki.append({
        "video_id": video, "stari_srt_vrstice": st_starih, "novi_srt_vrstice": st_novih,
        "stare_besede": len(a), "nove_besede": len(b), "stare_analizirane_besede": len(c),
        "razdalja_stari_srt": razdalja(a, b), "razdalja_prejsnji_txt": razdalja(c, b),
        "primeri": spremembe[:8],
    })
    # Posegi so izključno odstranjevanje oznak ter poenotenje presledkov.
    (prepisi / f"{video}.txt").write_text(novo + "\n", encoding="utf-8")
izhod = projekt / "rezultati" / "primerjava_prepisov.json"
izhod.write_text(json.dumps(podatki, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
for vrstica in podatki:
    print(vrstica["video_id"], vrstica["novi_srt_vrstice"], vrstica["razdalja_stari_srt"], vrstica["razdalja_prejsnji_txt"])
