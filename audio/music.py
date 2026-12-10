# Original score for "Rumah panggung dan batu umpak" (54.5 s). A light slendro-like pentatonic (C D E G A), synthesized in instruments.py.
# Sections follow the picture: kampung (day, curious plucks) | gempa (night, low timpani + dark pad on "mengguncang") | pagi (morning, vibes, the mechanism) | akhir (music box, resolves on the sleeping grandfather).
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
F = I.m2f
SECTIONS = [("kampung", 0.0, 17.6), ("gempa", 17.6, 32.9), ("pagi", 32.9, 46.7), ("akhir", 46.7, T.DUR)]


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        buf = self.track(name, send)
        place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


R = rng(2207)
_r = lambda: rng(int(R.integers(1 << 30)))
PENT = [60, 62, 64, 67, 69, 72, 74, 76, 79]          # C D E G A C D E G


def build():
    b = Band()
    for name, send in [("pluck", 0.2), ("vibes", 0.26), ("musicbox", 0.26), ("pad", 0.28), ("timpani", 0.22), ("brush", 0.12), ("glock", 0.22)]:
        b.track(name, send)
    q = 0.6                                         # one quarter = 0.6 s (100 bpm)
    # ---- kampung 0 - 17.6: a curious little figure on the pluck, a low drone, brushes on the off-beats
    fig = [0, 2, 4, 2, 3, 1, 2, 0]
    for k in range(int(17.6 / (q / 2))):
        t = k * q / 2
        note = PENT[fig[k % 8]] + (12 if (k // 8) % 2 else 0) - 12
        if k % 2 == 0 or (k % 8) in (3, 7):
            b.add("pluck", I.pluck(F(note), 0.62 if k % 4 == 0 else 0.45, _r(), 0.8), t, -0.2 + 0.4 * ((k // 2) % 2))
        if k % 2 == 1:
            b.add("brush", I.brush(0.4, _r()), t, 0.2)
    for i, root in enumerate([48, 55, 48, 55, 53, 48]):
        b.add("pad", I.pad([F(root), F(root + 7), F(root + 12)], 2.9, 0.4, _r(), att=0.8, rel=1.2), i * 3.0, 0.0)
    for t, m in [(3.0, 76), (3.6, 74), (4.2, 72), (9.6, 79), (10.2, 76), (13.2, 72)]:
        b.add("vibes", I.vibes(F(m), 0.4, _r(), 1.4), t, 0.3)
    b.cues.append((0.0, "kampung: pluck figure (pentatonic), pad drone, brushes"))
    # ---- gempa 17.6 - 32.9: the music thins out and drops low; timpani rumbles, a dark cluster, silence under the crack
    b.add("pad", I.pad([F(36), F(43), F(46)], 4.0, 0.5, _r(), att=1.0, rel=1.5, warm=500), 17.6, 0.0)
    for t, m, v in [(19.0, 38, 0.8), (19.9, 38, 0.6), (20.5, 41, 0.7), (21.2, 38, 0.9), (22.0, 36, 0.7), (22.6, 38, 0.8), (23.1, 41, 0.9), (23.7, 38, 0.9), (24.2, 36, 1.0),
                    (24.7, 38, 0.9), (25.1, 41, 0.95), (25.5, 36, 1.0), (26.3, 38, 0.85), (27.4, 36, 0.9), (28.8, 38, 0.8), (30.2, 36, 0.7), (31.6, 36, 0.55)]:
        b.add("timpani", I.timpani(F(m), v, _r()), t, -0.1 + 0.2 * ((t * 10) % 2 > 1))
    for i, root in enumerate([36, 37, 36, 35, 36]):
        b.add("pad", I.pad([F(root + 24), F(root + 30), F(root + 36)], 3.2, 0.3, _r(), att=1.2, rel=1.4, warm=700, trem=lambda t: 1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.0 * t))), 21.0 + i * 2.4, 0.2)
    b.cues.append((17.6, "gempa: low pad, irregular timpani under the quake, tremolo cluster"))
    # ---- pagi 32.9 - 46.7: morning calm, vibes arpeggio, a glock sparkle when the cutaway opens (36.2 s)
    chords = [[48, 55, 64], [45, 52, 60], [53, 60, 67], [43, 50, 59]]
    for i, ch in enumerate(chords * 2):
        t0 = 32.9 + i * 1.75
        if t0 > 46.5:
            break
        b.add("pad", I.pad([F(m) for m in ch], 2.0, 0.42, _r(), att=0.5, rel=0.9), t0, 0.0)
        for j, m in enumerate(ch):
            b.add("vibes", I.vibes(F(m + 12), 0.45, _r(), 1.3), t0 + 0.28 + j * 0.34, -0.3 + 0.3 * j)
    b.add("glock", I.glock(F(88), 0.55, _r()), 36.2, 0.3)
    b.add("glock", I.glock(F(91), 0.5, _r()), 36.45, -0.2)
    b.cues.append((32.9, "pagi: pad + vibes arpeggio, glock sparkle on the cutaway"))
    # ---- akhir 46.7 - end: a music-box tune, resolves on C as the grandfather sleeps, pad holds
    tune = [(46.9, 76), (47.5, 74), (48.1, 72), (49.0, 69), (49.9, 72), (50.5, 74), (51.4, 76), (52.3, 72), (53.2, 67), (53.9, 72)]
    for t, m in tune:
        b.add("musicbox", I.musicbox(F(m), 0.55, _r(), 1.6), t, 0.1)
    b.add("pad", I.pad([F(48), F(55), F(64), F(67)], 7.8, 0.45, _r(), att=1.2, rel=1.6), 46.7, 0.0)
    b.cues.append((46.7, "akhir: music box tune, final C chord"))
    end = np.ones(N)
    a = ns(T.DUR - 1.6)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


TARGET = {"pluck": 0.0, "vibes": -2.0, "musicbox": -1.5, "pad": -3.5, "timpani": -4.0, "brush": -12.0, "glock": -6.0}


def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.4)
    dry, wet_hall, levels = np.zeros((2, N)), np.zeros((2, N)), {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = (round(L, 1), round(ref + TARGET.get(k, -6), 1))
        x = x * g
        b.tr[k] = x
        dry += x
        wet_hall += b.send[k] * x
    out = dry + 0.8 * convolve_st(wet_hall.mean(0), hall)
    return hp(out, 30, 2), levels
