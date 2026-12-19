# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,848,000 samples = 59.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.6 LU, max momentary -10.4 LUFS, max short-term -12.6 LUFS
- Stems: voice -14.1 LUFS, music -27.3 LUFS, sfx -37.9 LUFS (voice gain +8.00 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 2.76 dB, active (>0.1 dB) on 8.69 % of samples, >0.5 dB on 1.95 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -34.0 LUFS
    LRA low:   -14.9 LUFS
    LRA high:  -13.2 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -13.7 | -27.3 | -35.6 | -26.7 | 13.0 | 13.0 | 10.1 |
| talk (2) | 5.00-10.00 | -14.7 | -26.5 | -40.4 | -26.3 | 11.6 | 11.7 | 10.1 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): dermaga pagi -13.0, diremehkan -12.0, keesokan paginya -13.0, dasar laut -14.0, cengkeraman -15.0, harga tertinggi -11.0. Applied section gains (dB): dermaga pagi -14.4, diremehkan -10.9, keesokan paginya -14.3, dasar laut -13.7, cengkeraman -15.5, harga tertinggi -12.9.

Rides (music only, dB): 28.60-29.30 s -5.0, 36.40-37.00 s -5.0, 57.60-58.10 s -3.0

- **dermaga pagi** (warm) 0.00-13.00 s, key D major, 92 bpm, 4/4, chords I vi IV V, intensity 0.62, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp
- **diremehkan** (comedy) 13.00-20.60 s, key C major, 120 bpm, 4/4, chords I vi ii V7, intensity 0.42, level -10.0 LU; layers: bass:pluck, melody:marimba
- **keesokan paginya** (wonder) 20.60-31.40 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.70, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **dasar laut** (mystery) 31.40-44.60 s, key C dorian, 76 bpm, 4/4, chords i IV i bVII, intensity 0.58, level -12.0 LU; layers: pad:choir, bass:pluck, arp:vibes, melody:musicbox
- **cengkeraman** (calm) 44.60-54.80 s, key C lydian, 68 bpm, 4/4, chords I II I V, intensity 0.55, level -13.0 LU; layers: pad:choir, bass:sub, arp:harp, melody:vibes
- **harga tertinggi** (triumph) 54.80-59.30 s, key C major, 116 bpm, 4/4, chords I IV V I, intensity 0.78, level -9.0 LU; layers: pad:strings, bass:tuba, perc:triumph, brass:hits, melody:horn
- 58.43 s (frame 1753): final chord (resolve) rings out

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 {"density": 0.4} | -34 | -34.0 | -48.1 | +0.00 |
| 2 | 0.000 | 0.0 | laugh | hearty male laughter: a run of 'ha' syllables whose pitch falls and whose rhythm tightens {"d": 2.2, "f": 150, "syl": 9} | -13 | -19.0 | -33.1 | -0.30 |
| 3 | 0.000 | 0.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -30 | -30.0 | -44.1 | +0.00 |
| 4 | 0.200 | 6.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"mat": "wood", "n": 8, "gap": 0.3, "weight": 0.7} | -24 | -30.0 | -44.1 | +0.00 |
| 5 | 0.500 | 15.0 | laugh | hearty male laughter: a run of 'ha' syllables whose pitch falls and whose rhythm tightens {"d": 1.9, "f": 128, "syl": 8} | -15 | -21.0 | -35.1 | +0.30 |
| 6 | 2.600 | 78.0 | laugh | hearty male laughter: a run of 'ha' syllables whose pitch falls and whose rhythm tightens {"d": 1.4, "f": 140, "syl": 6} | -19 | -25.0 | -39.1 | +0.00 |
| 7 | 2.870 | 86.1 | cloth | cloth rustle | -24 | -30.0 | -44.1 | +0.00 |
| 8 | 4.900 | 147.0 | cloth | cloth rustle | -26 | -32.0 | -46.1 | +0.00 |
| 9 | 5.400 | 162.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -24 | -30.0 | -44.1 | +0.00 |
| 10 | 5.600 | 168.0 | cloth | cloth rustle | -26 | -32.0 | -46.1 | +0.00 |
| 11 | 6.300 | 189.0 | cloth | cloth rustle | -26 | -32.0 | -46.1 | +0.00 |
| 12 | 7.000 | 210.0 | cloth | cloth rustle | -26 | -32.0 | -46.1 | +0.00 |
| 13 | 7.400 | 222.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 14 | 8.550 | 256.5 | knock | n knocks on wood, gap seconds apart {"n": 2, "gap": 0.25} | -22 | -28.0 | -42.1 | +0.00 |
| 15 | 9.350 | 280.5 | cloth | cloth rustle | -24 | -30.0 | -44.1 | +0.00 |
| 16 | 11.700 | 351.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -18 | -24.0 | -38.1 | +0.00 |
| 17 | 11.950 | 358.5 | drip | single water drip | -30 | -36.0 | -50.1 | +0.00 |
| 18 | 12.730 | 381.9 | whoosh | air sweep: dir up / down / none {"dir": "down"} | -15 | -21.0 | -35.1 | +0.00 |
| 19 | 13.000 | 390.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.4} | -33 | -33.0 | -47.1 | +0.00 |
| 20 | 13.500 | 405.0 | clink | small bright metal/glass tap | -24 | -30.0 | -44.1 | +0.00 |
| 21 | 14.550 | 436.5 | cloth | cloth rustle | -22 | -28.0 | -42.1 | +0.00 |
| 22 | 15.900 | 477.0 | sad_trombone | comedic failure: four falling wah notes | -24 | -30.0 | -44.1 | +0.00 |
| 23 | 16.230 | 486.9 | whoosh | air sweep: dir up / down / none | -15 | -21.0 | -35.1 | +0.00 |
| 24 | 18.270 | 548.1 | swish | short high swing (sword, arrow, tail) | -17 | -23.0 | -37.1 | +0.00 |
| 25 | 18.800 | 564.0 | splash | water splash (size) {"size": 0.5} | -14 | -20.0 | -34.1 | +0.00 |
| 26 | 18.870 | 566.1 | swish | short high swing (sword, arrow, tail) | -17 | -23.0 | -37.1 | +0.00 |
| 27 | 19.200 | 576.0 | riser | tension build, pitch and noise rise to the end {"d": 2.0} | -24 | -30.0 | -44.1 | +0.00 |
| 28 | 19.400 | 582.0 | splash | water splash (size) {"size": 0.5} | -14 | -20.0 | -34.1 | +0.00 |
| 29 | 19.470 | 584.1 | swish | short high swing (sword, arrow, tail) | -17 | -23.0 | -37.1 | +0.00 |
| 30 | 19.900 | 597.0 | time_warp | time jump: reverse swell + chime + low thud | -15 | -21.0 | -35.1 | +0.00 |
| 31 | 20.000 | 600.0 | splash | water splash (size) {"size": 0.5} | -14 | -20.0 | -34.1 | +0.00 |
| 32 | 20.000 | 600.0 | swish | short high swing (sword, arrow, tail) | -17 | -23.0 | -37.1 | +0.00 |
| 33 | 20.530 | 615.9 | splash | water splash (size) {"size": 0.5} | -14 | -20.0 | -34.1 | +0.00 |
| 34 | 20.600 | 618.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 {"density": 0.6} | -32 | -32.0 | -46.1 | +0.00 |
| 35 | 20.600 | 618.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -30 | -30.0 | -44.1 | +0.00 |
| 36 | 21.130 | 633.9 | downer | falling pitch and noise (collapse, loss) {"d": 1.5} | -22 | -28.0 | -42.1 | +0.00 |
| 37 | 23.300 | 699.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 90} | -22 | -28.0 | -42.1 | +0.00 |
| 38 | 24.170 | 725.1 | scrape | rough scrape (helmet lifted, metal on stone) | -22 | -28.0 | -42.1 | +0.00 |
| 39 | 24.500 | 735.0 | creak | stick-slip creak: f0 pitch, rough | -26 | -32.0 | -46.1 | +0.00 |
| 40 | 25.500 | 765.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 41 | 25.830 | 774.9 | scrape | rough scrape (helmet lifted, metal on stone) | -22 | -28.0 | -42.1 | +0.00 |
| 42 | 26.170 | 785.1 | creak | stick-slip creak: f0 pitch, rough | -26 | -32.0 | -46.1 | +0.00 |
| 43 | 27.170 | 815.1 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 44 | 27.330 | 819.9 | scrape | rough scrape (helmet lifted, metal on stone) | -22 | -28.0 | -42.1 | +0.00 |
| 45 | 27.500 | 825.0 | octo_slide | a wet slither: soft noise swell with a few sucker pops | -15 | -21.0 | -35.1 | +0.00 |
| 46 | 27.670 | 830.1 | creak | stick-slip creak: f0 pitch, rough | -26 | -32.0 | -46.1 | +0.00 |
| 47 | 27.900 | 837.0 | splat | wet splat | -19 | -25.0 | -39.1 | +0.00 |
| 48 | 27.950 | 838.5 | boing | cartoon spring | -22 | -28.0 | -42.1 | +0.00 |
| 49 | 28.670 | 860.1 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -17 | -23.0 | -37.1 | +0.00 |
| 50 | 28.730 | 861.9 | sting_hit | bright orchestral stab (surprise) | -13 | -19.0 | -33.1 | +0.00 |
| 51 | 31.000 | 930.0 | whoosh | air sweep: dir up / down / none {"dir": "down"} | -15 | -21.0 | -35.1 | +0.00 |
| 52 | 31.400 | 942.0 | impact | cinematic boom: sub drop + body + tail | -16 | -22.0 | -36.1 | +0.00 |
| 53 | 31.400 | 942.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -27 | -27.0 | -41.1 | +0.00 |
| 54 | 32.400 | 972.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 55 | 34.600 | 1038.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 56 | 35.200 | 1056.0 | riser | tension build, pitch and noise rise to the end {"d": 1.6} | -24 | -30.0 | -44.1 | +0.00 |
| 57 | 36.600 | 1098.0 | sting_dread | dark orchestral sting: sub hit + brass cluster | -13 | -19.0 | -33.1 | +0.00 |
| 58 | 36.700 | 1101.0 | heartbeat | n heartbeats (lub-dub) {"n": 6} | -22 | -28.0 | -42.1 | +0.00 |
| 59 | 38.200 | 1146.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 60 | 40.700 | 1221.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -24 | -30.0 | -44.1 | +0.00 |
| 61 | 41.500 | 1245.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 62 | 41.700 | 1251.0 | chime | soft ascending chime (glockenspiel) | -26 | -32.0 | -46.1 | +0.00 |
| 63 | 42.400 | 1272.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 70} | -18 | -24.0 | -38.1 | +0.00 |
| 64 | 42.700 | 1281.0 | chain | chain rattle | -24 | -30.0 | -44.1 | +0.00 |
| 65 | 43.600 | 1308.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -20 | -26.0 | -40.1 | +0.00 |
| 66 | 43.700 | 1311.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 67 | 44.270 | 1328.1 | whoosh | air sweep: dir up / down / none | -15 | -21.0 | -35.1 | +0.00 |
| 68 | 44.600 | 1338.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -27 | -27.0 | -41.1 | +0.00 |
| 69 | 45.000 | 1350.0 | heartbeat | n heartbeats (lub-dub) {"n": 4} | -26 | -32.0 | -46.1 | +0.00 |
| 70 | 47.200 | 1416.0 | creak | stick-slip creak: f0 pitch, rough {"f0": 120} | -24 | -30.0 | -44.1 | +0.00 |
| 71 | 49.900 | 1497.0 | bubbles | stream of bubbles | -22 | -28.0 | -42.1 | +0.00 |
| 72 | 50.900 | 1527.0 | chime | soft ascending chime (glockenspiel) | -24 | -30.0 | -44.1 | +0.00 |
| 73 | 51.800 | 1554.0 | sparkle | random high twinkles | -26 | -32.0 | -46.1 | +0.00 |
| 74 | 53.200 | 1596.0 | riser | tension build, pitch and noise rise to the end {"d": 1.6} | -22 | -28.0 | -42.1 | +0.00 |
| 75 | 54.570 | 1637.1 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -15 | -21.0 | -35.1 | +0.00 |
| 76 | 54.800 | 1644.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.8} | -28 | -28.0 | -42.1 | +0.00 |
| 77 | 56.970 | 1709.1 | coin | coin ring | -15 | -21.0 | -35.1 | +0.00 |
| 78 | 57.770 | 1733.1 | chime | soft ascending chime (glockenspiel) | -13 | -19.0 | -33.1 | +0.00 |
| 79 | 57.820 | 1734.6 | sting_hit | bright orchestral stab (surprise) | -15 | -21.0 | -35.1 | +0.00 |
| 80 | 58.300 | 1749.0 | coin | coin ring | -19 | -25.0 | -39.1 | +0.00 |
