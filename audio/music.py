# Musik "Kutukan Beringin": disintesis dari nol (numpy), pentatonik minor yang berakhir di mayor. Tujuh bagian mengikuti film:
# mesin -> legenda -> cibir -> pivot -> mekanisme (air) -> ancaman -> resolusi. Antarmuka sama dengan mix.py: SECTIONS, build(), render(b, ref).
import numpy as np
from dsp import SR, ns, lp, hp, pan, fades, make_ir, convolve_st, integrated, rng
import timeline as T

N = ns(T.DUR)
SECTIONS = [("mesin", 0.0, 352 / 30), ("legenda", 352 / 30, 440 / 30), ("cibir", 440 / 30, 580 / 30), ("pivot", 580 / 30, 728 / 30),
            ("mekanisme", 728 / 30, 1068 / 30), ("ancaman", 1068 / 30, 1250 / 30), ("resolusi", 1250 / 30, T.DUR)]
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
A, C, D, E, G = 0, 3, 5, 7, 10           # pentatonik A minor (derajat dari A)
PENT = [0, 3, 5, 7, 10]


def pluck(f, dur, bright=1.0, dec=4.5):
    t = np.arange(ns(dur)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * dec) + 0.32 * bright * np.sin(2 * np.pi * f * 3.97 * t) * np.exp(-t * dec * 2.6) + 0.1 * bright * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * dec * 5)
    return fades(y * 0.8, 0.002, 0.02)


def bell(f, dur, dec=1.5):
    t = np.arange(ns(dur)) / SR
    y = sum(a * np.sin(2 * np.pi * f * p * t + i) * np.exp(-t * dec * (1 + 0.5 * i)) for i, (p, a) in enumerate([(1, 1.0), (2.76, 0.55), (5.4, 0.28), (8.93, 0.12)]))
    return fades(y * 0.55, 0.002, 0.05)


def pad(freqs, dur, att=1.2, rel=1.5, dark=1500):
    t = np.arange(ns(dur)) / SR
    y = np.zeros_like(t)
    for f in freqs:
        for det in (-0.004, 0.0, 0.004):
            ff = f * (1 + det)
            y += np.sin(2 * np.pi * ff * t) + 0.35 * np.sin(4 * np.pi * ff * t) + 0.12 * np.sin(6 * np.pi * ff * t)
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
    return lp(y * env / (len(freqs) * 3), dark)


def drone(f, dur, trem=0.3, att=1.5, rel=1.5):
    t = np.arange(ns(dur)) / SR
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t)
    y *= 1 + 0.18 * np.sin(2 * np.pi * trem * t)
    return lp(y * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel) * 0.5, 450)


def thump(dur=0.35, f0=70):
    t = np.arange(ns(dur)) / SR
    return np.sin(2 * np.pi * (f0 * (1 + 1.2 * np.exp(-t * 25))) * t) * np.exp(-t * 9)


class Score(list):
    """daftar peristiwa musik + cues (t, keterangan) untuk audio/cues.md"""
    cues: list = []


