# Picture timeline for "Suling Angin Lembah" (the story's own values, from src/story.ts). The bridge example's version is kept as timeline_bridge.py.
import json
FPS = 30
TOTAL = 1681
DUR = TOTAL / FPS            # 56.033 s
fr = lambda f: f / FPS
# id: (first frame, end frame, light)
SHOTS = {1: (0, 81, "night"), 2: (81, 187, "night"), 3: (187, 276, "night"), 4: (276, 343, "night"), 5: (343, 390, "night"), 6: (390, 439, "night"),
         7: (439, 486, "day"), 8: (486, 549, "day"), 9: (549, 627, "day"), 10: (627, 680, "day"), 11: (680, 814, "day"), 12: (814, 865, "day"),
         13: (865, 946, "day"), 14: (946, 1027, "day"), 15: (1027, 1129, "day"), 16: (1129, 1199, "night"), 17: (1199, 1320, "night"),
         18: (1320, 1422, "day"), 19: (1422, 1519, "golden"), 20: (1519, TOTAL, "golden")}
XFADE = {2: 8, 3: 6, 7: 8, 16: 8, 18: 8, 19: 6}
ROPE_TAUT = fr(1590)         # ropes go taut (build.ts)
KICK = fr(1636)              # the gust on "subuh" (story.ts KICKS)


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return 20


def words(path):
    return json.load(open(path, encoding="utf-8"))
