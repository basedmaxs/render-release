# Mix for "Bisul Akar Kedelai": voice (gain only) + score (ducked) + recorded SFX -> master -14 LUFS, <= -2 dBTP -> ../mix_final.wav
import os, json, time, numpy as np
import mix as M
from mix import *
import music_akar, sfx

MUSIC_REL = -12.5       # integrated LU of the (ducked) score under the voice
words = json.load(open(os.path.join(ROOT, "work", "words.json")))
words = words["words"] if isinstance(words, dict) else words
v = load_voice(); v_ref = integrated(v); log(f"voice {v_ref:.2f} LUFS")
m = music_akar.render(music_akar.build())[0]
m = m * dbg(duck_db(speech_spans(words)))[None, :]
m = m * dbg(v_ref + MUSIC_REL - integrated(m))
s_st, C = sfx.render(v_ref)
mix0 = v + m + s_st
G = TARGET_LUFS - lufs(mix0)
for it in range(6):
    y, g3 = limiter(mix0 * dbg(G)); L = lufs(y)
    log(f"master {it}: gain {G:+.2f} -> {L:.2f} LUFS, TP {true_peak(y):.2f}")
    if abs(L - TARGET_LUFS) < 0.02: break
    G += TARGET_LUFS - L
y = fades(y, 0.0, 0.03)
write_wav(os.path.join(ROOT, "mix_final.wav"), y)
write_wav(os.path.join(HERE, "mix.wav"), y)
log("I", round(lufs(y), 2), "TP", round(true_peak(y), 2), "LRA", round(lra(y), 2), "voice", round(lufs(v * dbg(G)), 1),
    "music", round(lufs(m * dbg(G)), 1), "sfx", round(lufs(s_st * dbg(G)), 1))
with open(os.path.join(HERE, "cues.md"), "w") as f:
    f.write("| t s | frame | kind | sound | licence |\n|---|---|---|---|---|\n")
    for c in C: f.write(f"| {c.t:.2f} | {int(c.t*30)} | {c.kind} | {c.desc} | {c.rec['licence']} |\n")
