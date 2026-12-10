# Original score for "Bunga Tahi Kotok" (52.3 s): a gentle village piece in D major (pentatonic colours, plucked strings, glockenspiel, vibes, music box),
# 84 bpm. It follows the picture: pagi (calm) | wabah (the plague: D minor, low pad, soft timpani) | terang (hope returns, the field is green) |
# cara (how the flower works: curious vibes and music box) | hangat (warm resolution, last chord lands on "hidup").
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
Q = 60.0 / 84.0                 # quarter note (s)
BAR = 4 * Q
F = I.m2f

SECTIONS = [("pagi", 0.0, T.FLASH), ("wabah", T.FLASH, T.fr(804)), ("terang", T.fr(804), T.fr(1038)), ("cara", T.fr(1038), T.fr(1378)), ("hangat", T.fr(1378), T.DUR)]
TARGET = {"pluck": -5.0, "pad": -9.0, "glock": -10.0, "vibes": -8.0, "musicbox": -9.0, "timpani": -11.0, "triangle": -15.0}

R = rng(2611)


def _r():
    return rng(int(R.integers(1 << 30)))


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0):
        buf = self.track(name, 0.2)
        if t < T.DUR - 0.05:
            place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


# chords as midi triads (root position, mid register) + bass note
CH = {"D": ([50, 57, 62, 66], 38), "Bm": ([47, 54, 59, 62], 35), "G": ([43, 55, 59, 62], 43), "A": ([45, 57, 61, 64], 45), "Em": ([52, 55, 59, 64], 40),
      "Dm": ([50, 57, 62, 65], 38), "Bb": ([46, 53, 58, 62], 34), "Gm": ([43, 55, 58, 62], 43), "A7": ([45, 55, 61, 64], 45), "F": ([45, 53, 57, 60], 41)}
PENT = {"D": [74, 76, 78, 81, 83, 86], "Dm": [74, 77, 79, 81, 84]}


def arp(b, name, t0, chord, vel, pat=(0, 1, 2, 3, 2, 1, 2, 1), step=Q / 2, octave=12):
    tones = CH[chord][0]
    for i, k in enumerate(pat):
        t = t0 + i * step
        x = I.pluck(F(tones[k % len(tones)] + octave), vel * R.uniform(0.9, 1.05), _r(), dur=0.9, bright=0.5)
        b.add(name, x, t, p=0.15 * (1 if i % 2 else -1))


def bed(b, t0, bars, chord, vel, warm=900.0, att=0.5):
    tones = CH[chord][0]
    b.add("pad", I.pad([F(m) for m in tones], bars * BAR, vel, _r(), att=att, rel=0.9, warm=warm), t0)


