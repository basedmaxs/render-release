#!/usr/bin/env python3
"""The narrator's plan: one camera beat per sentence of the voiceover (docs/narrator.md).

  python3 narrate.py [--work work] [--fps 30] [--tail 0.7] [--lead 10]

Reads work/words.json + work/phrases.json (timing.py); writes work/narrator.json (read by node motion.mjs: NARRATE / JOB / WHY lint)
and work/NARRATION.md (the shot list: one row per sentence with its job, the key word, the frame the lens must land on, and a say(...) line to paste into src/story.ts).
The job is a PROPOSAL from cue words (ternyata -> REVEAL, tapi -> COMPARE, karena -> EXPLAIN ...): read it as a director would and change it when the story wants something else.
The key word is the word the camera serves: the picture word, the pivot, the contrast, the feeling, the verb; the lens lands LEAD (10) frames before it.
"""
import argparse, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import timing  # picture_hints

SEE = {
    "ESTABLISH": "where we are and who is there", "POINT": "the thing the voice names", "FOLLOW": "the thing being done, and what it is done to",
    "COMPARE": "two things set against each other", "REVEAL": "the turn: what was held back, now seen whole", "REACT": "what the person feels",
    "EXPLAIN": "why it happens: the inside, the flow, the culprit", "ESCALATE": "pressure rising", "PAYOFF": "the consequence, the last word",
}
TARGET = {"ESTABLISH": "subject", "POINT": "object", "FOLLOW": "s: follow(figure(WHO, a))", "COMPARE": "pos, look (use compare())", "REVEAL": "subject",
          "REACT": "face", "EXPLAIN": "center", "ESCALATE": "subject (use escalate())", "PAYOFF": "subject"}
CUES = {
    "id": {
        "REVEAL": r"^(ternyata|sebenarnya|faktanya|kenyataannya|rahasianya|nah|begini|yang terjadi|jadi begini)\b",
        "COMPARE": r"^(tapi|sedangkan|padahal|daripada|dibanding|berbeda|lawan|namun|justru)$",
        "REACT": r"^(marah|takut|malu|kaget|terkejut|sedih|senang|bangga|ejek|mengejek|tertawa|menangis|cemas|curiga|heran|bingung|geram|lega)",
        "FOLLOW": r"^(ber?lari|lari|memanjat|menyapu|memukul|memalu|menggali|mendorong|membawa|melempar|menembak|mengemudi|berjalan|mengangkat|menarik|membuka|menutup|menyiram|mengayuh|mencuci|memasak|mengetik)",
        "ESCALATE": r"^(makin|semakin|kian|hampir|sebentar|akhirnya|tiba-tiba)$",
        "EXPLAIN": r"^(karena|sebab|supaya|agar|akibatnya|penyebabnya|rahasia|alasannya)$",
    },
    "en": {
        "REVEAL": r"^(you see|here'?s the thing|here'?s why|the truth|turns out|it turns out|actually|as it happens)\b",
        "COMPARE": r"^(but|while|whereas|unlike|versus|vs|yet|instead)$",
        "REACT": r"^(angry|afraid|scared|ashamed|shocked|surprised|sad|happy|proud|mock|mocked|laughed|cried|worried|suspicious|confused|furious|relieved)",
        "FOLLOW": r"^(run|ran|climb|climbed|sweep|swept|hit|hammer|hammered|dig|dug|push|pushed|carry|carried|throw|threw|shoot|shot|drive|drove|walk|walked|lift|lifted|pull|pulled|open|opened|close|closed|pour|poured|cook|cooked|type|typed)",
        "ESCALATE": r"^(more|worse|almost|nearly|finally|suddenly|closer)$",
        "EXPLAIN": r"^(because|since|so that|why|reason|cause|caused)$",
    },
}
ORDER = ["REVEAL", "COMPARE", "REACT", "FOLLOW", "ESCALATE", "EXPLAIN"]
END_S = re.compile(r"[.!?][\"”']?$")
clean = lambda w: re.sub(r"^[^\w%]+|[^\w%]+$", "", w.lower())


def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if END_S.search(w["w"]):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out


