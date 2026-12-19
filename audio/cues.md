# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,811,200 samples = 58.567 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.8 LU, max momentary -9.8 LUFS, max short-term -12.8 LUFS
- Stems: voice -14.1 LUFS, music -28.3 LUFS, sfx -41.1 LUFS (voice gain +7.85 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 2.00 dB, active (>0.1 dB) on 4.58 % of samples, >0.5 dB on 1.20 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.0 LUFS
    LRA high:  -13.2 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| gerbong (1) | 0.00-5.13 | -14.4 | -28.4 | -39.1 | -28.0 | 13.6 | 13.7 | 11.6 |
| rapat (2) | 5.13-8.40 | -13.6 | -29.1 | -42.2 | -28.9 | 15.3 | 15.4 | 12.1 |
| peron (3) | 8.40-21.67 | -14.1 | -28.1 | -41.7 | -27.9 | 13.8 | 14.0 | 10.3 |
| aula (4) | 21.67-25.30 | -13.6 | -27.6 | -40.5 | -27.4 | 13.8 | 14.0 | 10.8 |
| bogie (5) | 25.30-48.13 | -14.1 | -28.7 | -41.1 | -28.5 | 14.4 | 14.8 | 12.1 |
| depo (6) | 48.13-51.77 | -14.2 | -29.5 | -42.1 | -29.2 | 15.0 | 14.6 | 10.5 |
| gerbong2 (7) | 51.77-58.57 | -13.9 | -26.9 | -42.4 | -26.8 | 12.9 | 12.8 | 9.3 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): delay -14.5, watching -14.0, the strike -14.5, how steel sings -14.0, the crack -15.5, emptied -15.0, payoff -13.0. Applied section gains (dB): delay -15.2, watching -13.9, the strike -15.9, how steel sings -15.3, the crack -14.3, emptied -14.8, payoff -13.9.

Rides (music only, dB): 35.00-36.20 s -6.0, 43.80-44.60 s -5.0

