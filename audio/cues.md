# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,795,200 samples = 58.233 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.0 LU, max momentary -9.5 LUFS, max short-term -12.6 LUFS
- Stems: voice -14.1 LUFS, music -27.8 LUFS, sfx -36.7 LUFS (voice gain +7.81 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.71 dB, active (>0.1 dB) on 3.18 % of samples, >0.5 dB on 0.78 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         2.0 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.9 LUFS
    LRA high:  -13.0 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -15.2 | -28.6 | -35.7 | -27.8 | 12.6 | 12.3 | 10.2 |
| talk (2) | 5.00-10.00 | -13.5 | -28.7 | -39.6 | -28.3 | 14.8 | 15.8 | 12.6 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): lari -14.5, pompa -14.0, es -14.0, fajar -13.0, ladang -14.0, rahasia -14.0, selimut -13.0. Applied section gains (dB): lari -16.0, pompa -14.4, es -14.0, fajar -13.6, ladang -14.6, rahasia -15.2, selimut -14.8.

Rides (music only, dB): 36.60-37.40 s -4.0

- **lari** (tense) 0.00-8.40 s, key A minor, 112 bpm, 4/4, chords i i bVI V, intensity 0.65, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **pompa** (mystery) 8.40-16.00 s, key D dorian, 76 bpm, 4/4, chords i IV i bVII, intensity 0.55, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **es** (sad) 16.00-25.60 s, key E minor, 64 bpm, 4/4, chords i VI III VII, intensity 0.55, level -12.0 LU; layers: pad:strings, bass:sub, arp:keys, melody:flute
- **fajar** (warm) 25.60-31.70 s, key G major, 84 bpm, 4/4, chords I vi IV V, intensity 0.70, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **ladang** (sad) 31.70-36.50 s, key B minor, 60 bpm, 4/4, chords i VI III VII, intensity 0.40, level -12.0 LU; layers: pad:strings, bass:sub, arp:keys, melody:flute
- **rahasia** (explainer) 36.50-50.00 s, key C major, 100 bpm, 4/4, chords I V vi IV, intensity 0.55, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **selimut** (wonder) 50.00-58.23 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.65, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- 57.33 s (frame 1720): final chord (resolve) rings out

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | crickets (bed, integrated) | BED: crickets (stereo) | -36 | -36.0 | -50.1 | +0.00 |
| 2 | 0.000 | 0.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"gust": 0.6, "whistle": 0.3} | -29 | -29.0 | -43.1 | +0.00 |
| 3 | 0.200 | 6.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 14, "gap": 0.27, "mat": "gravel", "weight": 1.1} | -14 | -20.0 | -34.1 | +0.00 |
| 4 | 1.950 | 58.5 | cloth | cloth rustle | -22 | -28.0 | -42.1 | +0.00 |
| 5 | 4.600 | 138.0 | cloth | cloth rustle {"rough": 1.4} | -22 | -28.0 | -42.1 | +0.00 |
| 6 | 6.900 | 207.0 | heartbeat | n heartbeats (lub-dub) {"n": 3, "bpm": 70} | -24 | -30.0 | -44.1 | +0.00 |
| 7 | 8.180 | 245.4 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -16 | -22.0 | -36.1 | +0.00 |
| 8 | 8.500 | 255.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 6, "gap": 0.5, "mat": "gravel", "weight": 0.9} | -18 | -24.0 | -38.1 | +0.00 |
| 9 | 9.100 | 273.0 | cloth | cloth rustle | -24 | -30.0 | -44.1 | +0.00 |
| 10 | 11.550 | 346.5 | creak | stick-slip creak: f0 pitch, rough {"f0": 90, "rough": 0.7} | -13 | -19.0 | -33.1 | +0.00 |
| 11 | 12.620 | 378.6 | clang | struck metal plate: f = pitch, size {"f": 300, "size": 1.2} | -13 | -19.0 | -33.1 | +0.00 |
| 12 | 12.700 | 381.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "metal", "size": 1.4} | -15 | -21.0 | -35.1 | +0.00 |
| 13 | 12.750 | 382.5 | engine_hum (bed, integrated) | BED: engine hum; rpm = speed {"rpm": 0.5} | -29 | -29.0 | -43.1 | +0.00 |
| 14 | 12.950 | 388.5 | splash | water splash (size) {"size": 0.7} | -17 | -23.0 | -37.1 | +0.00 |
| 15 | 12.950 | 388.5 | stream (bed, integrated) | BED: running water (stereo) {"rush": 0.9} | -27 | -27.0 | -41.1 | +0.00 |
| 16 | 13.400 | 402.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 9, "gap": 0.22, "mat": "gravel", "weight": 1.2} | -14 | -20.0 | -34.1 | +0.00 |
| 17 | 14.950 | 448.5 | time_warp | time jump: reverse swell + chime + low thud | -12 | -18.0 | -32.1 | +0.00 |
| 18 | 15.850 | 475.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -17 | -23.0 | -37.1 | +0.00 |
| 19 | 16.300 | 489.0 | sparkle | random high twinkles | -17 | -23.0 | -37.1 | +0.00 |
| 20 | 17.000 | 510.0 | sparkle | random high twinkles | -17 | -23.0 | -37.1 | +0.00 |
| 21 | 17.200 | 516.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 4, "gap": 0.5, "mat": "snow", "weight": 0.8} | -18 | -24.0 | -38.1 | +0.00 |
| 22 | 17.550 | 526.5 | ting | bright glint / ting for a detail catching the light {"f": 2400} | -16 | -22.0 | -36.1 | +0.00 |
| 23 | 17.950 | 538.5 | ting | bright glint / ting for a detail catching the light {"f": 1800} | -15 | -21.0 | -35.1 | +0.00 |
| 24 | 19.700 | 591.0 | heartbeat | n heartbeats (lub-dub) {"n": 4, "bpm": 56} | -22 | -28.0 | -42.1 | +0.00 |
| 25 | 21.600 | 648.0 | downer | falling pitch and noise (collapse, loss) | -20 | -26.0 | -40.1 | +0.00 |
| 26 | 24.450 | 733.5 | sting_dread | dark orchestral sting: sub hit + brass cluster | -17 | -23.0 | -37.1 | +0.00 |
| 27 | 24.500 | 735.0 | riser | tension build, pitch and noise rise to the end {"d": 1.9, "f0": 300, "f1": 2200} | -20 | -26.0 | -40.1 | +0.00 |
| 28 | 26.000 | 780.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 {"density": 0.6} | -26 | -26.0 | -40.1 | +0.00 |
| 29 | 26.500 | 795.0 | drip | single water drip | -18 | -24.0 | -38.1 | +0.00 |
| 30 | 27.100 | 813.0 | drip | single water drip {"f": 1300} | -19 | -25.0 | -39.1 | +0.00 |
| 31 | 27.750 | 832.5 | drip | single water drip {"f": 900} | -18 | -24.0 | -38.1 | +0.00 |
| 32 | 28.400 | 852.0 | drip | single water drip {"f": 1500} | -20 | -26.0 | -40.1 | +0.00 |
| 33 | 28.550 | 856.5 | chime | soft ascending chime (glockenspiel) | -14 | -20.0 | -34.1 | +0.00 |
| 34 | 29.200 | 876.0 | drip | single water drip | -19 | -25.0 | -39.1 | +0.00 |
| 35 | 31.550 | 946.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -16 | -22.0 | -36.1 | +0.00 |
| 36 | 31.800 | 954.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"gust": 0.7, "whistle": 0.5} | -27 | -27.0 | -41.1 | +0.00 |
| 37 | 34.000 | 1020.0 | sting_dread | dark orchestral sting: sub hit + brass cluster | -16 | -22.0 | -36.1 | +0.00 |
| 38 | 36.350 | 1090.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -17 | -23.0 | -37.1 | +0.00 |
| 39 | 36.630 | 1098.9 | chime | soft ascending chime (glockenspiel) {"notes": [72, 76, 79]} | -16 | -22.0 | -36.1 | +0.00 |
| 40 | 37.500 | 1125.0 | rain (bed, integrated) | BED: rain on ground (stereo); heavy 0..1 {"heavy": 0.3} | -30 | -30.0 | -44.1 | +0.00 |
| 41 | 38.600 | 1158.0 | sparkle | random high twinkles | -16 | -22.0 | -36.1 | +0.00 |
| 42 | 39.400 | 1182.0 | sparkle | random high twinkles | -16 | -22.0 | -36.1 | +0.00 |
| 43 | 40.200 | 1206.0 | powerup | rising arpeggio sparkle | -14 | -20.0 | -34.1 | +0.00 |
| 44 | 40.300 | 1209.0 | fire (bed, integrated) | BED: fire roar and crackles {"roar": 0.2} | -36 | -36.0 | -50.1 | +0.00 |
| 45 | 44.300 | 1329.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"gust": 0.4, "whistle": 0.6} | -27 | -27.0 | -41.1 | +0.00 |
| 46 | 47.900 | 1437.0 | ting | bright glint / ting for a detail catching the light {"f": 1568} | -14 | -20.0 | -34.1 | +0.00 |
| 47 | 49.400 | 1482.0 | chime | soft ascending chime (glockenspiel) | -15 | -21.0 | -35.1 | +0.00 |
| 48 | 50.550 | 1516.5 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -18 | -24.0 | -38.1 | +0.00 |
| 49 | 52.600 | 1578.0 | sparkle | random high twinkles | -17 | -23.0 | -37.1 | +0.00 |
| 50 | 55.400 | 1662.0 | ting | bright glint / ting for a detail catching the light {"f": 2093} | -15 | -21.0 | -35.1 | +0.00 |
