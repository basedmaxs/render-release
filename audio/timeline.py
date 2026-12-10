# Picture timeline for the sounds of "Benih di Dalam Abu" (1528 frames, 50.93 s). mix.py stops when TOTAL differs from src/story.ts.
import json
FPS = 30
TOTAL = 1528
DUR = TOTAL / FPS
fr = lambda f: f / FPS
FLASH = 1e9
SPANS = [(0, 48), (48, 120), (120, 231), (231, 327), (327, 368), (368, 492), (492, 592), (592, 678), (678, 783), (783, 856), (856, 913), (913, 1017), (1017, 1150), (1150, 1210), (1210, 1338), (1338, 1374), (1374, 1431), (1431, 1528)]
SHOTS = {i + 1: (a, b, "indoor" if i < 9 else "golden", "none") for i, (a, b) in enumerate(SPANS)}
PIVOT = fr(793)          # "Ternyata,"
PAYOFF = fr(1478)        # "cucunya."
def words(path):
    return json.load(open(path, encoding="utf-8"))
def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)
