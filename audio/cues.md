# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 4,982,400 samples = 103.800 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.9 LU, max momentary -9.3 LUFS, max short-term -12.4 LUFS
- Stems: voice -13.9 LUFS, music -26.8 LUFS, sfx -38.0 LUFS (voice gain +8.45 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 5.01 dB, active (>0.1 dB) on 32.39 % of samples, >0.5 dB on 12.00 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.0 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -34.0 LUFS
    LRA low:   -15.0 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| rongsokan (1) | 0.00-10.03 | -13.8 | -25.9 | -36.1 | -25.7 | 11.9 | 12.3 | 9.9 |
| halaman (2) | 10.03-18.67 | -13.8 | -27.7 | -35.1 | -27.3 | 13.6 | 14.2 | 10.6 |
| rumput (3) | 18.67-25.17 | -13.8 | -27.8 | -36.0 | -27.2 | 13.4 | 14.2 | 10.4 |
| teras (4) | 25.17-34.00 | -14.0 | -26.0 | -37.7 | -25.9 | 11.9 | 12.4 | 8.3 |
| bengkel (5) | 34.00-43.73 | -13.9 | -25.9 | -38.9 | -25.8 | 11.8 | 12.4 | 8.3 |
| lapangan (6) | 43.73-53.00 | -13.8 | -28.2 | -36.9 | -28.0 | 14.2 | 14.8 | 10.5 |
| dapur (7) | 53.00-62.40 | -14.0 | -27.6 | -38.8 | -27.3 | 13.3 | 13.3 | 11.5 |
| jalan (8) | 62.40-73.73 | -13.9 | -25.9 | -36.4 | -25.7 | 11.9 | 12.3 | 9.8 |
| pesta (9) | 73.73-79.87 | -13.7 | -26.7 | -37.4 | -26.6 | 12.9 | 12.5 | 10.6 |
| malam (10) | 79.87-99.23 | -14.0 | -27.3 | -41.0 | -27.1 | 13.2 | 13.8 | 9.8 |
| gudang (11) | 99.23-103.80 | -13.9 | -28.5 | -36.9 | -28.2 | 14.3 | 14.6 | 12.9 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): rongsokan -12.0, tutup -14.0, panas -12.0, udara -14.0, roda -12.0, rak -13.0, tertutup -14.0, termometer -13.0, peringatan -14.5. Applied section gains (dB): rongsokan -12.3, tutup -15.3, panas -12.5, udara -15.7, roda -12.9, rak -14.0, tertutup -14.3, termometer -14.6, peringatan -17.1.

Rides (music only, dB): none

