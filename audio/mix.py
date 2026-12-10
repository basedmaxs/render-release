# Final mix of "Benih di Dalam Abu": voice (gain only) + a small synthesized score (minor before "Ternyata,", major after) ducked under the speech
# + recorded SFX from the Freesound library (sfx.py, cues.json). Master -14 LUFS integrated, true peak <= -2 dBTP, exactly 50.933 s / 48 kHz / stereo / 24-bit.
import os, sys, json, time
import numpy as np
from dsp import SR, ns, dbg, lp, hp, fades, pan, st, integrated, true_peak, momentary_max, write_wav
import timeline as T
import mix_kit as K          # the kit's helpers: voice loader, speech spans, ducking, look-ahead limiter
import sfx as SFX

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = ns(T.DUR)
MUSIC_LU = -9.5              # music integrated, LU under the voice
log = lambda *a: print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def tone(f, dur, att, rel, amp=1.0, det=0.0):
    n = ns(dur); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * (1 + det) * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.6) + 0.12 * np.sin(2 * np.pi * 3 * f * t + 1.1))
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t)) / rel)
    return amp * x * env

def pluck(f, dur=1.6):
    n = ns(dur); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)
    return x * np.exp(-t * 2.6) * np.minimum(1, t / 0.004)

def score():
    out = np.zeros((2, N))
    # chords as MIDI roots (triad built on the root); minor before the pivot, then a lift to major, final chord holds under "cucunya."
    prog = [(0.0, 50, "min"), (4.2, 46, "maj"), (8.4, 55, "min"), (12.6, 45, "maj"), (16.8, 50, "min"), (21.0, 46, "maj"), (25.2, 57, "min"),
            (26.4, 53, "maj"), (30.4, 48, "maj"), (34.6, 46, "maj"), (38.8, 53, "maj"), (43.0, 48, "maj"), (46.4, 46, "maj"), (49.0, 53, "maj")]
    for i, (t0, root, q) in enumerate(prog):
        t1 = prog[i + 1][0] if i + 1 < len(prog) else T.DUR
        dur = (t1 - t0) + 1.6
        third = 3 if q == "min" else 4
        pad = np.zeros(ns(dur))
        for k, m in enumerate([root, root + third, root + 7, root + 12]):
            pad += tone(hz(m), dur, 1.4, 1.8, 0.5 if k < 3 else 0.25, det=0.0015 * (k - 1))
        pad = lp(pad, 1800)
        a = ns(t0)
        seg = pad[: max(0, N - a)]
        out[0, a:a + len(seg)] += seg * 0.9; out[1, a:a + len(seg)] += seg
        # sparse plucked figure: root, fifth, octave, fifth, one note every 0.7 s from the second beat of each chord
        notes = [root + 12, root + 12 + third, root + 19, root + 12 + third]
        tt = t0 + 0.7
        for j in range(int((t1 - t0) / 0.7)):
            m = notes[j % 4]
            if tt + j * 0.7 >= T.DUR - 0.2: break
            p = pluck(hz(m + 12 * (1 if t0 > 26.4 else 0)))
            ia = ns(tt + j * 0.7)
            seg = p[: max(0, N - ia)]
            pn = -0.25 + 0.5 * ((j % 4) / 3)
            out[0, ia:ia + len(seg)] += seg * (0.5 * (1 - pn) / 2 + 0.25); out[1, ia:ia + len(seg)] += seg * (0.5 * (1 + pn) / 2 + 0.25)
    out = hp(lp(out, 5000), 60)
    # the last chord lets go slowly after the final word, nothing else after the voice
    return fades(out, 1.0, 2.2)

def main():
    assert abs(T.TOTAL - 1528) == 0
    words = T.words(os.path.join(ROOT, "work", "words.json"))
    spans = K.speech_spans(words)
    v = K.load_voice()
    v_ref = integrated(v)
    log(f"voice {v_ref:.2f} LUFS, TP {true_peak(v):.2f} dBTP")
    m_raw = score()
    m_raw = m_raw * dbg(v_ref + MUSIC_LU - integrated(m_raw))
    m = m_raw * dbg(K.duck_db(spans, depth=-3.0))[None, :]
    log(f"music {integrated(m):.2f} LUFS ducked")
    s, C = SFX.render(v_ref)
    log(f"sfx: {len(C)} cues")
    mix = v + m + s
    g = -14.0 - integrated(mix)
    mix = mix * dbg(g)
    mix, gr = K.limiter(mix)
    mix = mix[:, :N]
    # one more pass to land on -14 after the limiter
    g2 = -14.0 - integrated(mix)
    if abs(g2) > 0.3:
        mix = K.limiter(mix * dbg(g2))[0]
    lf, tp = integrated(mix), true_peak(mix)
    log(f"master {lf:.2f} LUFS, TP {tp:.2f} dBTP, {mix.shape[1] / SR:.3f} s")
    write_wav(os.path.join(ROOT, "mix_final.wav"), mix, 24)
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cues.md"), "w", encoding="utf-8") as f:
        f.write(f"# cues\nmaster {lf:.2f} LUFS, true peak {tp:.2f} dBTP\n\n" + "\n".join(f"- {c.t:6.2f} s  {c.name}  ({c.desc})  level {c.naive}" for c in C) + "\n")
    print("OK", round(lf, 2), round(tp, 2))

if __name__ == "__main__":
    main()
