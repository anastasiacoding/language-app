"""Part of speech for French words, from Wiktionary (CC BY-SA 4.0) via Vuizur/Wiktionary-Dictionaries.
headword -> "n,v" (its parts of speech in order); inflected form -> "=lemma" when the form isn't a headword."""
import re, json, os, unicodedata, collections
here = os.path.dirname(__file__)
out = os.path.join(here, "..", "public", "pos")
MAP = {"noun": "n", "verb": "v", "adj": "adj", "adv": "adv", "prep": "prep", "pron": "pron", "conj": "conj", "num": "num", "det": "det", "article": "art", "intj": "intj"}
def key(w):
    s = unicodedata.normalize("NFD", w.lower().replace("œ", "o").replace("æ", "a"))
    s = "".join(c for c in s if "a" <= c <= "z")
    return (s[:2] + "_")[:2] if s else "__"
OK = re.compile(r"^[a-zàâäéèêëîïôöùûüçœæ’\-]+$")
pos, lemma = {}, {}
for line in open(os.path.join(here, "fr-en.wiktionary.tsv"), encoding="utf-8"):
    head, _, defs = line.rstrip("\n").partition("\t")
    names = [n.lower().replace("'", "’") for n in head.split("|")]
    hw = names[0]
    if not OK.match(hw): continue
    ps = []
    for p in re.findall(r"<i>([^<]*)</i><br><ol>", defs):
        p = MAP.get(p.strip())
        if p and p not in ps: ps.append(p)
    if not ps: continue
    pos[hw] = ",".join(ps[:3])
    for f in names[1:]:
        if OK.match(f) and f != hw: lemma.setdefault(f, hw)
shards = collections.defaultdict(dict)
for w, p in pos.items(): shards[key(w)][w] = p
for f, hw in lemma.items():
    shards[key(f)][f] = (pos[f] + "|" if f in pos else "") + "=" + hw  # "fait": a noun, and a form of faire
os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
for k, d in shards.items():
    json.dump(d, open(os.path.join(out, k + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("headwords", len(pos), "forms", len(lemma), "KB", sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024)
for w in ["calme", "calmer", "mangeons", "finir", "maison", "vite", "belle", "prendre", "fait", "est"]:
    print(w, shards[key(w)].get(w))
