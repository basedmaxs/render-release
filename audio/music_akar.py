# Original score for "Bisul Akar Kedelai", synthesized here (instruments.py). Pentatonic, soft:
#  0-34 s   worry: A minor pentatonic, slow breathing pad + sparse low plucks (Bu Sari's panic, the tumour fear)
#  34.3 s   relief: the officer smiles ("lega") -> C major, pluck arpeggio + glock sparkle
#  35-48 s  explanation: gentle bouncing pluck/vibes pattern under the cutaway (Rhizobium at work)
#  50.9 s   a wobbly low moment for "pingsan", then the golden resolution on "menyelamatkan panennya"
import numpy as np
from dsp import SR, ns, rng, place, fades, make_ir, convolve_st, hp, lp
import instruments as I
import timeline as T

N = ns(T.DUR)
F = I.m2f
R = rng(2026)


def build():
    dry, wet = np.zeros((2, N)), np.zeros((2, N))
    def pl(t, m, vel=0.5, dur=1.0, bus=wet, g=1.0):
        x = I.pluck(F(m), vel=vel, r=R, dur=dur, bright=0.45)
        place(bus, x, t, g); place(dry, x, t, 0.0)
    def pd(t, d, ms, vel=0.4):
        x = I.pad([F(m) for m in ms], d, vel=vel, r=R, att=1.2, rel=1.4, warm=700.0)
        place(dry, x, t, 0.8); place(wet, x, t, 0.5)
    def gl(t, m, vel=0.4):
        x = I.glock(F(m), vel=vel, r=R, dur=1.8); place(dry, x, t, 0.7); place(wet, x, t, 0.8)
    def vb(t, m, vel=0.4):
        x = I.vibes(F(m), vel=vel, r=R, dur=1.6); place(dry, x, t, 0.8); place(wet, x, t, 0.6)

    # ---- worry 0 - 34.3 : Am pad changing every 6 s, slow low pluck pulse (like a heartbeat, 66 bpm)
    chords = [(0.0, [45, 52, 57, 60]), (6.0, [45, 52, 55, 60]), (12.0, [41, 48, 55, 60]), (18.0, [43, 50, 55, 59]),
              (24.0, [45, 52, 57, 60]), (30.0, [41, 48, 53, 57])]
    for i, (t, ms) in enumerate(chords):
        d = (chords[i + 1][0] if i + 1 < len(chords) else 34.3) - t
        pd(t, d + 0.4, ms, 0.36)
    beat = 60 / 66
    t = 0.4
    k = 0
    low = [45, 45, 48, 45, 43, 45, 41, 43]
    while t < 34.0:
        pl(t, low[k % len(low)], vel=0.42 if k % 2 == 0 else 0.3, dur=1.4)
        if k % 4 == 3 and t > 6:
            vb(t + beat / 2, 69 if (k // 4) % 2 else 72, 0.18)
        t += beat * 1.0
        k += 1

    # ---- relief 34.3 - 50.5 : C major, brighter
    pd(34.3, 6.5, [48, 55, 60, 64, 67], 0.42)
    pd(40.5, 5.0, [53, 57, 60, 65], 0.40)
    pd(45.2, 5.6, [48, 55, 60, 64, 67], 0.40)
    for m in (84, 88, 91): gl(34.3 + 0.18 * (84, 88, 91).index(m), m, 0.38)
    pen = [60, 62, 64, 67, 69, 72, 69, 67]
    bpm8 = 60 / 104
    t, k = 35.2, 0
    while t < 50.2:
        pl(t, pen[k % len(pen)] + (12 if (k // 8) % 2 else 0), vel=0.34, dur=0.9)
        if k % 4 == 0: pl(t, 36 if (k // 4) % 2 == 0 else 43, vel=0.4, dur=1.4)
        if t > 41 and k % 8 == 6: vb(t, 79, 0.2)
        t += bpm8
        k += 1

    # ---- dizzy 50.6 - 51.9 : drifting minor, then resolve
    pd(50.6, 1.4, [45, 51, 57], 0.3)
    for i, m in enumerate((76, 75, 74, 72)): gl(50.9 + 0.2 * i, m, 0.2)

    # ---- golden resolution 52.0 - end
    pd(52.0, 5.0, [48, 55, 60, 64, 67, 72], 0.48)
    for i, m in enumerate((72, 76, 79, 84, 88)): gl(52.1 + 0.28 * i, m, 0.42)
    for i, m in enumerate((60, 64, 67, 72)): pl(53.6 + 0.3 * i, m, vel=0.4, dur=1.6)
    gl(55.6, 91, 0.35)
    return dry, wet


def render(b, ref=-20.0):
    dry, wet = b
    hall = make_ir(1.8, 7, pre=0.02, hf=1.2)
    out = dry + 0.55 * convolve_st(wet.mean(0), hall)
    out = hp(out, 35, 2)
    fo = ns(1.2)
    out[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
    return out[:, :N], {}