def build():
    b = Band()
    for name, send in [("pluck", 0.18), ("pad", 0.25), ("glock", 0.22), ("vibes", 0.26), ("musicbox", 0.26), ("timpani", 0.18), ("triangle", 0.25)]:
        b.track(name, send)

    # ---- pagi 0 - 17.43: calm village morning, Dmaj - Bm - G - A, plucks + a few glock phrases; the pad enters after the first bar
    prog = ["D", "Bm", "G", "A", "D", "Bm"]
    for i, ch in enumerate(prog):
        t0 = i * BAR
        if t0 >= T.FLASH - 0.2:
            break
        arp(b, "pluck", t0, ch, 0.50 if i else 0.58)
        if i >= 1:
            bed(b, t0, 1, ch, 0.34)
    for t, m, v in [(1.0, 81, .5), (1.7, 83, .45), (2.4, 86, .55), (6.8, 83, .45), (7.5, 81, .45), (8.2, 78, .5), (12.5, 81, .45), (13.2, 83, .45), (14.0, 86, .5), (15.4, 81, .4)]:
        b.add("glock", I.glock(F(m), v, _r()), t, -0.2)
    b.cues.append((0.0, "pagi: pluck arpeggios D-Bm-G-A, soft pad from bar 2, sparse glockenspiel"))

    # ---- wabah 17.43 - 26.8: Dm - Bb - Gm - A7, low pad, soft timpani on beats 1 and 3, sparse low plucks (the plague)
    t0 = T.FLASH
    for i, ch in enumerate(["Dm", "Bb", "Gm", "A7"]):
        tb = t0 + i * BAR * 0.95
        bed(b, tb, 1, ch, 0.40, warm=520.0, att=0.7)
        for k in (0, 2):
            b.add("timpani", I.timpani(F(CH[ch][1] - 12 + 24), 0.34 + 0.06 * k, _r(), dur=1.6), tb + k * Q, 0.0)
        arp(b, "pluck", tb, ch, 0.34, pat=(0, 2, 1, 3), step=Q, octave=0)
    b.add("timpani", I.timpani(F(38), 0.5, _r(), dur=1.8), T.fr(743))        # the last plants die
    b.cues.append((t0, "wabah: Dm-Bb-Gm-A7, warm-less pad, soft timpani, slow low plucks"))

    # ---- terang 26.8 - 34.6: the father's field is green: major again, rising vibes line over G - A - Bm - A
    t0 = T.fr(804)
    for i, ch in enumerate(["G", "A", "Bm", "A"]):
        tb = t0 + i * BAR * 0.92
        arp(b, "pluck", tb, ch, 0.50, pat=(0, 1, 2, 3, 2, 3, 2, 1), step=Q / 2)
        bed(b, tb, 1, ch, 0.36)
    for t, m in [(0.1, 74), (0.5, 78), (1.0, 81), (1.8, 83), (2.7, 86), (3.5, 83), (4.3, 86), (5.2, 88)]:
        b.add("vibes", I.vibes(F(m), 0.55, _r(), dur=1.4, damp=0.9), t0 + t, 0.2)
    b.cues.append((t0, "terang: G-A-Bm-A, rising vibes line, brighter plucks"))

    # ---- cara 34.6 - 45.93: curious music box + vibes over Em - A - D - Bm (the flower works): ticking triangle, staccato box notes
    t0 = T.fr(1038)
    for i, ch in enumerate(["Em", "A", "D", "Bm", "Em"]):
        tb = t0 + i * BAR * 0.82
        if tb >= T.fr(1378) - 0.2:
            break
        arp(b, "musicbox", tb, ch, 0.42, pat=(2, 3, 2, 1, 3, 2, 1, 0), step=Q / 2, octave=12)
        bed(b, tb, 1, ch, 0.30, att=0.4)
        for k in range(4):
            b.add("triangle", I.triangle(0.5, _r(), dur=0.5), tb + k * Q * 0.82, 0.25 * (-1) ** k)
    for t, m in [(0.5, 79), (1.2, 83), (2.0, 86), (4.0, 81), (4.7, 83), (5.5, 88), (7.6, 86), (8.3, 83)]:
        b.add("vibes", I.vibes(F(m), 0.5, _r(), dur=1.2, damp=0.7), t0 + t, -0.2)
    b.cues.append((t0, "cara: music box + vibes, ticking triangle, Em-A-D-Bm"))

    # ---- hangat 45.93 - end: D - G - A, warm pad swell; the last D chord lands on the last word (LAST) and rings to the end
    t0 = T.fr(1378)
    for i, ch in enumerate(["D", "G", "A"]):
        tb = t0 + i * BAR * 0.8
        arp(b, "pluck", tb, ch, 0.46, pat=(0, 1, 2, 3, 2, 1, 0, 1), step=Q / 2)
        bed(b, tb, 1, ch, 0.40, att=0.5)
    b.add("pad", I.pad([F(m) for m in [50, 57, 62, 66, 74]], T.DUR - T.LAST + 0.4, 0.46, _r(), att=0.35, rel=1.0, warm=1100.0), T.LAST - 0.15)
    b.add("glock", I.glock(F(86), 0.6, _r()), T.LAST, 0.0)
    b.add("glock", I.glock(F(90), 0.5, _r()), T.LAST + 0.18, 0.2)
    b.cues.append((t0, "hangat: D-G-A pluck, then a held D major chord with glockenspiel on the last word"))
    return b


def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.4)
    dry, wet = np.zeros((2, N)), np.zeros((2, N))
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = (round(L, 1), round(ref + TARGET.get(k, -6), 1))
        b.tr[k] = x = x * g
        dry += x
        wet += b.send[k] * x
    out = dry + 0.7 * convolve_st(wet.mean(0), hall)
    return hp(out, 30, 2), levels
