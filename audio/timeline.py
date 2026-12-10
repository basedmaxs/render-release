# Garis waktu gambar untuk suara "Kutukan Beringin Pak Darso" (1506 frame, 30 fps). Sama dengan src/story.ts (SHOTS) dan work/words.json.
import json

FPS = 30
TOTAL = 1506
DUR = TOTAL / FPS            # 50.2 s
fr = lambda f: f / FPS
FLASH = fr(100000)           # tidak ada kilat putih di film ini

# id: (frame awal, frame akhir, cahaya, tempat)
SHOTS = {
    1: (0, 62, "day", "lereng"), 2: (62, 153, "day", "lereng"), 3: (153, 218, "day", "lereng"), 4: (218, 286, "day", "lereng"),
    5: (286, 352, "day", "kaki pohon"), 6: (352, 440, "night", "legenda"), 7: (440, 506, "day", "pagar proyek"), 8: (506, 580, "day", "pagar proyek"),
    9: (580, 648, "day", "kaki pohon"), 10: (648, 690, "day", "kaki pohon"), 11: (690, 728, "day", "bukit gundul"), 12: (728, 828, "day", "bawah tajuk"),
    13: (828, 940, "day", "irisan tanah"), 14: (940, 1068, "day", "irisan tanah"), 15: (1068, 1130, "day", "lereng"), 16: (1130, 1250, "day", "desa"),
    17: (1250, 1318, "golden", "puncak"), 18: (1318, 1400, "golden", "puncak"), 19: (1400, TOTAL, "golden", "puncak"),
}
XFADE = {6: 8, 11: 8, 12: 8, 13: 8, 15: 8, 16: 8, 17: 8}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return max(SHOTS)


def words(path):
    return json.load(open(path, encoding="utf-8"))
