# Picture timeline for the sounds. It is READ FROM THE PICTURE: TOTAL, the SHOTS (id, first frame, end frame, light, scene) and FLASH_AT come from src/story.ts of the project,
# so the music and the mix always have the length of the film (docs/audio.md). Outside a project (no src/story.ts) it falls back to the kit scaffold "starter" (10 s, 2 shots).
# Story-specific times (a hit, a whistle, a brake) do not belong here: they are cues in audio/cues.json (docs/audio.md).
import os
import re

FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
_STORY = os.path.join(os.path.dirname(HERE), "src", "story.ts")

# fallback = example/starter: (id, first frame, end frame, light, scene)
_STARTER = [(1, 0, 150, "day", "arrive"), (2, 150, 300, "day", "talk")]


def _read():
    if not os.path.exists(_STORY):
        return 300, _STARTER, None
    _tj = os.path.join(os.path.dirname(HERE), "work", "timeline.json")      # semitake: TOTAL and the shots are derived by buildTake(), so the project writes them here
    if os.path.exists(_tj):
        import json
        j = json.load(open(_tj))
        return int(j["total"]), [tuple(x) for x in j["shots"]], j.get("flash")
    src = open(_STORY, encoding="utf-8").read()
    m = re.search(r"export\s+const\s+TOTAL\s*=\s*(\d+)", src)
    total = int(m.group(1)) if m else 300
    fl = re.search(r"export\s+const\s+FLASH_AT\s*=\s*(\d+)", src)
    shots = []
    for s in re.finditer(r"\{\s*id:\s*(\d+)\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL)\s*,\s*light:\s*\"(\w+)\"([^}]*)\}", src):
        sc = re.search(r"scene:\s*\"([\w-]+)\"", s.group(5))
        shots.append((int(s.group(1)), int(s.group(2)), total if s.group(3) == "TOTAL" else int(s.group(3)), s.group(4), sc.group(1) if sc else f"shot {s.group(1)}"))
    return total, shots or _STARTER, (int(fl.group(1)) if fl else None)


TOTAL, _SH, _FLASH_AT = _read()
if os.environ.get("AUDIO_TOTAL"):            # self-test only (audio/selftest.py): pretend the picture has this many frames
    TOTAL = int(os.environ["AUDIO_TOTAL"])
    _SH, _FLASH_AT = [(1, 0, TOTAL, "day", "test")], None
DUR = TOTAL / FPS
fr = lambda f: f / FPS
# id: (first frame, end frame, light, scene)
SHOTS = {i: (a, b, light, scene) for i, a, b, light, scene in _SH}
# the white flash of a time jump (seconds), None when the story has none
FLASH = fr(_FLASH_AT) if _FLASH_AT is not None and _FLASH_AT < TOTAL else None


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
    import json
    return json.load(open(path, encoding="utf-8"))
