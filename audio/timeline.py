# Picture timeline for the sounds of "Rumah panggung dan batu umpak" (must match src/story.ts: TOTAL, SHOTS).
import json
FPS = 30
TOTAL = 1635
DUR = TOTAL / FPS            # 54.5 s
fr = lambda f: f / FPS
FLASH = 1000.0               # no flash cut in this story (far beyond the end)
HITS: list = []
SWING_T, PUSH0 = 1.0, 1000.0
# id: (first frame, end frame, light, place)
SHOTS = {1: (0, 112, "day", "kolong"), 2: (112, 164, "day", "kolong"), 3: (164, 298, "day", "kolong"), 4: (298, 348, "day", "yard"), 5: (348, 436, "day", "yard"),
         6: (436, 528, "day", "yard"), 7: (528, 652, "night", "night"), 8: (652, 764, "night", "night"), 9: (764, 846, "night", "night"), 10: (846, 988, "night", "night"),
         11: (988, 1085, "golden", "morning"), 12: (1085, 1190, "day", "demo"), 13: (1190, 1296, "day", "demo"), 14: (1296, 1400, "day", "demo"),
         15: (1400, 1500, "golden", "morning"), 16: (1500, TOTAL, "golden", "morning")}
XFADE = {7: 10, 11: 8}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return 16


def words(path):
    return json.load(open(path, encoding="utf-8"))
