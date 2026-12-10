# Picture timeline of "Aroma Daun, Teriakan Minta Tolong" (src/story.ts): 19 shots, 1670 frames at 30 fps = 55.667 s. Voice ends at 54.46 s ("sendiri.").
import json
FPS = 30
TOTAL = 1670
DUR = TOTAL / FPS
fr = lambda f: f / FPS
_CUTS = [0, 65, 151, 237, 336, 388, 444, 531, 663, 748, 838, 924, 1024, 1056, 1146, 1271, 1339, 1417, 1518, TOTAL]
SHOTS = {i + 1: (_CUTS[i], _CUTS[i + 1], "golden" if i + 1 >= 18 else "day") for i in range(19)}
XFADE = {7: 8, 9: 8, 11: 8, 14: 8, 18: 8}
LAST_WORD = 54.46        # end of "sendiri."
LANDING = 1410 / FPS     # the wasps land on the caterpillar (camera kick)
STING = 1634 / FPS


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return 19


def words(path):
    return json.load(open(path, encoding="utf-8"))
