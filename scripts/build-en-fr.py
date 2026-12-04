"""English → French word lookup, built by reversing the same Wiktionary data (CC BY-SA 4.0)
used for French → English meanings. For each English word or short phrase, the French headwords
whose first meanings say exactly that, best matches first. Split by the first two letters."""
import re, json, os, html, collections
here = os.path.dirname(__file__)
out = os.path.join(here, "..", "public", "en-fr")
POS_SKIP = {"name", "prefix", "suffix", "punct", "symbol", "character", "abbrev", "phrase", "proverb", "letter", "intj", "interj", "interjection", "article", "particle", "contraction"}
POS_OK = {"noun": "n", "verb": "v", "adj": "adj", "adv": "adv", "prep": "prep", "pron": "pron", "conj": "conj", "num": "num", "det": "det"}

def clean(li):
    t = html.unescape(re.sub(r"<[^>]+>", "", li))
    t = re.sub(r"\s*\([^()]*\)", "", t); t = re.sub(r"\s*\([^()]*\)", "", t)
    t = re.sub(r"\s+", " ", t).strip(" .;:,")
    if re.search(r"\b(of|form)\b", t) and re.match(r"^(plural|feminine|masculine|inflection|alternative|obsolete|archaic|first|second|third|present|past|imperfect|singular|misspelling|nonstandard|eye dialect|abbreviation|initialism|synonym|form)\b", t, re.I):
        return ""
    return t

def norm(e):
    e = e.lower().strip()
    e = re.sub(r"^(to|a|an|the) ", "", e)
    e = re.sub(r"[^a-z' \-]", "", e).strip()
    return e if e and len(e.split()) <= 3 and len(e) < 30 else ""

best = collections.defaultdict(dict)  # en -> {fr: score}
forms = collections.Counter()
senses_n = collections.Counter()  # how many meanings a French word has: a good proxy for how common it is
noun_rank = {n[0]: i for i, n in enumerate(json.load(open(os.path.join(here, "..", "src", "data", "nouns-all.json"), encoding="utf-8")))}
MARKED = re.compile(r"\((?:[^()]*\b)?(slang|colloquial|informal|familiar|vulgar|dated|archaic|obsolete|rare|literary|regional|dialect|Quebec|Belgium|Switzerland|Africa|Canada|Louisiana|pejorative|offensive|euphemistic|humorous|jargon|argot|historical|poetic)\b", re.I)
for line in open(os.path.join(here, "fr-en.wiktionary.tsv"), encoding="utf-8"):
    head, _, defs = line.rstrip("\n").partition("\t")
    names = head.split("|")
    hw = names[0].replace("'", "’")
    if not re.match(r"^[a-zàâäéèêëîïôöùûüçœæ’\-]+( [a-zàâäéèêëîïôöùûüçœæ’\-]+)?$", hw) or hw.lower() != hw: continue
    forms[hw] = max(forms[hw], len(names))
    senses_n[hw] += defs.count("<li>")
    for b in re.split(r"<br><br>", defs):
        m = re.match(r"<i>([^<]*)</i>", b); pos = (m.group(1) if m else "").strip()
        if pos in POS_SKIP or pos not in POS_OK: continue
        raw = re.findall(r"<li>(.*?)</li>", b)[:3]
        senses = [clean(x) for x in raw]
        for si, sense in enumerate(senses):
            marked = 8 if MARKED.search(html.unescape(re.sub(r"<[^>]+>", "", raw[si]))) else 0
            if not sense: continue
            for ii, part in enumerate(re.split(r"[;,] | or ", sense)[:4]):
                e = norm(part)
                if not e: continue
                score = si * 3 + ii + marked
                if " " in hw: score += 3
                if hw == e: score += 10  # an English loanword is rarely what a learner wants
                prev = best[e].get(hw)
                if prev is None or score < prev[0]: best[e][hw] = (score, POS_OK[pos])
shards = collections.defaultdict(dict)
for e, d in best.items():
    def rank(kv):
        fr, (sc, p) = kv
        common = min(senses_n[fr], 12)
        nr = noun_rank.get(fr)
        bonus = (4 if nr < 2000 else 2 if nr < 6000 else 0) if nr is not None else 0
        return (sc - common * 0.3 - bonus, len(fr))
    ranked = [kv for kv in sorted(d.items(), key=rank) if kv[1][0] < 8][:5] or sorted(d.items(), key=rank)[:3]
    k = (re.sub(r"[^a-z]", "", e)[:2] + "__")[:2]
    shards[k][e] = [[fr, p, min(senses_n[fr], 9)] for fr, (s, p) in ranked]
os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
for k, d in shards.items():
    json.dump(d, open(os.path.join(out, k + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("english keys", len(best), "files", len(shards), "size", sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024, "KB")
for w in ["calm", "cat", "house", "to eat", "eat", "beautiful", "quickly", "apple", "work", "run", "happy", "car", "nevertheless", "to calm"]:
    e = norm(w); print(w, "→", shards[(re.sub(r'[^a-z]', '', e)[:2] + '__')[:2]].get(e))