def build():
    ev = Score(); ev.cues = [(0.0, "mesin: dengung diesel + marimba"), (5.2, "lonceng di Pak Darso"), (11.73, "legenda: gugus minor kedua"), (14.67, "cibir: pizzikato menyindir"), (19.33, "pivot: hening, lonceng"), (22.2, "pad naik di bukan hantu"), (24.27, "mekanisme: arpeggio air naik"), (35.6, "ancaman: detak jantung"), (41.67, "resolusi: akord mayor hangat"), (48.2, "akord akhir di melanggarnya")]                                         # (t, samples mono, pan, gain)
    add = lambda t, x, p=0.0, g=1.0: ev.append((t, x, p, g))
    r = rng(7)
    # ---- mesin 0 - 11.7 s: dengung diesel rendah + ostinato marimba yang jarang, satu lonceng di "Pak Darso"
    add(0.0, drone(hz(33), 12.2, 0.25), 0, 0.9)
    step = 0.3
    cyc = [0, 7, 3, 7, 0, 5, 3, 7]
    for i in range(int(11.7 / step)):
        if i % 2 == 0 or i % 8 == 5:
            add(i * step, pluck(hz(57 + cyc[i % 8]), 0.9, 0.8), -0.25 + 0.5 * (i % 3) / 2, 0.32)
    add(5.2, bell(hz(81), 2.5), 0.2, 0.5)
    # ---- legenda 11.73 - 14.67 s: gugus minor kedua yang gelap, lonceng tinggi bergetar
    add(11.6, drone(hz(33), 3.2, 0.5), 0, 0.8); add(11.6, drone(hz(34), 3.2, 0.7), 0, 0.7)
    for k in range(5):
        add(11.9 + k * 0.5, bell(hz(87 + (k % 2)), 1.6, 2.0), -0.4 + 0.2 * k, 0.28)
    add(11.7, pad([hz(45), hz(46), hz(52)], 3.2, 0.8, 0.6, 700), 0, 0.5)
    # ---- cibir 14.67 - 19.33 s: pizzikato menyindir, turun-turun, bergantian kiri dan kanan
    seq = [69, 67, 64, 62, 64, 62, 60, 57]
    for k in range(int(4.7 / 0.2)):
        add(14.67 + k * 0.2, pluck(hz(seq[k % 8] + (12 if k % 16 >= 8 else 0)), 0.35, 1.1, 8), -0.5 if k % 2 else 0.5, 0.26)
    add(14.67, drone(hz(33), 4.8, 0.2), 0, 0.5)
    # ---- pivot 19.33 - 24.27 s: hening, lonceng di "nyata", "hantu", "kekeringan", pad naik
    add(19.4, drone(hz(33), 5.0, 0.15), 0, 0.55)
    for t, m in ((20.6, 88), (21.5, 84), (22.3, 91), (23.0, 79)):
        add(t, bell(hz(m), 2.6, 1.3), 0.15, 0.55)
    add(22.2, pad([hz(45), hz(52), hz(57), hz(60)], 2.3, 0.9, 0.4, 1400), 0, 0.6)
    # ---- mekanisme 24.27 - 35.6 s: arpeggio air yang naik, pad A minor 9, denyut bas
    add(24.27, pad([hz(45), hz(52), hz(57), hz(60), hz(64)], 11.4, 1.5, 2.0, 1800), 0, 0.7)
    ar = [0, 3, 7, 10, 12, 15, 19, 22, 19, 15, 12, 10, 7, 3]
    for i in range(int(11.0 / 0.15)):
        vel = 0.18 + 0.2 * min(1, i / 40)
        add(24.5 + i * 0.15, pluck(hz(57 + ar[i % len(ar)] + (12 if (i // 14) % 2 else 0)), 0.8, 1.0), -0.5 + 1.0 * ((i * 7) % 10) / 9, vel)
    for k in range(9):
        add(24.9 + k * 1.2, thump(0.5, 55), 0, 0.35)
    for t, m in ((27.0, 93), (31.2, 96), (34.3, 98)):
        add(t, bell(hz(m), 2.5, 1.2), 0.3, 0.38)
    # ---- ancaman 35.6 - 41.67 s: dengung D rendah dengan b9, detak jantung, lonceng sumbang
    add(35.5, drone(hz(26), 6.4, 0.4), 0, 0.9); add(35.5, drone(hz(27), 6.4, 0.55), 0, 0.6)
    for k in range(8):
        add(35.8 + k * 0.78, thump(0.4, 60), 0, 0.7 if k % 2 == 0 else 0.4)
    for k in range(4):
        add(36.5 + k * 1.5, bell(hz(86 + (k % 2)), 1.9, 1.8), -0.3 + 0.2 * k, 0.3)
    add(37.0, pad([hz(38), hz(39), hz(45)], 4.6, 1.2, 0.5, 800), 0, 0.55)
    # ---- resolusi 41.67 - 50.2 s: A major -> D mayor yang hangat, melodi lonceng pelan, akord akhir di "melanggarnya"
    add(41.5, pad([hz(50), hz(54), hz(57), hz(62)], 8.7, 1.4, 2.5, 2600), 0, 0.9)
    add(41.67, drone(hz(38), 8.5, 0.15, 1.2, 2.0), 0, 0.5)
    mel = [(42.2, 86), (43.4, 88), (44.6, 90), (46.0, 93), (47.3, 90), (48.2, 86), (48.9, 81)]
    for t, m in mel:
        add(t, bell(hz(m), 3.2 if t > 48 else 2.4, 1.0), 0.1, 0.5)
    for k in range(7):
        add(42.4 + k * 1.0, pluck(hz(62 + [0, 4, 7, 12, 7, 4, 0][k]), 1.1, 0.7, 3.2), -0.2 + 0.07 * k, 0.22)
    return ev


def render(b, ref=-20.0):
    dry = np.zeros((2, N))
    for t, x, p, g in b:
        s = pan(x * g, p)
        a = ns(t)
        n = min(s.shape[1], N - a)
        if n > 0:
            dry[:, a:a + n] += s[:, :n]
    wet = convolve_st(dry, make_ir(1.9, 5))[:, :N]
    out = hp(dry * 0.82 + wet * 0.34, 28, 2)
    out = fades(out, 0.01, 0.4)
    gain = 10 ** ((ref - integrated(out)) / 20)
    return out * gain, {}
