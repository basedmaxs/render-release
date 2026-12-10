# Efek suara buatan sendiri (numpy), tanpa lisensi pihak lain: tetes air, derit kayu, angin, kicau burung. Hasil: audio/library/synth/*.wav + manifest.
import numpy as np, json, os
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "library", "synth")
rng = np.random.default_rng(21)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, btype="low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, btype="high", fs=SR, output="sos"), x)
def slow(n, hz):                                 # kebisingan lambat 0..1
    x = lp(rng.standard_normal(n), hz, 2); x = (x - x.min()) / (x.max() - x.min() + 1e-9); return x
def echo(x, delays=((0.23, 0.35), (0.41, 0.2), (0.67, 0.1))):
    y = x.copy()
    for d, g in delays:
        k = int(d * SR); y[k:] += g * x[:len(x) - k]
    return y
def fade(x, a=0.01, b=0.05):
    n = len(x); fa, fb = int(a * SR), int(b * SR); x = x.copy(); x[:fa] *= np.linspace(0, 1, fa); x[n - fb:] *= np.linspace(1, 0, fb); return x
def save(name, x, peak=0.8):
    x = x / (np.abs(x).max() + 1e-9) * peak; wavfile.write(os.path.join(OUT, name), SR, (x * 32767).astype(np.int16))

def drop(t0, n, f_lo=700, f_hi=2300, amp=1.0):
    t = np.arange(int(0.35 * SR)) / SR
    f = f_lo + (f_hi - f_lo) * (1 - np.exp(-t * 55))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * amp
    y += 0.25 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) * np.exp(-t * 40) * amp
    a = int(t0 * SR); out = np.zeros(n); m = min(len(y), n - a); out[a:a + m] = y[:m]; return out
def drip():
    n = int(2.2 * SR); x = drop(0.08, n) + drop(0.75, n, 650, 2000, 0.45) + drop(1.3, n, 800, 2600, 0.2); return fade(echo(x), 0.002, 0.2)
def creak():
    n = int(2.0 * SR); t = np.arange(n) / SR
    f = 95 + 45 * slow(n, 1.2) + 20 * np.sin(2 * np.pi * 0.9 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    stick = (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * (24 + 14 * slow(n, 2.0)) * t))) ** 2
    y = bp(saw * stick, 280, 1400) * (0.3 + slow(n, 1.5)) + 0.15 * bp(rng.standard_normal(n), 900, 2600) * stick
    return fade(y * np.sin(np.pi * t / t[-1]) ** 0.6, 0.05, 0.25)
def wind(sec=9.0, lo=160, hi=1700):
    n = int(sec * SR); base = rng.standard_normal(n)
    y = bp(base, lo, hi, 2) * (0.25 + 0.75 * slow(n, 0.35)) + 0.5 * bp(base, 90, 420, 2) * (0.2 + 0.8 * slow(n, 0.22))
    return fade(y, 0.8, 0.8)
def chirp(f0, dur, sweep, vib=0.0, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = f0 * (1 + sweep * t / dur) * (1 + vib * np.sin(2 * np.pi * 38 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 1.5 * amp
def birds(sec=9.5):
    n = int(sec * SR); out = np.zeros(n); t = 0.4
    while t < sec - 1.0:
        kind = rng.integers(0, 3); f0 = rng.uniform(2600, 4600); pos = t
        if kind == 0:                                # trill cepat 4-7 kicau pendek
            for _ in range(rng.integers(4, 8)):
                c = chirp(f0 * rng.uniform(0.95, 1.1), 0.07, rng.uniform(-0.3, 0.4), 0.02); a = int(pos * SR); out[a:a + len(c)] += c * 0.7; pos += rng.uniform(0.09, 0.13)
        elif kind == 1:                              # siul dua nada
            for s in (0.25, -0.35):
                c = chirp(f0, 0.24, s, 0.004); a = int(pos * SR); out[a:a + len(c)] += c; pos += 0.3; f0 *= 0.9
        else:                                        # satu kicau panjang naik
            c = chirp(f0 * 0.8, 0.32, 0.5, 0.01, 0.8); a = int(pos * SR); out[a:a + len(c)] += c
        t = pos + rng.uniform(0.7, 1.7)
    air = 0.04 * bp(rng.standard_normal(n), 300, 2500) * (0.3 + slow(n, 0.3))
    return fade(lp(echo(out, ((0.11, 0.25), (0.23, 0.12))), 7500) + air, 0.4, 0.8)

os.makedirs(OUT, exist_ok=True)
items = {"drip.wav": ("tetes air (sintesis)", drip()), "creak.wav": ("derit kayu (sintesis)", creak()), "wind_dry.wav": ("angin kering (sintesis)", wind(9.0, 160, 1700)),
         "wind_soft.wav": ("angin lembut (sintesis)", wind(9.0, 110, 900)), "birds.wav": ("kicau burung sore (sintesis)", birds())}
man = os.path.join(HERE, "library", "manifest.jsonl")
rows = [json.loads(l) for l in open(man, encoding="utf-8") if l.strip() and not json.loads(l)["file"].startswith("synth/")]
for fn, (title, x) in items.items():
    save(fn, x)
    rows.append({"file": f"synth/{fn}", "title": title, "user": "dibuat sendiri", "licence": "CC0 (buatan sendiri)", "page": "-", "query": "synth " + fn, "tags": ["synth"], "duration": round(len(x) / SR, 2)})
with open(man, "w", encoding="utf-8") as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
print("ok", list(items))
