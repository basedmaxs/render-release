# Sounds that exist only in THIS story, written with the same decorator and primitives as sfxlib.py. This file is loaded automatically.
# It ships empty: write a recipe only when the picture shows something no recipe in sfxlib.py makes.
# Build it from what happens on screen: ask what the object is made of, how it moves, what it hits, and how big and how far away it is.
#   - material -> modal() partials (wood low and short, metal high and long, stone short and dull) or filtered noise
#   - motion   -> a swell (_swell), a glide (phase(f(t))), repeated hits with random timing
#   - size     -> lower pitch, longer decay;   distance -> use the cue's "dist" (darker, roomier), not a new recipe
# Shape of a recipe (name, default length in s, search tags, one-line help):
#
#   @sfx("my_sound", 1.5, "tags that describe it", "what it is")
#   def my_sound(r, d=1.5):          # r = the seeded random generator; d only if the recipe has a length
#       n = ns(d)
#       out = np.zeros(n)
#       ...                          # fill out (mono, float) from modal(), noise, creak(), thunk(), _at(out, part, t, gain)
#       return out
#
# Try one by ear:  python3 audio/sfx.py --render my_sound d=1.5 -o test.wav
# Then use it like any other sound:  {"t": 5.0, "sfx": "my_sound", "level": -14}
import numpy as np
from dsp import SR, TAU, ns, lp, hp, reson, smooth_noise, modal
from sfxlib import sfx, creak, thunk, _at, _t, _w, _swell


@sfx("laugh", 2.0, "laughter men hearty ha ha fishermen", "hearty male laughter: a run of 'ha' syllables whose pitch falls and whose rhythm tightens")
def laugh(r, d=2.0, f=150.0, syl=9):
    from dsp import phase
    n = ns(d)
    out = np.zeros(n)
    t0 = 0.0
    for i in range(int(syl)):
        m = int(0.15 * SR)
        tt = np.arange(m) / SR
        ff = f * (1.22 - 0.42 * tt / 0.15) * (1.0 - 0.02 * i) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * tt))
        src = sum(np.sin(phase(h * ff)) / (h ** 1.05) for h in range(1, 14))
        env = np.minimum(tt / 0.008, 1.0) * np.exp(-tt / 0.055)
        part = (reson(src, 720, 7) + 0.7 * reson(src, 1180, 9) + 0.25 * reson(src, 2700, 12)) * env
        part += hp(_w(m, r), 3500) * 0.05 * env
        part = part / (np.max(np.abs(part)) + 1e-9)
        _at(out, part, t0, 1.0 - 0.045 * i)
        t0 += 0.215 * (1.0 - 0.025 * i) * (0.92 + 0.16 * r.random())
        if t0 > d - 0.15:
            break
    return out


@sfx("octo_slide", 0.9, "octopus wet slither slide suction", "a wet slither: soft noise swell with a few sucker pops")
def octo_slide(r, d=0.9):
    n = ns(d)
    t = _t(n)
    body = lp(_w(n, r), 900) * np.sin(np.pi * t / d) ** 1.5 * 0.5
    out = body.copy()
    for k in range(7):
        tp = 0.08 + r.random() * (d - 0.2)
        m = int(0.03 * SR)
        tt = np.arange(m) / SR
        pop = np.sin(2 * np.pi * (500 + 900 * r.random()) * tt * (1 + 3 * tt)) * np.exp(-tt / 0.008)
        _at(out, pop, tp, 0.35)
    return out
