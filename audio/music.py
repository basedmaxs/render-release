# Original score for "Aroma Daun, Teriakan Minta Tolong", synthesized here (D major pentatonic, 76 bpm): warm pad + vibraphone / music box / plucks.
# Sections follow the picture: hook (the smell) | reveal (Kakek: "teriakan minta tolong") | cell (daun sobek, gas) | siren | wind | swarm (tawon menukik) | payoff.
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
Q = 60.0 / 76.0
F = I.m2f
SECTIONS = [("hook", 0.0, 14.8), ("reveal", 14.8, 22.1), ("cell", 22.1, 27.9), ("siren", 27.9, 34.1), ("wind", 34.1, 38.2),
            ("swarm", 38.2, 47.23), ("payoff", 47.23, T.DUR)]
VOICING = {"D": [50, 57, 62, 66], "A": [45, 57, 61, 64], "Bm": [47, 59, 62, 66], "G": [43, 55, 59, 62], "Em": [40, 55, 59, 64], "F#": [42, 54, 58, 61]}
ROOT = {"D": 38, "A": 45, "Bm": 35, "G": 43, "Em": 40, "F#": 42}


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N)); self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0, send=0.2):
        if t >= T.DUR - 0.02:
            return
        buf = self.track(name, send)
        place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


R = rng(2026)
_r = lambda: rng(int(R.integers(1 << 30)))
PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]
MEL = [[(0, 74), (1, 76), (1.5, 74), (2, 71), (3, 69)], [(0.5, 69), (1.5, 71), (2, 74), (3, 76)], [(0, 78), (1, 76), (2, 74), (2.5, 71), (3.5, 69)], [(1, 71), (2, 69), (3, 66)]]
MELB = [[(0, 78), (2, 76)], [(1, 74), (3, 71)], [(0.5, 81), (2.5, 78)], [(1.5, 76), (3, 74)]]


def bars(t0, t1):
    t = t0
    while t < t1 - 0.2:
        yield t
        t += 4 * Q


def pad_bars(b, t0, t1, chords, vel, warm=900.0):
    for k, t in enumerate(bars(t0, t1)):
        c = chords[k % len(chords)]
        b.add("pad", I.pad([F(m) for m in VOICING[c]], 4 * Q + 0.3, vel, _r(), att=0.9, rel=1.2, warm=warm), t)


