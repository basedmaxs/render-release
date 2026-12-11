# SFX stem from the recorded Freesound library (fetch_freesound.py). Nothing is synthesized here.
# Per story you write audio/cues.json only, a list of:
#   {"t": 2.40, "sfx": "wood door slam", "level": -8, "pan": 0.0, "kind": "event"}
#   {"t": 0.00, "sfx": "village morning ambience", "level": -29, "kind": "bed", "dur": 12.0}
# "sfx" = words matched against the manifest (query, title, tags); "file" (path inside the library) picks one file exactly.
# event level = LU under/over the voice (max momentary), placed SFX_DB lower; bed level = integrated, as given.
import json, os, re, subprocess
import numpy as np
from dsp import SR, ns, dbg, hp, pan, place, fades, momentary_max, integrated
import timeline as T

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("SFX_LIB") or os.path.join(HERE, "library")
N = ns(T.DUR)
SFX_DB = -6.0


class Cue:
    def __init__(self, d, rec):
        self.t, self.kind = float(d["t"]), d.get("kind", "event")
        self.name, self.p, self.dur = d.get("sfx") or d["file"], float(d.get("pan", 0.0)), d.get("dur")
        self.naive = float(d.get("level", -28 if self.kind == "bed" else -10))
        self.applied = self.naive + (SFX_DB if self.kind == "event" else 0.0)
        self.rec, self.desc, self.measured = rec, f"{rec['title']} ({rec['licence']})", None


def manifest():
    p = os.path.join(LIB, "manifest.jsonl")
    if not os.path.exists(p):
        raise SystemExit(f"SFX library not found ({p}). Run: python3 audio/fetch_freesound.py <category> <n> \"query\" "
                         "(needs access to freesound.org), or set SFX_LIB to an existing library folder.")
    with open(p, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def pick(d, man, used):
    if d.get("file"):
        hit = [r for r in man if r["file"].replace("\\", "/") == d["file"]]
    else:
        words = set(re.findall(r"[a-z0-9]+", d["sfx"].lower()))
        def score(r):
            have = set(re.findall(r"[a-z0-9]+", " ".join([r["query"], r["title"], *r.get("tags", [])]).lower()))
            return len(words & have) / max(1, len(words))
        best = max((score(r) for r in man), default=0)
        hit = [r for r in man if score(r) == best] if best >= 0.5 else []
    if not hit:
        return None
    key = d.get("sfx") or d.get("file")
    used[key] = used.get(key, -1) + 1            # repeated cues rotate through the matches
    return hit[used[key] % len(hit)]


def cues():
    with open(os.path.join(HERE, "cues.json"), encoding="utf-8") as f:
        plan = json.load(f)
    man, used, out, missing = manifest(), {}, [], []
    for d in plan:
        rec = pick(d, man, used)
        if rec is None:
            missing.append(d.get("sfx") or d.get("file"))
        else:
            out.append(Cue(d, rec))
    if missing:
        raise SystemExit("no library sound for: " + "; ".join(missing) + "  -> fetch these queries with fetch_freesound.py")
    return out


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).T.astype(np.float64)


def render(v_ref, on_event=None):
    """Same interface as before: (stereo stem, cue list). Writes SFX_CREDITS.txt (CC BY needs attribution)."""
    C = cues()
    bad = sorted({c.rec["title"] for c in C if c.rec.get("licence") != "CC0"})
    if bad:
        raise SystemExit("not CC0 (would need a credit): " + "; ".join(bad))
    out = np.zeros((2, N))
    for c in C:
        x = load(os.path.join(LIB, c.rec["file"].replace("\\", "/")))
        loud = np.flatnonzero(np.abs(x).max(0) > 0.02 * np.abs(x).max())
        if len(loud):
            x = x[:, loud[0]:]                    # the attack sits on the cue time
        if c.kind == "bed":
            n = ns(float(c.dur or T.DUR - c.t))
            x = fades(np.tile(x, (1, n // x.shape[1] + 1))[:, :n], 0.4, 0.5)
        else:
            n = ns(float(c.dur or 3.0))
            if x.shape[1] > n:
                x = fades(x[:, :n], 0.0, 0.15)
        if c.p:
            x = pan(x.mean(0), c.p)
        measure = momentary_max if c.kind == "event" else integrated
        cur = measure(np.pad(x, ((0, 0), (0, max(0, ns(0.4) - x.shape[1])))))
        if np.isfinite(cur):
            x = x * dbg(v_ref + c.applied - cur)
        c.measured = c.applied
        place(out, x, c.t)
        if on_event:
            on_event(c, x, c.t)
    credits = sorted({f"{c.rec['title']} by {c.rec['user']} - {c.rec['licence']} - {c.rec['page']}" for c in C})
    with open(os.path.join(HERE, "SFX_CREDITS.txt"), "w", encoding="utf-8") as f:
        f.write("All sound effects are CC0 (public domain): no credit or attribution is required. Source list, for the record only:\n")
        f.write("\n".join(credits) + "\n")
    return hp(out, 25, 2), C
