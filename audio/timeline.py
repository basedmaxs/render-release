# Picture timeline of "Bisul Akar Kedelai" (mirrors src/story.ts: SHOTS, TOTAL, FPS).
FPS = 30
TOTAL = 1699
DUR = TOTAL / FPS            # 56.633 s
fr = lambda f: f / FPS
# id: (first frame, end frame, light)
SHOTS = {1: (0, 368, "day"), 2: (368, 478, "day"), 3: (478, 596, "day"), 4: (596, 1065, "day"), 5: (1065, 1440, "day"),
         6: (1440, 1545, "day"), 7: (1545, 1632, "day"), 8: (1632, TOTAL, "golden")}
XFADE = {2: 8, 3: 8, 5: 8, 6: 8, 7: 6, 8: 8}
FLASH = 0.0


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)