def build():
    b = Band()
    for name, send in [("pad", 0.30), ("vibes", 0.28), ("musicbox", 0.28), ("pluck", 0.18), ("glock", 0.25), ("timpani", 0.2), ("triangle", 0.25)]:
        b.track(name, send)
    # HOOK 0-14.8: calm, warm, sparse vibes
    pad_bars(b, 0.0, 14.8, ["D", "A", "Bm", "G"], 0.5)
    for k, t in enumerate(bars(0.0, 14.8)):
        c = ["D", "A", "Bm", "G"][k % 4]
        b.add("pluck", I.pluck(F(ROOT[c] + 12), 0.5, _r(), 1.2, 0.35), t, -0.1)
        b.add("pluck", I.pluck(F(ROOT[c] + 19), 0.35, _r(), 1.0, 0.35), t + 2 * Q, 0.1)
        if k >= 1:
            for (bt, m) in MEL[k % 4]:
                b.add("vibes", I.vibes(F(m), 0.45, _r(), dur=1.6, damp=1.0), t + bt * Q, 0.15)
    b.cues.append((0.0, "hook: warm pad D-A-Bm-G, plucked bass, sparse vibraphone from bar 2"))
    # REVEAL 14.8-22.1: Kakek's laugh and "teriakan minta tolong": darker (Bm), music-box notes
    pad_bars(b, 14.8, 22.1, ["Bm", "G", "Bm", "A"], 0.5, warm=700.0)
    for k, t in enumerate(bars(14.8, 22.1)):
        c = ["Bm", "G", "Bm", "A"][k % 4]
        b.add("pluck", I.pluck(F(ROOT[c] + 12), 0.45, _r(), 1.4, 0.3), t, -0.1)
        for (bt, m) in MELB[k % 4]:
            b.add("musicbox", I.musicbox(F(m), 0.5, _r()), t + bt * Q, 0.25)
    b.cues.append((14.8, "reveal: Bm-G-Bm-A, music box over the dark pad"))
    # CELL 22.1-27.9: the leaf cell tears, gas escapes: pulsing plucks that grow
    pad_bars(b, 22.1, 27.9, ["Bm", "Em"], 0.45, warm=600.0)
    n8 = int((27.9 - 22.1) / (Q / 2))
    for i in range(n8):
        t = 22.1 + i * Q / 2
        u = i / n8
        c = "Bm" if (int((t - 22.1) / (2 * Q)) % 2 == 0) else "Em"
        b.add("pluck", I.pluck(F(ROOT[c] + (24 if i % 2 else 12)), 0.30 + 0.45 * u, _r(), 0.5, 0.5), t, 0.0)
    for k, t in enumerate(bars(22.1, 27.9)):
        b.add("timpani", I.timpani(F(ROOT["Bm"] + 12), 0.35 + 0.1 * k, _r()), t, 0.0)
    b.add("musicbox", I.musicbox(F(86), 0.5, _r()), 24.95, 0.3)
    b.cues.append((22.1, "cell: pulsing plucks (8ths) crescendo, soft timpani on the bar"))
    # SIREN 27.9-34.1: tension, two-tone alarm in music-box, rising glock run into the wind
    pad_bars(b, 27.9, 34.1, ["F#", "Bm"], 0.5, warm=800.0)
    ns2 = int((34.1 - 27.9) / (Q / 2))
    for i in range(ns2):
        t = 27.9 + i * Q / 2
        b.add("musicbox", I.musicbox(F(83 if i % 2 == 0 else 79), 0.28 + 0.3 * i / ns2, _r()), t, -0.3 if i % 2 else 0.3)
    for i in range(int((34.1 - 27.9) / Q)):
        b.add("triangle", I.triangle(0.3 + 0.2 * i / 8, _r()), 27.9 + i * Q, 0.0)
    for j, m in enumerate([66, 69, 71, 74, 78, 81]):
        b.add("glock", I.glock(F(m), 0.45 + 0.05 * j, _r()), 32.9 + j * 0.2, 0.0)
    b.cues.append((27.9, "siren: F#-Bm tension, two-tone alarm on the music box, glock run"))
    # WIND 34.1-38.2: light and rising
    pad_bars(b, 34.1, 38.2, ["D", "G"], 0.45)
    for i in range(int((38.2 - 34.1) / (Q / 2))):
        b.add("vibes", I.vibes(F(PENTA[(i % 6) + (i // 6)]), 0.38, _r(), dur=1.2, damp=0.5), 34.1 + i * Q / 2, 0.2 * (-1) ** i)
    b.cues.append((34.1, "wind: D-G, vibraphone ascending arpeggio"))
    # SWARM 38.2-47.23: the wasps come: driving 16th plucks, timpani, glock accents, builds to the landing
    pad_bars(b, 38.2, 47.23, ["D", "Bm", "G", "A"], 0.45)
    n16 = int((47.0 - 38.2) / (Q / 4))
    for i in range(n16):
        t = 38.2 + i * Q / 4
        u = i / n16
        c = ["D", "Bm", "G", "A"][int((t - 38.2) / (4 * Q)) % 4]
        acc = 1.0 if i % 4 == 0 else 0.55
        b.add("pluck", I.pluck(F(ROOT[c] + (12 if i % 8 < 4 else 19)), (0.25 + 0.4 * u) * acc, _r(), 0.35, 0.6), t, 0.0)
    for i in range(int((47.0 - 38.2) / Q)):
        b.add("timpani", I.timpani(F(ROOT["D"] + 12), 0.3 + 0.35 * i / 11, _r()), 38.2 + i * Q, 0.0)
    for k, t in enumerate(bars(38.2, 47.0)):
        for (bt, m) in MEL[(k + 1) % 4]:
            b.add("glock", I.glock(F(m + 12), 0.35, _r()), t + bt * Q, 0.2)
    b.add("timpani", I.timpani(F(38), 0.9, _r(), dur=3.0), T.LANDING, 0.0)
    b.cues.append((38.2, "swarm: driving 16th plucks + timpani crescendo to the landing at 47.0 s"))
    # PAYOFF 47.23-end: golden calm; resolve to a long D chord on the last word
    pad_bars(b, 47.4, 54.3, ["D", "A", "G", "D"], 0.5)
    for k, t in enumerate(bars(47.4, 54.3)):
        for (bt, m) in MEL[(k + 2) % 4]:
            b.add("vibes", I.vibes(F(m), 0.42, _r(), dur=1.8, damp=1.2), t + bt * Q, 0.1)
        b.add("pluck", I.pluck(F(ROOT["D" if k % 2 == 0 else "G"] + 12), 0.4, _r(), 1.2, 0.3), t, -0.1)
    tl = T.LAST_WORD
    b.add("pad", I.pad([F(m) for m in VOICING["D"]], 1.3, 0.6, _r(), att=0.15, rel=1.4, warm=1100.0), tl - 0.25)
    for m in (74, 78, 81):
        b.add("vibes", I.vibes(F(m), 0.55, _r(), dur=2.0), tl - 0.2, 0.0)
    b.add("glock", I.glock(F(86), 0.6, _r()), tl, 0.0)
    b.cues.append((47.23, "payoff: warm D-A-G-D, vibraphone melody resolving to a D chord on 'sendiri.'"))
    return b


TARGET = {"pad": -3.5, "vibes": -2.0, "musicbox": -3.0, "pluck": -4.0, "glock": -6.0, "timpani": -6.0, "triangle": -14.0}


def render(b, ref=-20.0):
    hall = make_ir(1.6, 7, pre=0.018, hf=1.4)
    dry, wet = np.zeros((2, N)), np.zeros((2, N))
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = (round(L, 1), round(ref + TARGET.get(k, -6), 1))
        x = x * g
        b.tr[k] = x
        dry += x
        wet += b.send[k] * x
    out = dry + 0.8 * convolve_st(wet.mean(0), hall)
    return hp(out, 30, 2), levels
