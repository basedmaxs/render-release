# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,758,400 samples = 57.467 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.1 LU, max momentary -8.7 LUFS, max short-term -12.6 LUFS
- Stems: voice -14.1 LUFS, music -27.6 LUFS, sfx -34.2 LUFS (voice gain +7.59 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 2.26 dB, active (>0.1 dB) on 4.31 % of samples, >0.5 dB on 0.76 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         2.1 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.1 LUFS
    LRA high:  -13.0 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.9 | -28.2 | -35.4 | -27.6 | 13.7 | 15.0 | 12.2 |
| talk (2) | 5.00-10.00 | -15.1 | -27.8 | -37.2 | -27.4 | 12.2 | 12.9 | 8.6 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): setup -14.0, doubt -14.5, reveal -13.0, why water fails -14.0, cracks -14.5, banana control -13.0, payoff -11.0. Applied section gains (dB): setup -13.9, doubt -15.1, reveal -14.4, why water fails -14.3, cracks -15.6, banana control -14.0, payoff -11.0.

Rides (music only, dB): 44.80-45.50 s -5.0, 56.30-56.90 s -5.0

- **setup** (mystery) 0.00-15.00 s, key D dorian, 84 bpm, 4/4, chords i IV i bVII, intensity 0.50, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **doubt** (tense) 15.00-23.30 s, key C minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.45, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, drone:
- **reveal** (wonder) 23.30-33.90 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **why water fails** (explainer) 33.90-41.00 s, key C major, 104 bpm, 4/4, chords I V vi IV, intensity 0.55, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **cracks** (tense) 41.00-46.60 s, key C minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.50, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **banana control** (warm) 46.60-52.20 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.55, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **payoff** (triumph) 52.20-57.47 s, key C major, 116 bpm, 4/4, chords I IV V I, intensity 0.50, level -9.0 LU; layers: pad:strings, bass:tuba, perc:triumph, brass:hits, melody:horn

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.100 | 3.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 4, "gap": 0.42, "mat": "gravel"} | -19 | -25.0 | -39.1 | +0.00 |
| 2 | 0.830 | 24.9 | clang | struck metal plate: f = pitch, size {"f": 520} | -10 | -16.0 | -30.1 | +0.00 |
| 3 | 2.670 | 80.1 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -15 | -21.0 | -35.1 | +0.00 |
| 4 | 3.600 | 108.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "earth"} | -14 | -20.0 | -34.1 | +0.00 |
| 5 | 4.670 | 140.1 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "earth"} | -14 | -20.0 | -34.1 | +0.00 |
| 6 | 5.730 | 171.9 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "earth"} | -14 | -20.0 | -34.1 | +0.00 |
| 7 | 6.000 | 180.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -13 | -19.0 | -33.1 | +0.00 |
| 8 | 6.330 | 189.9 | fire (bed, integrated) | BED: fire roar and crackles | -27 | -27.0 | -41.1 | +0.00 |
| 9 | 7.400 | 222.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -20 | -26.0 | -40.1 | +0.00 |
| 10 | 8.730 | 261.9 | scrape | rough scrape (helmet lifted, metal on stone) | -17 | -23.0 | -37.1 | +0.00 |
| 11 | 8.770 | 263.1 | ting | bright glint / ting for a detail catching the light | -21 | -27.0 | -41.1 | +0.00 |
| 12 | 9.270 | 278.1 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 4, "gap": 0.42, "mat": "gravel"} | -20 | -26.0 | -40.1 | +0.00 |
| 13 | 10.670 | 320.1 | swish | short high swing (sword, arrow, tail) | -14 | -20.0 | -34.1 | +0.00 |
| 14 | 10.720 | 321.6 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 15 | 12.770 | 383.1 | swish | short high swing (sword, arrow, tail) | -14 | -20.0 | -34.1 | +0.00 |
| 16 | 12.900 | 387.0 | splat | wet splat | -12 | -18.0 | -32.1 | +0.00 |
| 17 | 12.900 | 387.0 | steam_hiss | steam release | -10 | -16.0 | -30.1 | +0.00 |
| 18 | 15.130 | 453.9 | sting_hit | bright orchestral stab (surprise) | -19 | -25.0 | -39.1 | +0.00 |
| 19 | 16.130 | 483.9 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -15 | -21.0 | -35.1 | +0.00 |
| 20 | 18.670 | 560.1 | splash | water splash (size) | -14 | -20.0 | -34.1 | +0.00 |
| 21 | 18.830 | 564.9 | steam_hiss | steam release | -11 | -17.0 | -31.1 | +0.00 |
| 22 | 20.530 | 615.9 | squeak | squeak | -24 | -30.0 | -44.1 | +0.00 |
| 23 | 23.070 | 692.1 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -13 | -19.0 | -33.1 | +0.00 |
| 24 | 26.530 | 795.9 | scrape | rough scrape (helmet lifted, metal on stone) | -17 | -23.0 | -37.1 | +0.00 |
| 25 | 27.330 | 819.9 | swish | short high swing (sword, arrow, tail) | -14 | -20.0 | -34.1 | +0.00 |
| 26 | 27.380 | 821.4 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 27 | 28.400 | 852.0 | swish | short high swing (sword, arrow, tail) | -11 | -17.0 | -31.1 | +0.00 |
| 28 | 29.330 | 879.9 | snap | wood snap / beam breaking, with splinter ticks | -7 | -13.0 | -27.1 | +0.00 |
| 29 | 29.330 | 879.9 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -10 | -16.0 | -30.1 | +0.00 |
| 30 | 31.330 | 939.9 | ting | bright glint / ting for a detail catching the light | -19 | -25.0 | -39.1 | +0.00 |
| 31 | 33.400 | 1002.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -15 | -21.0 | -35.1 | +0.00 |
| 32 | 34.770 | 1043.1 | splash | water splash (size) | -12 | -18.0 | -32.1 | +0.00 |
| 33 | 34.870 | 1046.1 | steam_hiss | steam release | -9 | -15.0 | -29.1 | +0.00 |
| 34 | 36.670 | 1100.1 | bubbles | stream of bubbles | -22 | -28.0 | -42.1 | +0.00 |
| 35 | 41.300 | 1239.0 | creak | stick-slip creak: f0 pitch, rough | -16 | -22.0 | -36.1 | +0.00 |
| 36 | 42.330 | 1269.9 | ting | bright glint / ting for a detail catching the light | -23 | -29.0 | -43.1 | +0.00 |
| 37 | 43.330 | 1299.9 | ting | bright glint / ting for a detail catching the light | -21 | -27.0 | -41.1 | +0.00 |
| 38 | 45.000 | 1350.0 | clang | struck metal plate: f = pitch, size {"f": 900} | -11 | -17.0 | -31.1 | +0.00 |
| 39 | 45.000 | 1350.0 | snap | wood snap / beam breaking, with splinter ticks | -6 | -12.0 | -26.1 | +0.00 |
| 40 | 45.030 | 1350.9 | sting_dread | dark orchestral sting: sub hit + brass cluster | -16 | -22.0 | -36.1 | +0.00 |
| 41 | 46.130 | 1383.9 | steam_hiss | steam release | -21 | -27.0 | -41.1 | +0.00 |
| 42 | 47.530 | 1425.9 | drip | single water drip | -22 | -28.0 | -42.1 | +0.00 |
| 43 | 48.400 | 1452.0 | drip | single water drip | -22 | -28.0 | -42.1 | +0.00 |
| 44 | 49.330 | 1479.9 | cloth | cloth rustle | -30 | -36.0 | -50.1 | +0.00 |
| 45 | 49.330 | 1479.9 | drip | single water drip | -22 | -28.0 | -42.1 | +0.00 |
| 46 | 50.270 | 1508.1 | drip | single water drip | -22 | -28.0 | -42.1 | +0.00 |
| 47 | 51.830 | 1554.9 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -13 | -19.0 | -33.1 | +0.00 |
| 48 | 54.270 | 1628.1 | clang | struck metal plate: f = pitch, size {"f": 480} | -9 | -15.0 | -29.1 | +0.00 |
| 49 | 55.370 | 1661.1 | clang | struck metal plate: f = pitch, size {"f": 480} | -9 | -15.0 | -29.1 | +0.00 |
| 50 | 56.470 | 1694.1 | clang | struck metal plate: f = pitch, size {"f": 480} | -7 | -13.0 | -27.1 | +0.00 |
| 51 | 56.520 | 1695.6 | ting | bright glint / ting for a detail catching the light | -17 | -23.0 | -37.1 | +0.00 |
