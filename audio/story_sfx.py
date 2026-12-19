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


@sfx("bee_buzz", 3.0, "bee insect buzz wings hover flower", "a small native bee: a wing-beat hum around 210 Hz with a wobble, louder as it comes close")
def bee_buzz(r, d=3.0):
    n = ns(d); t = np.arange(n) / SR
    wob = 1 + 0.03 * np.sin(TAU * 6.5 * t) + 0.015 * np.sin(TAU * 11 * t)
    ph = np.cumsum(TAU * 205 * wob / SR)
    x = 0.5 * np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph) + 0.1 * np.sin(5 * ph)
    x += 0.25 * hp(lp(r.standard_normal(n), 2600), 700)
    env = (0.25 + 0.75 * _swell(n, 0.55, 1.5)) * (0.85 + 0.15 * np.sin(TAU * 9 * t))
    return x * env * 0.5
