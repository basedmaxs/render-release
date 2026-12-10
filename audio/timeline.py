# Picture timeline of "Bunga Tahi Kotok" for the sounds (23 shots, 52.3 s). TOTAL must equal TOTAL in src/story.ts (mix.py stops otherwise).
import json

FPS = 30
TOTAL = 1569
DUR = TOTAL / FPS
fr = lambda f: f / FPS
FLASH = fr(523)                       # "Tiga minggu kemudian": white flash, time jump
LAST = fr(1530)                       # the last word, "hidup"
# id: (first frame, end frame, light)
SHOTS = {
    1: (0, 81, "day"), 2: (81, 126, "day"), 3: (126, 168, "day"), 4: (168, 243, "day"), 5: (243, 280, "day"), 6: (280, 370, "day"),
    7: (370, 433, "day"), 8: (433, 523, "day"), 9: (523, 559, "day"), 10: (559, 679, "golden"), 11: (679, 743, "golden"), 12: (743, 804, "golden"),
    13: (804, 914, "day"), 14: (914, 1000, "day"), 15: (1000, 1038, "day"), 16: (1038, 1113, "day"), 17: (1113, 1194, "day"), 18: (1194, 1257, "day"),
    19: (1257, 1296, "day"), 20: (1296, 1378, "day"), 21: (1378, 1435, "golden"), 22: (1435, 1476, "golden"), 23: (1476, TOTAL, "golden"),
}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def words(path):
    return json.load(open(path, encoding="utf-8"))
