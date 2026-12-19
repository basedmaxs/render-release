# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,707,200 samples = 56.400 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.8 LU, max momentary -9.7 LUFS, max short-term -12.2 LUFS
- Stems: voice -14.1 LUFS, music -27.7 LUFS, sfx -39.3 LUFS (voice gain +7.80 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 0.85 dB, active (>0.1 dB) on 2.65 % of samples, >0.5 dB on 0.25 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.9 LUFS
    LRA high:  -13.1 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.5 | -28.5 | -38.8 | -28.2 | 14.6 | 15.3 | 12.6 |
| talk (2) | 5.00-10.00 | -14.6 | -28.5 | -39.4 | -28.2 | 13.7 | 13.8 | 9.9 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook: Hendra furious -14.5, the debt and the logs -14.0, the logs are sunk, the accusation -15.5, silence and the rotten boat -14.0, Ternyata: the mud washes the wood -13.0, the wood is lifted, dried, built -13.0, payoff: the boat in the waves -11.0. Applied section gains (dB): hook: Hendra furious -15.7, the debt and the logs -13.8, the logs are sunk, the accusation -14.5, silence and the rotten boat -14.3, Ternyata: the mud washes the wood -14.1, the wood is lifted, dried, built -14.0, payoff: the boat in the waves -11.3.

Rides (music only, dB): 16.50-17.20 s -4.0, 28.40-29.20 s -4.0, 54.80-55.50 s -3.0

- **hook: Hendra furious** (tense) 0.00-3.20 s, key D minor, 96 bpm, 4/4, chords i i bVI V, intensity 0.70, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, pulse:stac, drone:
- **the debt and the logs** (mystery) 3.20-8.70 s, key C dorian, 76 bpm, 4/4, chords i IV i bVII, intensity 0.50, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **the logs are sunk, the accusation** (dread) 8.70-20.70 s, key C phrygian, 60 bpm, 4/4, chords i i bII i, intensity 0.45, level -13.5 LU; layers: drone:, pad:tremolo, perc:heartbeat
- **silence and the rotten boat** (sad) 20.70-28.40 s, key C minor, 64 bpm, 4/4, chords i VI III VII, intensity 0.40, level -12.0 LU; layers: pad:strings, bass:sub, arp:keys, melody:flute
- **Ternyata: the mud washes the wood** (wonder) 28.40-44.00 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.55, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **the wood is lifted, dried, built** (warm) 44.00-52.00 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.60, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **payoff: the boat in the waves** (triumph) 52.00-56.40 s, key C major, 116 bpm, 4/4, chords I IV V I, intensity 0.70, level -9.0 LU; layers: pad:strings, bass:tuba, perc:triumph, brass:hits, melody:horn
- 55.50 s (frame 1665): final chord (resolve) rings out

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 | -34 | -34.0 | -48.1 | +0.00 |
| 2 | 0.170 | 5.1 | stomp | heavy stamp on the ground (spear butt, boot) | -17 | -23.0 | -37.1 | +0.00 |
| 3 | 0.570 | 17.1 | stomp | heavy stamp on the ground (spear butt, boot) | -16 | -22.0 | -36.1 | +0.00 |
| 4 | 0.970 | 29.1 | stomp | heavy stamp on the ground (spear butt, boot) | -15 | -21.0 | -35.1 | +0.00 |
| 5 | 1.370 | 41.1 | stomp | heavy stamp on the ground (spear butt, boot) | -14 | -20.0 | -34.1 | +0.00 |
| 6 | 3.250 | 97.5 | whoosh | air sweep: dir up / down / none | -16 | -22.0 | -36.1 | +0.00 |
| 7 | 3.500 | 105.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -36 | -36.0 | -50.1 | +0.00 |
| 8 | 3.830 | 114.9 | crumple | paper crumple | -22 | -28.0 | -42.1 | +0.00 |
| 9 | 5.450 | 163.5 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 10 | 6.050 | 181.5 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 11 | 6.650 | 199.5 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 12 | 7.250 | 217.5 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 13 | 7.800 | 234.0 | whoosh | air sweep: dir up / down / none | -16 | -22.0 | -36.1 | +0.00 |
| 14 | 8.600 | 258.0 | stream (bed, integrated) | BED: running water (stereo) | -30 | -30.0 | -44.1 | +0.00 |
| 15 | 11.050 | 331.5 | creak | stick-slip creak: f0 pitch, rough | -22 | -28.0 | -42.1 | +0.00 |
| 16 | 11.500 | 345.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "stone"} | -19 | -25.0 | -39.1 | +0.00 |
| 17 | 12.070 | 362.1 | splash | water splash (size) | -14 | -20.0 | -34.1 | +0.00 |
| 18 | 12.320 | 369.6 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 19 | 12.630 | 378.9 | splash | water splash (size) | -14 | -20.0 | -34.1 | +0.00 |
| 20 | 12.880 | 386.4 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 21 | 13.200 | 396.0 | splash | water splash (size) | -16 | -22.0 | -36.1 | +0.00 |
| 22 | 13.450 | 403.5 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 23 | 13.770 | 413.1 | splash | water splash (size) | -16 | -22.0 | -36.1 | +0.00 |
| 24 | 14.020 | 420.6 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 25 | 14.330 | 429.9 | splash | water splash (size) | -16 | -22.0 | -36.1 | +0.00 |
| 26 | 14.580 | 437.4 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 27 | 14.900 | 447.0 | splash | water splash (size) | -16 | -22.0 | -36.1 | +0.00 |
| 28 | 14.900 | 447.0 | time_warp | time jump: reverse swell + chime + low thud | -20 | -26.0 | -40.1 | +0.00 |
| 29 | 15.150 | 454.5 | bubbles | stream of bubbles | -26 | -32.0 | -46.1 | +0.00 |
| 30 | 15.200 | 456.0 | stomp | heavy stamp on the ground (spear butt, boot) | -21 | -27.0 | -41.1 | +0.00 |
| 31 | 15.650 | 469.5 | stomp | heavy stamp on the ground (spear butt, boot) | -21 | -27.0 | -41.1 | +0.00 |
| 32 | 16.100 | 483.0 | stomp | heavy stamp on the ground (spear butt, boot) | -21 | -27.0 | -41.1 | +0.00 |
| 33 | 16.500 | 495.0 | stomp | heavy stamp on the ground (spear butt, boot) | -21 | -27.0 | -41.1 | +0.00 |
| 34 | 16.550 | 496.5 | sting_dread | dark orchestral sting: sub hit + brass cluster | -20 | -26.0 | -40.1 | +0.00 |
| 35 | 19.950 | 598.5 | whoosh | air sweep: dir up / down / none | -18 | -24.0 | -38.1 | +0.00 |
| 36 | 20.700 | 621.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 | -33 | -33.0 | -47.1 | +0.00 |
| 37 | 23.200 | 696.0 | swish | short high swing (sword, arrow, tail) | -22 | -28.0 | -42.1 | +0.00 |
| 38 | 23.900 | 717.0 | knock | n knocks on wood, gap seconds apart {"n": 6, "gap": 0.5} | -17 | -23.0 | -37.1 | +0.00 |
| 39 | 25.400 | 762.0 | debris | small stones tumbling | -20 | -26.0 | -40.1 | +0.00 |
| 40 | 26.200 | 786.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 90} | -22 | -28.0 | -42.1 | +0.00 |
| 41 | 27.700 | 831.0 | whoosh | air sweep: dir up / down / none | -16 | -22.0 | -36.1 | +0.00 |
| 42 | 28.500 | 855.0 | stream (bed, integrated) | BED: running water (stereo) | -29 | -29.0 | -43.1 | +0.00 |
| 43 | 28.600 | 858.0 | riser | tension build, pitch and noise rise to the end | -24 | -30.0 | -44.1 | +0.00 |
| 44 | 30.300 | 909.0 | sparkle | random high twinkles | -22 | -28.0 | -42.1 | +0.00 |
| 45 | 31.400 | 942.0 | sparkle | random high twinkles | -24 | -30.0 | -44.1 | +0.00 |
| 46 | 32.600 | 978.0 | water_pour | water poured | -22 | -28.0 | -42.1 | +0.00 |
| 47 | 36.100 | 1083.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 48 | 36.800 | 1104.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 49 | 37.500 | 1125.0 | chime | soft ascending chime (glockenspiel) | -22 | -28.0 | -42.1 | +0.00 |
| 50 | 37.500 | 1125.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 51 | 38.100 | 1143.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 52 | 41.980 | 1259.4 | squeak | squeak | -23 | -29.0 | -43.1 | +0.00 |
| 53 | 43.400 | 1302.0 | sting_hit | bright orchestral stab (surprise) | -26 | -32.0 | -46.1 | +0.00 |
| 54 | 43.650 | 1309.5 | whoosh | air sweep: dir up / down / none | -16 | -22.0 | -36.1 | +0.00 |
| 55 | 44.000 | 1320.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -35 | -35.0 | -49.1 | +0.00 |
| 56 | 45.100 | 1353.0 | scrape | rough scrape (helmet lifted, metal on stone) | -22 | -28.0 | -42.1 | +0.00 |
| 57 | 45.200 | 1356.0 | time_warp | time jump: reverse swell + chime + low thud | -24 | -30.0 | -44.1 | +0.00 |
| 58 | 48.700 | 1461.0 | knock | n knocks on wood, gap seconds apart {"n": 6, "gap": 0.42} | -16 | -22.0 | -36.1 | +0.00 |
| 59 | 51.400 | 1542.0 | whoosh | air sweep: dir up / down / none | -18 | -24.0 | -38.1 | +0.00 |
| 60 | 51.720 | 1551.6 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -14 | -20.0 | -34.1 | +0.00 |
| 61 | 52.000 | 1560.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -27 | -27.0 | -41.1 | +0.00 |
| 62 | 52.000 | 1560.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 | -33 | -33.0 | -47.1 | +0.00 |
| 63 | 53.000 | 1590.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 110} | -24 | -30.0 | -44.1 | +0.00 |
| 64 | 54.000 | 1620.0 | splash | water splash (size) | -19 | -25.0 | -39.1 | +0.00 |
| 65 | 55.000 | 1650.0 | impact | cinematic boom: sub drop + body + tail | -17 | -23.0 | -37.1 | +0.00 |
| 66 | 55.050 | 1651.5 | chime | soft ascending chime (glockenspiel) | -21 | -27.0 | -41.1 | +0.00 |