- **rongsokan** (comedy) 0.00-10.20 s, key C major, 120 bpm, 4/4, chords I vi ii V7, intensity 0.60, level -10.0 LU; layers: bass:pluck, perc:comedy, melody:marimba, pulse:stac
- **tutup** (explainer) 10.20-25.20 s, key C major, 104 bpm, 4/4, chords I V vi IV, intensity 0.60, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **panas** (comedy) 25.20-43.90 s, key C major, 120 bpm, 4/4, chords I vi ii V7, intensity 0.60, level -10.0 LU; layers: bass:pluck, perc:comedy, melody:marimba, pulse:stac
- **udara** (explainer) 43.90-62.40 s, key C major, 104 bpm, 4/4, chords I V vi IV, intensity 0.60, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **roda** (cheerful) 62.40-73.70 s, key C major, 108 bpm, 4/4, chords I V vi IV, intensity 0.60, level -10.0 LU; layers: pad:warm, bass:pluck, perc:shuffle, melody:glock
- **rak** (warm) 73.70-79.90 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **tertutup** (mystery) 79.90-87.60 s, key C dorian, 76 bpm, 4/4, chords i IV i bVII, intensity 0.60, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **termometer** (wonder) 87.60-99.20 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **peringatan** (tense) 99.20-103.80 s, key C minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.60, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- 102.90 s (frame 3087): final chord (resolve) rings out

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -13.9 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 1.600 | 48.0 | swish | short high swing (sword, arrow, tail) | -18 | -24.0 | -37.9 | +0.00 |
| 2 | 5.070 | 152.1 | slide_whistle | slide whistle f0 -> f1 | -18 | -24.0 | -37.9 | +0.00 |
| 3 | 5.670 | 170.1 | boing | cartoon spring | -12 | -18.0 | -31.9 | +0.00 |
| 4 | 6.530 | 195.9 | splat | wet splat | -14 | -20.0 | -33.9 | +0.00 |
| 5 | 7.330 | 219.9 | scrape | rough scrape (helmet lifted, metal on stone) | -16 | -22.0 | -35.9 | +0.00 |
| 6 | 7.800 | 234.0 | scrape | rough scrape (helmet lifted, metal on stone) | -16 | -22.0 | -35.9 | +0.00 |
| 7 | 8.270 | 248.1 | scrape | rough scrape (helmet lifted, metal on stone) | -16 | -22.0 | -35.9 | +0.00 |
| 8 | 9.070 | 272.1 | clang | struck metal plate: f = pitch, size | -14 | -20.0 | -33.9 | +0.00 |
| 9 | 13.670 | 410.1 | clang | struck metal plate: f = pitch, size | -12 | -18.0 | -31.9 | +0.00 |
| 10 | 13.830 | 414.9 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal | -12 | -18.0 | -31.9 | +0.00 |
| 11 | 15.930 | 477.9 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 12 | 16.330 | 489.9 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 13 | 17.500 | 525.0 | creak | stick-slip creak: f0 pitch, rough | -16 | -22.0 | -35.9 | +0.00 |
| 14 | 19.270 | 578.1 | debris | small stones tumbling | -14 | -20.0 | -33.9 | +0.00 |
| 15 | 19.730 | 591.9 | fire (bed, integrated) | BED: fire roar and crackles | -24 | -24.0 | -37.9 | +0.00 |
| 16 | 23.000 | 690.0 | clang | struck metal plate: f = pitch, size | -17 | -23.0 | -36.9 | +0.00 |
| 17 | 23.400 | 702.0 | clang | struck metal plate: f = pitch, size | -17 | -23.0 | -36.9 | +0.00 |
| 18 | 23.800 | 714.0 | clang | struck metal plate: f = pitch, size | -17 | -23.0 | -36.9 | +0.00 |
| 19 | 24.500 | 735.0 | pop | pop | -14 | -20.0 | -33.9 | +0.00 |
| 20 | 29.070 | 872.1 | steam_hiss | steam release | -14 | -20.0 | -33.9 | +0.00 |
| 21 | 31.000 | 930.0 | pop | pop | -14 | -20.0 | -33.9 | +0.00 |
| 22 | 32.830 | 984.9 | chime | soft ascending chime (glockenspiel) | -18 | -24.0 | -37.9 | +0.00 |
| 23 | 34.370 | 1031.1 | fire (bed, integrated) | BED: fire roar and crackles | -34 | -34.0 | -47.9 | +0.00 |
| 24 | 38.170 | 1145.1 | knock | n knocks on wood, gap seconds apart | -16 | -22.0 | -35.9 | +0.00 |
| 25 | 38.330 | 1149.9 | debris | small stones tumbling | -18 | -24.0 | -37.9 | +0.00 |
| 26 | 38.600 | 1158.0 | knock | n knocks on wood, gap seconds apart | -16 | -22.0 | -35.9 | +0.00 |
| 27 | 39.000 | 1170.0 | knock | n knocks on wood, gap seconds apart | -16 | -22.0 | -35.9 | +0.00 |
| 28 | 40.500 | 1215.0 | clang | struck metal plate: f = pitch, size | -16 | -22.0 | -35.9 | +0.00 |
| 29 | 42.370 | 1271.1 | chime | soft ascending chime (glockenspiel) | -18 | -24.0 | -37.9 | +0.00 |
| 30 | 46.500 | 1395.0 | slam | wooden door slam with rattle and room tail | -16 | -22.0 | -35.9 | +0.00 |
| 31 | 48.730 | 1461.9 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 32 | 49.670 | 1490.1 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 33 | 52.400 | 1572.0 | chime | soft ascending chime (glockenspiel) | -18 | -24.0 | -37.9 | +0.00 |
| 34 | 53.330 | 1599.9 | fire (bed, integrated) | BED: fire roar and crackles | -28 | -28.0 | -41.9 | +0.00 |
| 35 | 56.670 | 1700.1 | sad_trombone | comedic failure: four falling wah notes | -18 | -24.0 | -37.9 | +0.00 |
| 36 | 59.670 | 1790.1 | clink | small bright metal/glass tap | -17 | -23.0 | -36.9 | +0.00 |
| 37 | 60.000 | 1800.0 | clink | small bright metal/glass tap | -17 | -23.0 | -36.9 | +0.00 |
| 38 | 60.330 | 1809.9 | clink | small bright metal/glass tap | -17 | -23.0 | -36.9 | +0.00 |
| 39 | 60.670 | 1820.1 | clink | small bright metal/glass tap | -17 | -23.0 | -36.9 | +0.00 |
| 40 | 63.500 | 1905.0 | scrape | rough scrape (helmet lifted, metal on stone) | -15 | -21.0 | -34.9 | +0.00 |
| 41 | 65.670 | 1970.1 | scrape | rough scrape (helmet lifted, metal on stone) | -16 | -22.0 | -35.9 | +0.00 |
| 42 | 70.930 | 2127.9 | pop | pop | -13 | -19.0 | -32.9 | +0.00 |
| 43 | 71.330 | 2139.9 | pop | pop | -13 | -19.0 | -32.9 | +0.00 |
| 44 | 72.770 | 2183.1 | chime | soft ascending chime (glockenspiel) | -17 | -23.0 | -36.9 | +0.00 |
| 45 | 78.070 | 2342.1 | knock | n knocks on wood, gap seconds apart | -17 | -23.0 | -36.9 | +0.00 |
| 46 | 78.370 | 2351.1 | knock | n knocks on wood, gap seconds apart | -17 | -23.0 | -36.9 | +0.00 |
| 47 | 78.670 | 2360.1 | knock | n knocks on wood, gap seconds apart | -17 | -23.0 | -36.9 | +0.00 |
| 48 | 79.870 | 2396.1 | crickets (bed, integrated) | BED: crickets (stereo) | -32 | -32.0 | -45.9 | +0.00 |
| 49 | 85.930 | 2577.9 | cloth | cloth rustle | -18 | -24.0 | -37.9 | +0.00 |
| 50 | 88.170 | 2645.1 | knock | n knocks on wood, gap seconds apart | -14 | -20.0 | -33.9 | +0.00 |
| 51 | 88.930 | 2667.9 | pop | pop | -13 | -19.0 | -32.9 | +0.00 |
| 52 | 91.170 | 2735.1 | riser | tension build, pitch and noise rise to the end | -24 | -30.0 | -43.9 | +0.00 |
| 53 | 94.830 | 2844.9 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 54 | 96.830 | 2904.9 | clink | small bright metal/glass tap | -14 | -20.0 | -33.9 | +0.00 |
| 55 | 98.000 | 2940.0 | chime | soft ascending chime (glockenspiel) | -16 | -22.0 | -35.9 | +0.00 |
| 56 | 100.400 | 3012.0 | sting_hit | bright orchestral stab (surprise) | -14 | -20.0 | -33.9 | +0.00 |
| 57 | 102.000 | 3060.0 | bonk | cartoon bonk | -16 | -22.0 | -35.9 | +0.00 |
