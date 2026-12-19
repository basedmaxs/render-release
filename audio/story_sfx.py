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


@sfx("fly_buzz", 3.0, "fly flies insects buzz market", "a few flies buzzing around")
def fly_buzz(r, d=3.0):
    n = ns(d)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for _ in range(4):
        f = 150 + r.random() * 130
        wob = 1 + 0.15 * np.sin(TAU * (1.5 + r.random() * 2) * t + r.random() * 6)
        ph = np.cumsum(f * wob) / SR * TAU
        am = (0.5 + 0.5 * np.sin(TAU * (0.6 + r.random() * 1.3) * t + r.random() * 6)) ** 2
        out += (np.sin(ph) + 0.4 * np.sin(2 * ph)) * am
    return lp(out, 1800) * 0.3


@sfx("fish_flop", 0.45, "fish flop wet slap deck", "a fish body slapping a wet deck: dull thump, wet slap")
def fish_flop(r, d=0.45):
    n = ns(d)
    t = np.arange(n) / SR
    body = np.sin(TAU * (95 - 40 * t) * t) * np.exp(-t * 16)
    slap = lp(hp(smooth_noise(n, r) if False else (np.random.default_rng(int(r.random() * 1e9)).standard_normal(n)), 700), 5200) * np.exp(-t * 38)
    return body * 0.9 + slap * 0.35
