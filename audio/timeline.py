# Picture timeline for "Pagar kayu dibakar" (src/story.ts): TOTAL, SHOTS and the section times of the score.
import json
FPS = 30
TOTAL = 1586
DUR = TOTAL / FPS            # 52.87 s
fr = lambda f: f / FPS
FLASH = 1e6                  # no white flash in this story (mix.py hard-switch point, far outside the film)
# id: (first frame, end frame, light, label)
SHOTS = {
    1: (0, 87, "day", "chop"), 2: (87, 182, "day", "palm"), 3: (182, 306, "golden", "uncle arrives"), 4: (306, 417, "golden", "posts in embers"),
    5: (417, 542, "golden", "smoke"), 6: (542, 598, "golden", "almost shouts"), 7: (598, 696, "golden", "angry"), 8: (696, 766, "golden", "silent uncle"),
    9: (766, 855, "golden", "scrape"), 10: (855, 891, "golden", "ternyata"), 11: (891, 996, "day", "cutaway"), 12: (996, 1099, "day", "termites"),
    13: (1099, 1179, "day", "carbon seal"), 14: (1179, 1268, "day", "rain"), 15: (1268, 1389, "day", "no poison"), 16: (1389, 1480, "day", "post in ground"),
    17: (1480, TOTAL, "day", "twenty years"),
}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return 17


def words(path):
    return json.load(open(path, encoding="utf-8"))