def classify(ws, lang, i, n, hints):
    """-> (job, key word index, why)"""
    cues = CUES.get(lang, CUES["en"])
    if n == 1: return "ESTABLISH", 0
    if i == n - 1: return "PAYOFF", len(ws) - 1
    if i == 0: return "ESTABLISH", 0
    text = " ".join(clean(w["w"]) for w in ws[:3])
    if re.match(cues["REVEAL"], text): return "REVEAL", 0
    toks = [clean(w["w"]) for w in ws]
    for job in ORDER[1:]:
        for k, tk in enumerate(toks):
            if re.match(cues[job], tk): return job, k
    for k, w in enumerate(ws):   # a picture word of timing.py: the thing the voice names
        if any(h[1] == w["w"] and int(round(w["s"] * 30)) - 3 == h[2] for h in hints): return "POINT", k
    long_ = [k for k, tk in enumerate(toks) if len(tk) > 4]
    return "POINT", (long_[0] if long_ else 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="work"); ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--tail", type=float, default=0.7); ap.add_argument("--lead", type=int, default=10)
    a = ap.parse_args()
    words = json.load(open(os.path.join(a.work, "words.json"), encoding="utf-8"))
    ph = json.load(open(os.path.join(a.work, "phrases.json"), encoding="utf-8"))
    if not words: sys.exit("ERROR: work/words.json is empty: fix the timing first.")
    lang, fps = ph.get("lang", "id"), a.fps
    hints = timing.picture_hints(words, lang)
    sents = sentences(words)
    rows = []
    for i, ws in enumerate(sents):
        job, k = classify(ws, lang, i, len(sents), hints)
        rows.append({"id": i + 1, "text": " ".join(w["w"] for w in ws), "start": 0 if i == 0 else int(round(ws[0]["s"] * fps)), "end": int(round(ws[-1]["e"] * fps)),
                     "key": int(round(ws[k]["s"] * fps)), "keyWord": ws[k]["w"], "job": job, "why": SEE[job], "varied": False})
    for i in range(2, len(rows)):   # the same job three times in a row is the camera repeating itself (JOBRUN)
        if rows[i]["job"] == rows[i - 1]["job"] == rows[i - 2]["job"] and rows[i]["job"] not in ("ESCALATE", "COMPARE", "PAYOFF"):
            rows[i]["job"] = "FOLLOW" if rows[i]["job"] == "POINT" else "POINT"; rows[i]["why"] = SEE[rows[i]["job"]]; rows[i]["varied"] = True
    total = int(round((max(w["e"] for w in words) + a.tail) * fps))
    json.dump({"fps": fps, "total": total, "lang": lang, "lead": a.lead, "sentences": rows}, open(os.path.join(a.work, "narrator.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    L = [f"# Narrator plan ({lang}, {total} frames = {total / fps:.1f} s, {len(rows)} sentences)", "",
         "One camera beat per sentence. The job is a proposal from cue words; change it where the story wants something else. The lens lands LEAD (10) frames before the key word.",
         "Order of a good film: ESTABLISH, then a mix of POINT / FOLLOW / REACT, one REVEAL on the pivot, EXPLAIN for the mechanism, ESCALATE before the end, PAYOFF last (docs/narrator.md).", "",
         "| # | in | sentence | job | why | key word | key frame | lens lands | target |", "|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        L.append(f"| {r['id']} | {r['start'] / fps:.1f} s | {r['text'][:70]} | **{r['job']}**{' (varied)' if r['varied'] else ''} | {r['why']} | {r['keyWord']} | {r['key']} | {max(0, r['key'] - a.lead)} | {TARGET[r['job']]} |")
    L += ["", "## say(...) lines for src/story.ts (fill the targets; split the beats by shot)", "", "```ts"]
    for r in rows:
        L.append(f"say(\"{r['job']}\", {{ word: {r['key']}, why: {json.dumps(r['why'])}, /* {TARGET[r['job']]} */ }}),   // {r['id']}: {r['text'][:60]}")
    L += ["```", "", f"LOCATIONS: this film needs at least {-(-int(round(total / fps * 1000)) // int(float(os.environ.get('PLACES_SECONDS') or 10) * 1000))} different places (docs/locations.md); you decide where the places change in work/PLAN.md.", ""]
    open(os.path.join(a.work, "NARRATION.md"), "w", encoding="utf-8").write("\n".join(L))
    print(f"-> {a.work}/narrator.json, {a.work}/NARRATION.md: {len(rows)} sentences, jobs: " + ", ".join(f"{k} {sum(1 for r in rows if r['job'] == k)}" for k in SEE if any(r['job'] == k for r in rows)))


if __name__ == "__main__":
    main()
