# Original score for "Pagar kayu dibakar", composed and synthesized here (84 bpm, 1 beat = 0.714 s).
# yard (G pentatonic, plucked guitar-like arpeggio) | fire (E minor, low pad, sparse notes, soft timpani on the shout and on "Ternyata,")
# reveal (D lydian, music-box and vibes sparkle while the mechanism is explained) | payoff (G major, resolves on the last word)
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
F = I.m2f
BEAT = 60 / 84
SECTIONS = [("yard", 0.0, 9.5), ("fire", 9.5, 29.7), ("reveal", 29.7, 44.5), ("payoff", 44.5, T.DUR)]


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


R = rng(2026)


def _r():
    return rng(int(R.integers(1 << 30)))


def build():
    b = Band()
    for name, send in [("pad", 0.25), ("pluck", 0.2), ("vibes", 0.26), ("musicbox", 0.26), ("timpani", 0.18), ("glock", 0.22)]:
        b.track(name, send)
    # ---------------- yard 0 - 9.5: calm work, a plucked pentatonic figure over a warm G pad
    b.add("pad", I.pad([F(43), F(55), F(59), F(62)], 9.2, 0.5, _r(), att=1.6, rel=1.2, warm=800), 0.0, 0.0)
    pent = [67, 71, 74, 76, 74, 71, 69, 71]
    t = 0.35
    for k in range(int((9.3 - t) / (BEAT / 2))):
        b.add("pluck", I.pluck(F(pent[k % len(pent)]), 0.55 + 0.1 * (k % 4 == 0), _r(), 0.9, 0.5), t + k * BEAT / 2, (-0.3 if k % 2 else 0.3))
    b.cues.append((0.0, "yard: G pad + plucked pentatonic eighths"))
    # ---------------- fire 9.5 - 29.7: E minor drone, sparse low notes, soft timpani on the shout (18.1 s) and on "Ternyata," (28.5 s)
    for i, (a, d) in enumerate([(9.4, 5.2), (14.4, 5.2), (19.4, 5.2), (24.4, 5.4)]):
        ch = [40, 47, 52, 55] if i % 2 == 0 else [40, 47, 50, 55]
        b.add("pad", I.pad([F(m) for m in ch], d, 0.55 + 0.08 * i, _r(), att=1.4, rel=1.0, warm=650), a, 0.0)
    mel = [64, 67, 71, 67, 62, 64, 67, 64]
    for k in range(13):
        b.add("pluck", I.pluck(F(mel[k % len(mel)] - 12), 0.45, _r(), 1.4, 0.35), 10.0 + k * 1.43, -0.2)
    b.add("timpani", I.timpani(F(40), 0.55, _r()), 18.05, 0.0)
    b.add("timpani", I.timpani(F(38), 0.9, _r()), 28.45, 0.0)
    b.add("glock", I.glock(F(88), 0.5, _r()), 28.5, 0.2)
    b.cues.append((9.5, "fire: E minor pad, sparse low plucks, timpani at 18.05 and 28.45"))
    # ---------------- reveal 29.7 - 44.5: D lydian sparkle (music box 16ths) over a bright pad, vibes on the beat
    for i, a in enumerate([29.6, 33.3, 37.0, 40.7]):
        ch = [38, 50, 54, 57, 61] if i % 2 == 0 else [38, 50, 54, 59, 61]
        b.add("pad", I.pad([F(m) for m in ch], 3.8, 0.5, _r(), att=0.8, rel=0.9, warm=1100), a, 0.0)
    lyd = [74, 76, 78, 81, 83, 81, 78, 76]
    for k in range(int((44.3 - 29.9) / 0.18)):
        v = 0.38 + 0.12 * (k % 4 == 0)
        b.add("musicbox", I.musicbox(F(lyd[k % len(lyd)] + (12 if (k // 16) % 2 else 0)), v, _r()), 29.9 + k * 0.18, (-0.4 if k % 3 == 0 else 0.4 if k % 3 == 1 else 0.0))
    for k, n in enumerate([62, 66, 69, 66, 62, 66, 69, 73]):
        b.add("vibes", I.vibes(F(n), 0.55, _r(), 2.0, damp=1.6), 30.0 + k * 1.8, 0.0)
    b.cues.append((29.7, "reveal: D lydian music-box 16ths + vibes"))
    # ---------------- payoff 44.5 - end: G major, a rising plucked line, resolves on the last word
    b.add("pad", I.pad([F(43), F(55), F(59), F(62), F(67)], 7.6, 0.6, _r(), att=1.2, rel=1.4, warm=900), 44.6, 0.0)
    line = [67, 71, 74, 79, 78, 74, 71, 74, 76, 79]
    for k, n in enumerate(line):
        b.add("pluck", I.pluck(F(n), 0.6, _r(), 1.2, 0.55), 44.9 + k * 0.62, -0.25 if k % 2 else 0.25)
    for n in [67, 71, 74, 79]:
        b.add("vibes", I.vibes(F(n), 0.6, _r(), 2.6), 51.55, 0.0)
    b.add("glock", I.glock(F(91), 0.55, _r()), 51.55, 0.3)
    b.add("timpani", I.timpani(F(43), 0.45, _r()), 51.55, 0.0)
    b.cues.append((44.5, "payoff: G major rising pluck line, vibes chord on the last word"))
    return b


TARGET = {"pad": -3.5, "pluck": -3.0, "vibes": -3.0, "musicbox": -6.0, "timpani": -5.0, "glock": -9.0}


def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.4)
    yard = make_ir(0.9, 8, pre=0.008, hf=1.8, early=[(0.11, 0.5, -0.4), (0.19, 0.35, 0.5)])
    dry = np.zeros((2, N)); wet_hall = np.zeros((2, N)); wet_yard = np.zeros((2, N)); levels = {}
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
    out = dry + 0.7 * convolve_st(wet_hall.mean(0), hall) + 0.5 * convolve_st(wet_yard.mean(0), yard)
    out = hp(out, 30, 2)
    return out, levels
