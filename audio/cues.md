# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,603,200 samples = 54.233 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.1 LU, max momentary -10.2 LUFS, max short-term -12.6 LUFS
- Stems: voice -14.1 LUFS, music -27.5 LUFS, sfx -45.1 LUFS (voice gain +7.89 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.24 dB, active (>0.1 dB) on 2.96 % of samples, >0.5 dB on 0.64 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         2.1 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.2 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -14.5 | -27.7 | -43.9 | -27.6 | 13.1 | 14.3 | 10.0 |
| talk (2) | 5.00-10.00 | -13.6 | -27.1 | -45.9 | -27.1 | 13.5 | 12.9 | 9.5 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): menunduk -14.0, ibu di fajar -13.0, ejekan -14.0, nilai vanili -13.0, meksiko -14.0, satu pagi -14.5, tangan sabar -13.0, dapur dunia -13.0. Applied section gains (dB): menunduk -14.9, ibu di fajar -13.9, ejekan -14.9, nilai vanili -14.6, meksiko -13.6, satu pagi -15.4, tangan sabar -13.9, dapur dunia -14.8.

Rides (music only, dB): none

- **menunduk** (sad) 0.00-4.40 s, key A minor, 64 bpm, 4/4, chords i VI III VII, intensity 0.45, level -12.0 LU; layers: pad:strings, bass:sub, arp:keys, melody:flute
- **ibu di fajar** (warm) 4.40-13.50 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.55, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **ejekan** (sad) 13.50-21.00 s, key C minor, 64 bpm, 4/4, chords i VI III VII, intensity 0.50, level -12.0 LU; layers: pad:strings, bass:sub, arp:keys, melody:flute
- **nilai vanili** (wonder) 21.00-29.00 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **meksiko** (mystery) 29.00-35.20 s, key C dorian, 76 bpm, 4/4, chords i IV i bVII, intensity 0.45, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **satu pagi** (tense) 35.20-41.80 s, key C minor, 92 bpm, 4/4, chords i i bVI V, intensity 0.40, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, drone:
- **tangan sabar** (wonder) 41.80-49.20 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.55, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **dapur dunia** (warm) 49.20-54.23 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -32 | -32.0 | -46.1 | +0.00 |
| 2 | 0.200 | 6.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 8, "gap": 0.62, "mat": "sand", "weight": 0.25} | -26 | -32.0 | -46.1 | +0.00 |
| 3 | 1.000 | 30.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 9, "gap": 0.42, "mat": "sand", "weight": 0.2} | -27 | -33.0 | -47.1 | -0.40 |
| 4 | 5.150 | 154.5 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -20 | -26.0 | -40.1 | +0.00 |
| 5 | 6.000 | 180.0 | leaves (bed, integrated) | BED: leaves and rustle | -34 | -34.0 | -48.1 | +0.00 |
| 6 | 6.400 | 192.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 {"density": 0.3} | -34 | -34.0 | -48.1 | +0.00 |
| 7 | 9.600 | 288.0 | swish | short high swing (sword, arrow, tail) | -26 | -32.0 | -46.1 | +0.00 |
| 8 | 11.000 | 330.0 | swish | short high swing (sword, arrow, tail) | -27 | -33.0 | -47.1 | +0.00 |
| 9 | 12.300 | 369.0 | swish | short high swing (sword, arrow, tail) | -27 | -33.0 | -47.1 | +0.00 |
| 10 | 13.050 | 391.5 | whoosh | air sweep: dir up / down / none | -20 | -26.0 | -40.1 | +0.00 |
| 11 | 13.400 | 402.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.3} | -35 | -35.0 | -49.1 | +0.00 |
| 12 | 20.300 | 609.0 | whoosh | air sweep: dir up / down / none | -21 | -27.0 | -41.1 | +0.00 |
| 13 | 21.200 | 636.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 1.0} | -33 | -33.0 | -47.1 | +0.00 |
| 14 | 23.350 | 700.5 | coin | coin ring | -20 | -26.0 | -40.1 | +0.00 |
| 15 | 23.900 | 717.0 | clink | small bright metal/glass tap | -24 | -30.0 | -44.1 | +0.00 |
| 16 | 28.000 | 840.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -20 | -26.0 | -40.1 | +0.00 |
| 17 | 29.000 | 870.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 {"density": 0.8} | -31 | -31.0 | -45.1 | +0.00 |
| 18 | 29.200 | 876.0 | leaves (bed, integrated) | BED: leaves and rustle | -34 | -34.0 | -48.1 | +0.00 |
| 19 | 30.600 | 918.0 | bee_buzz | a small native bee: a wing-beat hum around 210 Hz with a wobble, louder as it comes close {"d": 3.4} | -26 | -32.0 | -46.1 | -0.50 |
| 20 | 33.300 | 999.0 | whoosh | air sweep: dir up / down / none | -20 | -26.0 | -40.1 | +0.00 |
| 21 | 33.800 | 1014.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 {"whistle": 0.1} | -36 | -36.0 | -50.1 | +0.00 |
| 22 | 36.100 | 1083.0 | chime | soft ascending chime (glockenspiel) | -26 | -32.0 | -46.1 | +0.00 |
| 23 | 37.550 | 1126.5 | time_warp | time jump: reverse swell + chime + low thud | -20 | -26.0 | -40.1 | +0.00 |
| 24 | 40.300 | 1209.0 | downer | falling pitch and noise (collapse, loss) | -27 | -33.0 | -47.1 | +0.00 |
| 25 | 41.650 | 1249.5 | whoosh | air sweep: dir up / down / none | -21 | -27.0 | -41.1 | +0.00 |
| 26 | 44.800 | 1344.0 | ting | bright glint / ting for a detail catching the light | -26 | -32.0 | -46.1 | +0.00 |
| 27 | 46.700 | 1401.0 | sparkle | random high twinkles | -27 | -33.0 | -47.1 | +0.00 |
| 28 | 48.400 | 1452.0 | whoosh | air sweep: dir up / down / none | -22 | -28.0 | -42.1 | +0.00 |
| 29 | 48.500 | 1455.0 | chime | soft ascending chime (glockenspiel) | -22 | -28.0 | -42.1 | +0.00 |
| 30 | 49.400 | 1482.0 | room (bed, integrated) | BED: quiet room tone | -34 | -34.0 | -48.1 | +0.00 |
| 31 | 49.700 | 1491.0 | pop | pop | -30 | -36.0 | -50.1 | +0.00 |
| 32 | 50.400 | 1512.0 | pop | pop | -30 | -36.0 | -50.1 | +0.00 |
| 33 | 51.200 | 1536.0 | pop | pop | -31 | -37.0 | -51.1 | +0.00 |
| 34 | 52.750 | 1582.5 | clink | small bright metal/glass tap | -23 | -29.0 | -43.1 | +0.00 |