- **delay** (tense) 0.00-8.40 s, key D minor, 96 bpm, 4/4, chords i i bVI V, intensity 0.35, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, drone:
- **watching** (mystery) 8.40-25.30 s, key D dorian, 84 bpm, 4/4, chords i IV i bVII, intensity 0.40, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **the strike** (tense) 25.30-35.00 s, key E minor, 88 bpm, 4/4, chords i i bVI V, intensity 0.50, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **how steel sings** (explainer) 35.00-43.80 s, key A dorian, 92 bpm, 4/4, chords I V vi IV, intensity 0.45, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **the crack** (dread) 43.80-48.10 s, key C phrygian, 60 bpm, 4/4, chords i i bII i, intensity 0.70, level -13.5 LU; layers: drone:, pad:tremolo, perc:heartbeat
- **emptied** (calm) 48.10-51.80 s, key C major, 72 bpm, 4/4, chords I II I V, intensity 0.35, level -13.0 LU; layers: pad:choir, bass:sub, arp:harp, melody:vibes
- **payoff** (wonder) 51.80-58.57 s, key C major, 66 bpm, 4/4, chords I II vi IV, intensity 0.45, level -11.0 LU; layers: pad:strings, bass:sub, melody:glock, arp:harp

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.6} | -34 | -34.0 | -48.1 | +0.00 |
| 2 | 0.000 | 0.0 | engine_hum (bed, integrated) | BED: engine hum; rpm = speed {"rpm": 0.2} | -36 | -36.0 | -50.1 | +0.00 |
| 3 | 0.000 | 0.0 | room (bed, integrated) | BED: quiet room tone | -32 | -32.0 | -46.1 | +0.00 |
| 4 | 0.600 | 18.0 | knock | n knocks on wood, gap seconds apart {"n": 5, "gap": 0.42} | -14 | -20.0 | -34.1 | +0.00 |
| 5 | 2.200 | 66.0 | clink | small bright metal/glass tap | -24 | -30.0 | -44.1 | +0.20 |
| 6 | 4.560 | 136.8 | clock_tick | n clock ticks alternating tick / tock {"n": 4} | -26 | -32.0 | -46.1 | +0.00 |
| 7 | 4.830 | 144.9 | whoosh | air sweep: dir up / down / none | -20 | -26.0 | -40.1 | +0.00 |
| 8 | 5.100 | 153.0 | room (bed, integrated) | BED: quiet room tone | -32 | -32.0 | -46.1 | +0.00 |
| 9 | 5.300 | 159.0 | clock_tick | n clock ticks alternating tick / tock {"n": 5} | -24 | -30.0 | -44.1 | +0.00 |
| 10 | 6.600 | 198.0 | chime | soft ascending chime (glockenspiel) | -30 | -36.0 | -50.1 | +0.00 |
| 11 | 8.100 | 243.0 | swish | short high swing (sword, arrow, tail) | -20 | -26.0 | -40.1 | +0.00 |
| 12 | 8.300 | 249.0 | crickets (bed, integrated) | BED: crickets (stereo) | -34 | -34.0 | -48.1 | +0.00 |
| 13 | 8.300 | 249.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"whistle": 0.1} | -36 | -36.0 | -50.1 | +0.00 |
| 14 | 8.500 | 255.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 12, "mat": "gravel", "gap": 0.55, "weight": 0.7} | -26 | -32.0 | -46.1 | -0.30 |
| 15 | 15.900 | 477.0 | clang | struck metal plate: f = pitch, size {"f": 1300} | -20 | -26.0 | -40.1 | +0.00 |
| 16 | 16.620 | 498.6 | clang | struck metal plate: f = pitch, size {"f": 1330} | -20 | -26.0 | -40.1 | +0.00 |
| 17 | 17.340 | 520.2 | clang | struck metal plate: f = pitch, size {"f": 1360} | -20 | -26.0 | -40.1 | +0.00 |
| 18 | 18.000 | 540.0 | cloth | cloth rustle | -30 | -36.0 | -50.1 | +0.00 |
| 19 | 18.060 | 541.8 | clang | struck metal plate: f = pitch, size {"f": 1300} | -20 | -26.0 | -40.1 | +0.00 |
| 20 | 18.780 | 563.4 | clang | struck metal plate: f = pitch, size {"f": 1330} | -20 | -26.0 | -40.1 | +0.00 |
| 21 | 19.500 | 585.0 | clang | struck metal plate: f = pitch, size {"f": 1360} | -20 | -26.0 | -40.1 | +0.00 |
| 22 | 20.220 | 606.6 | clang | struck metal plate: f = pitch, size {"f": 1300} | -20 | -26.0 | -40.1 | +0.00 |
| 23 | 20.940 | 628.2 | clang | struck metal plate: f = pitch, size {"f": 1330} | -20 | -26.0 | -40.1 | +0.00 |
| 24 | 21.370 | 641.1 | whoosh | air sweep: dir up / down / none | -20 | -26.0 | -40.1 | +0.00 |
| 25 | 21.600 | 648.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 1.2} | -30 | -30.0 | -44.1 | +0.00 |
| 26 | 21.660 | 649.8 | clang | struck metal plate: f = pitch, size {"f": 1360} | -20 | -26.0 | -40.1 | +0.00 |
| 27 | 24.000 | 720.0 | cloth | cloth rustle | -32 | -38.0 | -52.1 | +0.00 |
| 28 | 25.000 | 750.0 | swish | short high swing (sword, arrow, tail) | -20 | -26.0 | -40.1 | +0.00 |
| 29 | 28.200 | 846.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 3, "mat": "gravel", "gap": 0.5} | -26 | -32.0 | -46.1 | +0.00 |
| 30 | 29.830 | 894.9 | clang | struck metal plate: f = pitch, size {"f": 1500} | -13 | -19.0 | -33.1 | +0.00 |
| 31 | 29.830 | 894.9 | ting | bright glint / ting for a detail catching the light | -24 | -30.0 | -44.1 | +0.00 |
| 32 | 35.170 | 1055.1 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "metal"} | -12 | -18.0 | -32.1 | +0.00 |
| 33 | 35.170 | 1055.1 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -15 | -21.0 | -35.1 | +0.00 |
| 34 | 37.000 | 1110.0 | clang | struck metal plate: f = pitch, size {"f": 1700} | -15 | -21.0 | -35.1 | +0.00 |
| 35 | 37.000 | 1110.0 | sparkle | random high twinkles | -26 | -32.0 | -46.1 | +0.00 |
| 36 | 39.000 | 1170.0 | ting | bright glint / ting for a detail catching the light | -24 | -30.0 | -44.1 | +0.00 |
| 37 | 43.850 | 1315.5 | riser | tension build, pitch and noise rise to the end {"d": 3.5} | -22 | -28.0 | -42.1 | +0.00 |
| 38 | 43.900 | 1317.0 | sting_dread | dark orchestral sting: sub hit + brass cluster | -14 | -20.0 | -34.1 | +0.00 |
| 39 | 44.000 | 1320.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 160} | -24 | -30.0 | -44.1 | +0.00 |
| 40 | 44.600 | 1338.0 | snap | wood snap / beam breaking, with splinter ticks | -26 | -32.0 | -46.1 | +0.00 |
| 41 | 47.800 | 1434.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -18 | -24.0 | -38.1 | +0.00 |
| 42 | 48.000 | 1440.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.5} | -34 | -34.0 | -48.1 | +0.00 |
| 43 | 48.000 | 1440.0 | engine_hum (bed, integrated) | BED: engine hum; rpm = speed {"rpm": 0.3} | -34 | -34.0 | -48.1 | +0.00 |
| 44 | 49.200 | 1476.0 | steam_hiss | steam release | -26 | -32.0 | -46.1 | +0.00 |
| 45 | 50.200 | 1506.0 | clang | struck metal plate: f = pitch, size {"f": 500} | -22 | -28.0 | -42.1 | +0.00 |
| 46 | 50.400 | 1512.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 6, "mat": "stone", "gap": 0.45} | -26 | -32.0 | -46.1 | +0.00 |
| 47 | 51.000 | 1530.0 | train_whistle | steam whistle (two tones) | -26 | -32.0 | -46.1 | +0.00 |
| 48 | 51.470 | 1544.1 | whoosh | air sweep: dir up / down / none | -20 | -26.0 | -40.1 | +0.00 |
| 49 | 51.700 | 1551.0 | room (bed, integrated) | BED: quiet room tone | -32 | -32.0 | -46.1 | +0.00 |
| 50 | 53.000 | 1590.0 | heartbeat | n heartbeats (lub-dub) {"n": 6} | -22 | -28.0 | -42.1 | +0.00 |
| 51 | 56.400 | 1692.0 | chime | soft ascending chime (glockenspiel) | -24 | -30.0 | -44.1 | +0.00 |
