# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,560,000 samples = 53.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.9 LU, max momentary -9.8 LUFS, max short-term -12.8 LUFS
- Stems: voice -14.1 LUFS, music -28.0 LUFS, sfx -35.9 LUFS (voice gain +7.92 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.64 dB, active (>0.1 dB) on 4.59 % of samples, >0.5 dB on 1.24 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -34.0 LUFS
    LRA low:   -15.1 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.8 | -28.5 | -35.8 | -27.8 | 14.0 | 14.4 | 11.7 |
| talk (2) | 5.00-10.00 | -14.9 | -27.8 | -33.6 | -26.8 | 11.9 | 12.9 | 10.4 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): tiga pagi -14.0, marah -14.5, mengerti -13.0, tekanan turgor -14.0, siang -13.0. Applied section gains (dB): tiga pagi -14.0, marah -15.6, mengerti -13.9, tekanan turgor -15.3, siang -14.2.

Rides (music only, dB): 49.10-49.70 s -4.0

- **tiga pagi** (mystery) 0.00-13.70 s, key A dorian, 72 bpm, 4/4, chords i IV i bVII, intensity 0.45, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **marah** (tense) 13.70-23.30 s, key A minor, 84 bpm, 4/4, chords i i bVI V, intensity 0.40, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, drone:
- **mengerti** (wonder) 23.30-29.20 s, key C lydian, 80 bpm, 4/4, chords I II vi IV, intensity 0.50, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **tekanan turgor** (explainer) 29.20-45.80 s, key C major, 92 bpm, 4/4, chords I V vi IV, intensity 0.50, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **siang** (warm) 45.80-53.30 s, key C major, 72 bpm, 4/4, chords I vi IV V, intensity 0.35, level -11.0 LU; layers: pad:strings, bass:pluck, melody:musicbox, arp:harp

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | crickets (bed, integrated) | BED: crickets (stereo) | -28 | -28.0 | -42.1 | +0.00 |
| 2 | 0.000 | 0.0 | room (bed, integrated) | BED: quiet room tone | -30 | -30.0 | -44.1 | +0.00 |
| 3 | 0.300 | 9.0 | clock_tick | n clock ticks alternating tick / tock {"n": 6} | -15 | -21.0 | -35.1 | +0.00 |
| 4 | 0.800 | 24.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 8, "mat": "wood", "gap": 0.8, "weight": 0.3} | -19 | -25.0 | -39.1 | +0.00 |
| 5 | 4.950 | 148.5 | door_creak | slow door hinge creak (rising then falling) | -9 | -15.0 | -29.1 | +0.00 |
| 6 | 6.450 | 193.5 | whoosh | air sweep: dir up / down / none | -13 | -19.0 | -33.1 | +0.00 |
| 7 | 8.250 | 247.5 | camera_click | camera shutter | -10 | -16.0 | -30.1 | +0.00 |
| 8 | 8.700 | 261.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 3, "mat": "wood", "gap": 0.6} | -17 | -23.0 | -37.1 | +0.00 |
| 9 | 9.600 | 288.0 | riser | tension build, pitch and noise rise to the end | -19 | -25.0 | -39.1 | +0.00 |
| 10 | 10.100 | 303.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 6, "mat": "gravel", "gap": 0.62} | -16 | -22.0 | -36.1 | +0.00 |
| 11 | 13.500 | 405.0 | whoosh | air sweep: dir up / down / none | -13 | -19.0 | -33.1 | +0.00 |
| 12 | 14.300 | 429.0 | stomp | heavy stamp on the ground (spear butt, boot) | -15 | -21.0 | -35.1 | +0.00 |
| 13 | 17.400 | 522.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 3, "mat": "wood", "gap": 0.7, "weight": 0.5} | -17 | -23.0 | -37.1 | +0.00 |
| 14 | 19.350 | 580.5 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -13 | -19.0 | -33.1 | +0.00 |
| 15 | 22.900 | 687.0 | time_warp | time jump: reverse swell + chime + low thud | -13 | -19.0 | -33.1 | +0.00 |
| 16 | 24.700 | 741.0 | chime | soft ascending chime (glockenspiel) | -11 | -17.0 | -31.1 | +0.00 |
| 17 | 29.000 | 870.0 | whoosh | air sweep: dir up / down / none | -15 | -21.0 | -35.1 | +0.00 |
| 18 | 29.200 | 876.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"whistle": 0.1} | -29 | -29.0 | -43.1 | +0.00 |
| 19 | 29.600 | 888.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 14, "mat": "grass", "gap": 0.62} | -18 | -24.0 | -38.1 | +0.00 |
| 20 | 30.500 | 915.0 | leaves | BED: leaves and rustle | -21 | -27.0 | -41.1 | +0.00 |
| 21 | 33.900 | 1017.0 | riser | tension build, pitch and noise rise to the end | -17 | -23.0 | -37.1 | +0.00 |
| 22 | 39.600 | 1188.0 | scrape | rough scrape (helmet lifted, metal on stone) | -11 | -17.0 | -31.1 | +0.00 |
| 23 | 41.000 | 1230.0 | scrape | rough scrape (helmet lifted, metal on stone) | -11 | -17.0 | -31.1 | +0.00 |
| 24 | 42.500 | 1275.0 | scrape | rough scrape (helmet lifted, metal on stone) | -11 | -17.0 | -31.1 | +0.00 |
| 25 | 44.200 | 1326.0 | drip | single water drip | -15 | -21.0 | -35.1 | +0.00 |
| 26 | 44.500 | 1335.0 | drip | single water drip | -15 | -21.0 | -35.1 | +0.00 |
| 27 | 44.800 | 1344.0 | drip | single water drip | -14 | -20.0 | -34.1 | +0.00 |
| 28 | 45.100 | 1353.0 | drip | single water drip | -14 | -20.0 | -34.1 | +0.00 |
| 29 | 45.400 | 1362.0 | water_pour | water poured | -19 | -25.0 | -39.1 | +0.00 |
| 30 | 45.450 | 1363.5 | time_warp | time jump: reverse swell + chime + low thud | -14 | -20.0 | -34.1 | +0.00 |
| 31 | 45.800 | 1374.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -26 | -26.0 | -40.1 | +0.00 |
| 32 | 49.300 | 1479.0 | downer | falling pitch and noise (collapse, loss) | -12 | -18.0 | -32.1 | +0.00 |
| 33 | 50.000 | 1500.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 34 | 52.200 | 1566.0 | drip | single water drip | -21 | -27.0 | -41.1 | +0.00 |
