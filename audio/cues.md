# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,812,800 samples = 58.600 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.9 LU, max momentary -9.9 LUFS, max short-term -12.7 LUFS
- Stems: voice -14.2 LUFS, music -27.7 LUFS, sfx -34.9 LUFS (voice gain +8.13 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 2.43 dB, active (>0.1 dB) on 6.93 % of samples, >0.5 dB on 1.45 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.1 LUFS
    LRA high:  -13.2 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.5 | -30.5 | -39.5 | -30.0 | 16.5 | 16.0 | 13.2 |
| talk (2) | 5.00-10.00 | -14.1 | -29.2 | -36.4 | -28.4 | 14.3 | 14.3 | 12.3 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): langit merah -15.5, obor -14.5, tuduhan -14.5, ternyata -14.0, api menjauh -11.5, api padam -11.5, lega -32.0. Applied section gains (dB): langit merah -14.2, obor -16.3, tuduhan -16.3, ternyata -13.7, api menjauh -12.8, api padam -13.6, lega -14.6.

Rides (music only, dB): none

- **langit merah** (dread) 0.00-11.20 s, key A minor, 78 bpm, 4/4, chords i i bII i, intensity 0.55, level -13.5 LU; layers: drone:, pad:tremolo, perc:heartbeat
- **obor** (tense) 11.20-20.70 s, key A minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.70, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **tuduhan** (tense) 20.70-34.50 s, key D phrygian, 104 bpm, 4/4, chords i i bVI V, intensity 0.85, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **ternyata** (mystery) 34.50-42.20 s, key E dorian, 84 bpm, 4/4, chords i IV i bVII, intensity 0.60, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **api menjauh** (epic) 42.20-49.70 s, key E minor, 96 bpm, 4/4, chords i VI III VII, intensity 0.55, level -9.5 LU; layers: pad:choir, bass:sub, perc:taiko, brass:long, melody:horn
- **api padam** (epic) 49.70-57.10 s, key E minor, 96 bpm, 4/4, chords i VI III VII, intensity 0.85, level -9.5 LU; layers: pad:choir, bass:sub, perc:taiko, brass:long, pulse:stac, melody:horn
- **lega** (silence) 57.10-58.60 s, key C minor, 60 bpm, 4/4, chords i, intensity 0.60, level -30.0 LU; layers: 

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.2 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | fire (bed, integrated) | BED: fire roar and crackles | -31 | -31.0 | -45.2 | +0.00 |
| 2 | 0.000 | 0.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"whistle": 0.3} | -31 | -31.0 | -45.2 | +0.00 |
| 3 | 0.300 | 9.0 | rumble | low rumble swell (collapse, earthquake, distant thunder) | -16 | -22.0 | -36.2 | +0.00 |
| 4 | 1.200 | 36.0 | creak | stick-slip creak: f0 pitch, rough | -22 | -28.0 | -42.2 | +0.00 |
| 5 | 4.600 | 138.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 2} | -31 | -31.0 | -45.2 | +0.00 |
| 6 | 5.400 | 162.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"mat": "gravel", "n": 9, "gap": 0.2} | -16 | -22.0 | -36.2 | +0.00 |
| 7 | 6.600 | 198.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -16 | -22.0 | -36.2 | +0.00 |
| 8 | 7.600 | 228.0 | sting_dread | dark orchestral sting: sub hit + brass cluster | -13 | -19.0 | -33.2 | +0.00 |
| 9 | 10.800 | 324.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -14 | -20.0 | -34.2 | +0.00 |
| 10 | 14.700 | 441.0 | swish | short high swing (sword, arrow, tail) | -16 | -22.0 | -36.2 | +0.00 |
| 11 | 15.900 | 477.0 | fire (bed, integrated) | BED: fire roar and crackles | -22 | -22.0 | -36.2 | +0.00 |
| 12 | 16.200 | 486.0 | rumble | low rumble swell (collapse, earthquake, distant thunder) | -18 | -24.0 | -38.2 | +0.00 |
| 13 | 20.350 | 610.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -14 | -20.0 | -34.2 | +0.00 |
| 14 | 20.700 | 621.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 1} | -32 | -32.0 | -46.2 | +0.00 |
| 15 | 21.950 | 658.5 | cloth | cloth rustle | -16 | -22.0 | -36.2 | +0.00 |
| 16 | 22.000 | 660.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "flesh"} | -20 | -26.0 | -40.2 | +0.00 |
| 17 | 29.400 | 882.0 | heartbeat | n heartbeats (lub-dub) {"n": 7} | -22 | -28.0 | -42.2 | +0.00 |
| 18 | 32.800 | 984.0 | riser | tension build, pitch and noise rise to the end | -17 | -23.0 | -37.2 | +0.00 |
| 19 | 34.650 | 1039.5 | sting_dread | dark orchestral sting: sub hit + brass cluster | -12 | -18.0 | -32.2 | +0.00 |
| 20 | 34.900 | 1047.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"whistle": 0.8} | -24 | -24.0 | -38.2 | +0.00 |
| 21 | 35.000 | 1050.0 | fire (bed, integrated) | BED: fire roar and crackles | -20 | -20.0 | -34.2 | +0.00 |
| 22 | 38.000 | 1140.0 | rumble | low rumble swell (collapse, earthquake, distant thunder) | -16 | -22.0 | -36.2 | +0.00 |
| 23 | 41.700 | 1251.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -14 | -20.0 | -34.2 | +0.00 |
| 24 | 42.400 | 1272.0 | whoosh | air sweep: dir up / down / none {"dir": "down"} | -15 | -21.0 | -35.2 | +0.00 |
| 25 | 42.600 | 1278.0 | fire (bed, integrated) | BED: fire roar and crackles | -20 | -20.0 | -34.2 | +0.00 |
| 26 | 49.100 | 1473.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -14 | -20.0 | -34.2 | +0.00 |
| 27 | 50.000 | 1500.0 | rumble | low rumble swell (collapse, earthquake, distant thunder) | -13 | -19.0 | -33.2 | +0.00 |
| 28 | 50.300 | 1509.0 | fire (bed, integrated) | BED: fire roar and crackles | -17 | -17.0 | -31.2 | +0.00 |
| 29 | 54.000 | 1620.0 | downer | falling pitch and noise (collapse, loss) | -18 | -24.0 | -38.2 | +0.00 |
| 30 | 56.900 | 1707.0 | steam_hiss | steam release | -14 | -20.0 | -34.2 | +0.00 |
| 31 | 57.600 | 1728.0 | chime | soft ascending chime (glockenspiel) | -22 | -28.0 | -42.2 | +0.00 |
