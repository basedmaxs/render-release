# Score for "Suling Angin Lembah", composed and synthesized here (A minor pentatonic, 80 bpm: one quarter = 0.75 s).
# It follows the picture: a hushed night (drone pad, single bell notes) -> a shiver at the imagined ghost -> a light morning walk (plucks, brush)
# -> wonder as the camera climbs to the flute (vibes arpeggio, swelling pad) -> the warm music-box tune of the explanation -> a calm night room
# -> a sunny yard -> the high wail (tremolo cluster) -> the urgent pulse of tying the roof down, one big hit on the gust ("subuh").
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
Q = 0.75
F = I.m2f

SECTIONS = [("night", 0.0, 13.0), ("ghost", 13.0, 14.6), ("morning", 14.6, 21.0), ("discovery", 21.0, 28.8), ("explain", 28.8, 37.6),
            ("room", 37.6, 44.0), ("yard", 44.0, 47.4), ("wail", 47.4, 50.6), ("storm", 50.6, T.DUR)]
CH = {"Am": [45, 52, 57, 60], "C": [48, 55, 60, 64], "F": [41, 53, 57, 60], "G": [43, 55, 59, 62], "Em": [40, 52, 59, 64], "Dm": [50, 57, 62, 65]}


class Band:
    def __init__(self):
        self.tr = {}
        self.send = {}
        self.cues = []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        buf = self.track(name, send)
        place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


R = rng(2207)


def _r():
    return rng(int(R.integers(1 << 30)))


def chord(b, name, t, dur, vel=0.5, att=0.8, rel=1.0, warm=800.0, trem=None, drop=0):
    notes = [m - 12 * (1 if i < drop else 0) for i, m in enumerate(CH[name])] if drop else CH[name]
    b.add("pad", I.pad([F(m) for m in notes], dur, vel, _r(), att, rel, warm, 7.0, trem), t)


def note(b, track, t, m, vel, p=0.0, **kw):
    if track == "glock":
        x = I.glock(F(m), vel, _r())
    elif track == "vibes":
        x = I.vibes(F(m), vel, _r(), dur=kw.get("dur", 2.0), damp=kw.get("damp"))
    elif track == "musicbox":
        x = I.musicbox(F(m), vel, _r())
    elif track == "pluck":
        x = I.pluck(F(m), vel, _r(), dur=kw.get("dur", 0.9), bright=kw.get("bright", 0.5))
    elif track == "timpani":
        x = I.timpani(F(m), vel, _r())
    b.add(track, x, t, p)


