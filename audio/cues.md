# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,881,600 samples = 60.033 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.2 LU, max momentary -9.6 LUFS, max short-term -12.6 LUFS
- Stems: voice -14.2 LUFS, music -28.0 LUFS, sfx -37.3 LUFS (voice gain +7.57 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.23 dB, active (>0.1 dB) on 5.15 % of samples, >0.5 dB on 0.72 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         2.2 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.2 LUFS
    LRA high:  -13.0 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.9 | -28.8 | -41.0 | -28.5 | 14.6 | 14.2 | 11.0 |
| talk (2) | 5.00-10.00 | -15.1 | -29.5 | -38.3 | -29.0 | 13.9 | 14.4 | 12.4 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): asap -14.5, busa naik -14.5, salah paham -14.0, hening -32.0, kempis -13.0, sains -14.0, selamat -13.0. Applied section gains (dB): asap -15.7, busa naik -16.2, salah paham -13.1, hening -24.2, kempis -13.5, sains -15.0, selamat -13.6.

Rides (music only, dB): 31.50-32.20 s -5.0

- **asap** (tense) 0.00-8.00 s, key D minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.55, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **busa naik** (tense) 8.00-21.00 s, key C minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.85, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **salah paham** (mystery) 21.00-27.40 s, key C dorian, 96 bpm, 4/4, chords i IV i bVII, intensity 0.55, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **hening** (silence) 27.40-31.40 s, key C minor, 60 bpm, 4/4, chords i, intensity 0.60, level -30.0 LU; layers: 
- **kempis** (wonder) 31.40-36.60 s, key C lydian, 88 bpm, 4/4, chords I II vi IV, intensity 0.80, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **sains** (explainer) 36.60-52.80 s, key C major, 100 bpm, 4/4, chords I V vi IV, intensity 0.60, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **selamat** (warm) 52.80-60.00 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.75, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- 59.13 s (frame 1774): final chord (resolve) rings out

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.2 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | fire (bed, integrated) | BED: fire roar and crackles | -31 | -31.0 | -45.2 | +0.00 |
| 2 | 1.600 | 48.0 | pop | pop | -20 | -26.0 | -40.2 | +0.00 |
| 3 | 2.420 | 72.6 | cloth | cloth rustle | -16 | -22.0 | -36.2 | +0.00 |
| 4 | 2.900 | 87.0 | pop | pop | -20 | -26.0 | -40.2 | +0.00 |
| 5 | 3.900 | 117.0 | pop | pop | -20 | -26.0 | -40.2 | +0.00 |
| 6 | 4.700 | 141.0 | pop | pop | -20 | -26.0 | -40.2 | +0.00 |
| 7 | 5.600 | 168.0 | pop | pop | -20 | -26.0 | -40.2 | +0.00 |
| 8 | 6.900 | 207.0 | bubbles | stream of bubbles | -14 | -20.0 | -34.2 | +0.00 |
| 9 | 9.550 | 286.5 | riser | tension build, pitch and noise rise to the end {"d": 3.0} | -16 | -22.0 | -36.2 | +0.00 |
| 10 | 11.050 | 331.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.2 | +0.00 |
| 11 | 11.200 | 336.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -27 | -27.0 | -41.2 | +0.00 |
| 12 | 13.550 | 406.5 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -16 | -22.0 | -36.2 | +0.00 |
| 13 | 13.750 | 412.5 | chime | soft ascending chime (glockenspiel) | -22 | -28.0 | -42.2 | +0.00 |
| 14 | 14.300 | 429.0 | crickets (bed, integrated) | BED: crickets (stereo) | -33 | -33.0 | -47.2 | +0.00 |
| 15 | 14.500 | 435.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 6, "mat": "wood", "gap": 0.28} | -20 | -26.0 | -40.2 | +0.00 |
| 16 | 16.400 | 492.0 | cloth | cloth rustle | -18 | -24.0 | -38.2 | +0.00 |
| 17 | 19.550 | 586.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.2 | +0.00 |
| 18 | 19.600 | 588.0 | fire (bed, integrated) | BED: fire roar and crackles | -31 | -31.0 | -45.2 | +0.00 |
| 19 | 20.350 | 610.5 | swish | short high swing (sword, arrow, tail) | -15 | -21.0 | -35.2 | +0.00 |
| 20 | 20.550 | 616.5 | sparkle | random high twinkles | -22 | -28.0 | -42.2 | +0.00 |
| 21 | 21.030 | 630.9 | whoosh | air sweep: dir up / down / none | -17 | -23.0 | -37.2 | +0.00 |
| 22 | 21.300 | 639.0 | crickets (bed, integrated) | BED: crickets (stereo) | -28 | -28.0 | -42.2 | +0.00 |
| 23 | 21.550 | 646.5 | sting_hit | bright orchestral stab (surprise) | -12 | -18.0 | -32.2 | +0.00 |
| 24 | 22.200 | 666.0 | heartbeat | n heartbeats (lub-dub) {"n": 6} | -24 | -30.0 | -44.2 | +0.00 |
| 25 | 27.380 | 821.4 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.2 | +0.00 |
| 26 | 27.500 | 825.0 | fire (bed, integrated) | BED: fire roar and crackles | -31 | -31.0 | -45.2 | +0.00 |
| 27 | 31.450 | 943.5 | sting_hit | bright orchestral stab (surprise) | -11 | -17.0 | -31.2 | +0.00 |
| 28 | 31.550 | 946.5 | downer | falling pitch and noise (collapse, loss) | -12 | -18.0 | -32.2 | +0.00 |
| 29 | 31.800 | 954.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 30 | 31.950 | 958.5 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 31 | 32.100 | 963.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 32 | 32.350 | 970.5 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 33 | 32.500 | 975.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 34 | 32.800 | 984.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 35 | 33.100 | 993.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 36 | 33.500 | 1005.0 | pop | pop | -17 | -23.0 | -37.2 | +0.00 |
| 37 | 34.700 | 1041.0 | chime | soft ascending chime (glockenspiel) | -18 | -24.0 | -38.2 | +0.00 |
| 38 | 35.400 | 1062.0 | sparkle | random high twinkles | -22 | -28.0 | -42.2 | +0.00 |
| 39 | 36.550 | 1096.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.2 | +0.00 |
| 40 | 37.600 | 1128.0 | sparkle | random high twinkles | -24 | -30.0 | -44.2 | +0.00 |
| 41 | 41.550 | 1246.5 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 42 | 41.900 | 1257.0 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 43 | 42.250 | 1267.5 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 44 | 42.600 | 1278.0 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 45 | 42.950 | 1288.5 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 46 | 43.300 | 1299.0 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 47 | 43.600 | 1308.0 | drip | single water drip | -16 | -22.0 | -36.2 | +0.00 |
| 48 | 46.150 | 1384.5 | splat | wet splat | -12 | -18.0 | -32.2 | +0.00 |
| 49 | 46.200 | 1386.0 | ting | bright glint / ting for a detail catching the light | -18 | -24.0 | -38.2 | +0.00 |
| 50 | 47.000 | 1410.0 | water_pour | water poured {"d": 2.4} | -24 | -30.0 | -44.2 | +0.00 |
| 51 | 50.300 | 1509.0 | pop | pop | -9 | -15.0 | -29.2 | +0.00 |
| 52 | 50.320 | 1509.6 | impact | cinematic boom: sub drop + body + tail | -15 | -21.0 | -35.2 | +0.00 |
| 53 | 50.610 | 1518.3 | pop | pop | -18 | -24.0 | -38.2 | -0.56 |
| 54 | 50.700 | 1521.0 | bubbles | stream of bubbles {"d": 1.8} | -18 | -24.0 | -38.2 | +0.00 |
| 55 | 50.720 | 1521.6 | pop | pop | -17 | -23.0 | -37.2 | -0.48 |
| 56 | 50.800 | 1524.0 | pop | pop | -16 | -22.0 | -36.2 | -0.14 |
| 57 | 50.940 | 1528.2 | pop | pop | -18 | -24.0 | -38.2 | +0.42 |
| 58 | 51.030 | 1530.9 | pop | pop | -17 | -23.0 | -37.2 | -0.39 |
| 59 | 51.120 | 1533.6 | pop | pop | -16 | -22.0 | -36.2 | -0.31 |
| 60 | 51.210 | 1536.3 | pop | pop | -18 | -24.0 | -38.2 | -0.55 |
| 61 | 51.310 | 1539.3 | pop | pop | -17 | -23.0 | -37.2 | +0.60 |
| 62 | 51.430 | 1542.9 | pop | pop | -16 | -22.0 | -36.2 | +0.43 |
| 63 | 51.530 | 1545.9 | pop | pop | -18 | -24.0 | -38.2 | -0.43 |
| 64 | 51.610 | 1548.3 | pop | pop | -17 | -23.0 | -37.2 | +0.18 |
| 65 | 51.730 | 1551.9 | pop | pop | -16 | -22.0 | -36.2 | +0.50 |
| 66 | 51.840 | 1555.2 | pop | pop | -18 | -24.0 | -38.2 | -0.58 |
| 67 | 51.920 | 1557.6 | pop | pop | -17 | -23.0 | -37.2 | +0.24 |
| 68 | 52.020 | 1560.6 | pop | pop | -16 | -22.0 | -36.2 | -0.45 |
| 69 | 52.120 | 1563.6 | pop | pop | -18 | -24.0 | -38.2 | -0.57 |
| 70 | 52.240 | 1567.2 | pop | pop | -17 | -23.0 | -37.2 | +0.51 |
| 71 | 52.320 | 1569.6 | pop | pop | -16 | -22.0 | -36.2 | -0.28 |
| 72 | 52.440 | 1573.2 | pop | pop | -18 | -24.0 | -38.2 | +0.10 |
| 73 | 52.540 | 1576.2 | pop | pop | -17 | -23.0 | -37.2 | +0.49 |
| 74 | 52.620 | 1578.6 | pop | pop | -16 | -22.0 | -36.2 | -0.12 |
| 75 | 52.710 | 1581.3 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.2 | +0.00 |
| 76 | 52.720 | 1581.6 | pop | pop | -18 | -24.0 | -38.2 | -0.10 |
| 77 | 52.800 | 1584.0 | fire (bed, integrated) | BED: fire roar and crackles | -34 | -34.0 | -48.2 | +0.00 |
| 78 | 53.600 | 1608.0 | water_pour | water poured | -20 | -26.0 | -40.2 | +0.00 |
| 79 | 55.200 | 1656.0 | chime | soft ascending chime (glockenspiel) | -19 | -25.0 | -39.2 | +0.00 |
| 80 | 55.870 | 1676.1 | whoosh | air sweep: dir up / down / none | -17 | -23.0 | -37.2 | +0.00 |
| 81 | 56.100 | 1683.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.6} | -30 | -30.0 | -44.2 | +0.00 |
| 82 | 58.000 | 1740.0 | coin | coin ring | -17 | -23.0 | -37.2 | +0.00 |
| 83 | 58.900 | 1767.0 | ting | bright glint / ting for a detail catching the light | -17 | -23.0 | -37.2 | +0.00 |