def build():
    b = Band()
    for name, send in [("pad", 0.28), ("vibes", 0.28), ("glock", 0.24), ("musicbox", 0.26), ("pluck", 0.2), ("brush", 0.12), ("timpani", 0.2), ("cymbal", 0.2)]:
        b.track(name, send)

    # ---- night 0 - 13: a hushed drone and single bell notes; a soft low hit under the second moan (9.2)
    chord(b, "Am", 0.0, 6.2, 0.55, att=2.2, rel=2.2, warm=520)
    chord(b, "F", 6.2, 6.6, 0.5, att=2.0, rel=2.2, warm=520)
    for t, m, v in [(2.9, 88, 0.30), (7.6, 81, 0.28), (10.7, 84, 0.30)]:
        note(b, "glock", t, m, v, 0.25)
    for t, m, v in [(4.6, 57, 0.36), (9.9, 52, 0.34)]:
        note(b, "vibes", t, m, v, -0.2, dur=3.0, damp=2.4)
    note(b, "timpani", 9.2, 33, 0.30)
    b.cues.append((0.0, "night: Am drone, single bells; soft low hit under the second moan"))

    # ---- ghost 13 - 14.6: a shiver, resolved by the dawn chord at the cut to morning
    chord(b, "Am", 13.0, 1.5, 0.45, att=0.5, rel=0.3, warm=1800, trem=lambda t: 0.55 + 0.45 * np.sin(2 * np.pi * 7.5 * t))
    b.cues.append((13.0, "ghost: tremolo cluster (the imagined ghost)"))
    chord(b, "C", 14.6, 3.0, 0.5, att=0.35, rel=1.0, warm=900)
    note(b, "glock", 14.6, 84, 0.5, 0.2)
    b.cues.append((14.6, "dawn: C major chord + bell on the cut to morning"))

    # ---- morning 14.6 - 21: light plucks on the pentatonic, brush on the offbeats; chords C - G - Am
    mel = [(0, 69), (1, 72), (1.5, 76), (2, 74), (3, 72), (4, 76), (5, 79), (6, 76), (6.5, 74), (7, 72), (8, 69), (9, 72), (9.5, 74), (10, 76)]
    for beat, m in mel:
        note(b, "pluck", 14.6 + beat * Q, m, 0.5, 0.15, dur=0.9, bright=0.55)
    for k in range(int(6.4 / (Q / 2))):
        if k % 2:
            b.add("brush", I.brush(0.35, _r()), 14.6 + k * Q / 2, 0.1)
    chord(b, "G", 17.6, 3.2, 0.45, att=0.4, rel=0.8, warm=900)
    chord(b, "Am", 20.7, 1.2, 0.45, att=0.3, rel=1.4, warm=800)
    for t, m in [(14.6, 36), (17.6, 43), (20.6, 45)]:
        note(b, "pluck", t, m, 0.6, -0.1, dur=1.4, bright=0.2)
    b.cues.append((14.6, "morning walk: pentatonic plucks, brush offbeats, C - G - Am"))

    # ---- discovery 21 - 28.8: a rising vibes arpeggio, the pad swells as the camera climbs to the flute
    arp = [57, 60, 64, 67, 69, 72, 76, 79, 81, 84]
    for i, m in enumerate(arp):
        note(b, "vibes", 21.0 + i * Q, m, 0.34 + 0.035 * i, -0.3 + 0.07 * i, dur=2.4, damp=1.6)
    chord(b, "Am", 21.0, 4.2, 0.5, att=1.8, rel=1.2, warm=700)
    chord(b, "C", 25.1, 4.0, 0.62, att=1.6, rel=1.4, warm=1100)
    note(b, "glock", 28.4, 88, 0.45, 0.0)
    note(b, "timpani", 23.0, 45, 0.30)
    b.cues.append((21.0, "discovery: ascending vibes, pad swell up to the flute"))

    # ---- explain 28.8 - 37.6: the music-box tune over a warm pad, plucked bass on the downbeats
    tune = [(0, 76), (1, 74), (1.5, 72), (2, 69), (4, 72), (5, 74), (6, 76), (7, 79), (8, 76), (9.5, 74), (10, 72), (11, 74)]
    for beat, m in tune:
        note(b, "musicbox", 28.8 + beat * Q, m, 0.55, 0.2)
    for t, ch in [(28.8, "Am"), (31.8, "C"), (34.8, "F")]:
        chord(b, ch, t, 3.1, 0.42, att=0.6, rel=1.0, warm=800)
        note(b, "pluck", t, CH[ch][0], 0.55, -0.1, dur=1.8, bright=0.15)
    b.cues.append((28.8, "explanation: music-box tune, Am - C - F pad"))

    # ---- room 37.6 - 44: calm night, soft vibes ("dengungan pelan")
    chord(b, "Am", 37.6, 6.6, 0.42, att=1.6, rel=1.8, warm=520)
    for t, m, v in [(39.2, 76, 0.30), (40.7, 74, 0.28), (42.2, 72, 0.28), (43.4, 69, 0.28)]:
        note(b, "vibes", t, m, v, 0.2, dur=2.4, damp=1.8)
    b.cues.append((37.6, "night room: low Am pad, slow vibes"))

    # ---- yard 44 - 47.4: bright plucks in C
    for k, m in enumerate([72, 76, 79, 76, 72, 76, 79, 84, 79]):
        note(b, "pluck", 44.0 + k * Q / 2, m, 0.45, -0.2 + 0.05 * k, dur=0.7, bright=0.65)
    chord(b, "C", 44.0, 3.6, 0.42, att=0.3, rel=1.0, warm=1000)
    for k in range(1, 8, 2):
        b.add("brush", I.brush(0.3, _r()), 44.0 + k * Q / 2, 0.1)
    b.cues.append((44.0, "yard: sunny plucks in C"))

    # ---- wail 47.4 - 50.6: a tremolo cluster with a flat sixth, repeated high bell
    chord(b, "Am", 47.4, 3.4, 0.5, att=0.6, rel=0.4, warm=2200, trem=lambda t: 0.55 + 0.45 * np.sin(2 * np.pi * 6.0 * t))
    b.add("pad", I.pad([F(70), F(76), F(81)], 3.0, 0.32, _r(), 0.8, 0.4, 2400.0, 9.0, lambda t: 0.6 + 0.4 * np.sin(2 * np.pi * 6.5 * t)), 47.4)
    for k in range(6):
        note(b, "glock", 47.4 + k * Q / 1.5 * 1.0, 93, 0.22 + 0.04 * k, 0.1)
    b.cues.append((47.4, "wail: tremolo cluster, repeated high bell"))

    # ---- storm 50.6 - end: an urgent pulse, a hit when the ropes go taut (53.0), the big hit on the gust (54.5), a ringing Am to the end
    chord(b, "Am", 50.6, 4.0, 0.5, att=1.8, rel=0.8, warm=700, drop=2)
    for k in range(int((54.45 - 50.6) / (Q / 2))):
        t = 50.6 + k * Q / 2
        note(b, "timpani", t, 33 if k % 2 == 0 else 40, 0.16 + 0.012 * k)
        if k % 2:
            b.add("brush", I.brush(0.30 + 0.02 * k, _r()), t, 0.1)
    note(b, "timpani", T.ROPE_TAUT, 33, 0.5)
    note(b, "timpani", T.KICK, 33, 0.8)
    b.add("cymbal", I.cymbal(0.35, _r(), dur=2.6), T.KICK, 0.0)
    chord(b, "Am", T.KICK, T.DUR - T.KICK + 0.6, 0.6, att=0.05, rel=1.4, warm=900)
    for k, m in enumerate([57, 60, 64, 69]):
        note(b, "glock", T.KICK + 0.2 + k * 0.28, m + 12, 0.35, -0.2 + 0.14 * k)
    b.cues.append((50.6, "storm: urgent timpani/brush pulse; hits at the taut rope (53.0) and on the gust (54.45)"))
    return b


TARGET = {  # relative balance inside the band (LU, measured on each track's own active span)
    "pad": -3.5, "vibes": -2.0, "musicbox": -1.5, "glock": -6.0, "pluck": -4.0, "brush": -13.0, "timpani": -5.0, "cymbal": -11.0,
}


def render(b, ref=-20.0):
    hall = make_ir(1.8, 7, pre=0.018, hf=1.4)
    dry = np.zeros((2, N))
    wet_hall = np.zeros((2, N))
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
        wet_hall += b.send[k] * x
    out = dry + 0.8 * convolve_st(wet_hall.mean(0), hall)
    out = hp(out, 30, 2)
    return out, levels
