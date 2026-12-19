# Soundtrack cue sheet

Music and SFX: synthesized from code (`music.py` + `instruments.py` + `voices.py`, `sfx.py` + `sfxlib.py` + `story_sfx.py`). No recordings, no samples: nothing to attribute, free for commercial use.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,691,200 samples = 56.067 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 1.9 LU, max momentary -10.0 LUFS, max short-term -12.7 LUFS
- Stems: voice -14.1 LUFS, music -28.3 LUFS, sfx -36.8 LUFS (voice gain +2.59 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.62 dB, active (>0.1 dB) on 5.59 % of samples, >0.5 dB on 1.23 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.2 LUFS
    LRA high:  -13.2 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| arrive (1) | 0.00-5.00 | -14.2 | -28.6 | -40.7 | -28.4 | 14.2 | 14.5 | 12.4 |
| talk (2) | 5.00-10.00 | -13.9 | -29.3 | -33.0 | -28.0 | 14.2 | 14.9 | 12.2 |

## Music map (the mood score, audio/score.json)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): mual -14.5, penjelasan -14.0, ikan menderita -15.5, ikejime -13.0, segar -13.0. Applied section gains (dB): mual -10.3, penjelasan -9.8, ikan menderita -9.4, ikejime -8.7, segar -8.9.

Rides (music only, dB): 42.00-42.80 s -5.0, 8.30-9.00 s -3.0

- **mual** (tense) 0.00-16.40 s, key A minor, 84 bpm, 4/4, chords i i bVI V, intensity 0.45, level -12.5 LU; layers: pad:tremolo, bass:sub, perc:tick, drone:
- **penjelasan** (explainer) 16.40-27.70 s, key C major, 104 bpm, 4/4, chords I V vi IV, intensity 0.50, level -12.0 LU; layers: pad:warm, bass:pluck, perc:soft8, arp:marimba, melody:keys
- **ikan menderita** (dread) 27.70-41.40 s, key C phrygian, 60 bpm, 4/4, chords i i bII i, intensity 0.55, level -13.5 LU; layers: drone:, pad:tremolo, perc:heartbeat
- **ikejime** (wonder) 41.40-50.40 s, key C lydian, 84 bpm, 4/4, chords I II vi IV, intensity 0.50, level -11.0 LU; layers: pad:strings, bass:sub, perc:soft8, melody:glock, arp:harp
- **segar** (warm) 50.40-56.07 s, key C major, 84 bpm, 4/4, chords I vi IV V, intensity 0.70, level -11.0 LU; layers: pad:strings, bass:pluck, perc:brush_slow, melody:musicbox, arp:harp

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | birds (bed, integrated) | BED: bird chirps (stereo); density 0..1 | -34 | -34.0 | -48.1 | +0.00 |
| 2 | 0.000 | 0.0 | engine_hum (bed, integrated) | BED: engine hum; rpm = speed {"rpm": 0.3} | -36 | -36.0 | -50.1 | +0.00 |
| 3 | 0.000 | 0.0 | waves (bed, integrated) | BED: sea waves breaking and receding (stereo) | -30 | -30.0 | -44.1 | +0.00 |
| 4 | 0.400 | 12.0 | step | n footsteps; mat = stone wood gravel grass sand snow mud metal carpet; gap seconds, weight {"n": 3, "mat": "wood", "gap": 0.3} | -26 | -32.0 | -46.1 | +0.00 |
| 5 | 1.350 | 40.5 | cloth | cloth rustle | -24 | -30.0 | -44.1 | +0.00 |
| 6 | 2.100 | 63.0 | downer | falling pitch and noise (collapse, loss) | -22 | -28.0 | -42.1 | +0.00 |
| 7 | 4.500 | 135.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -20 | -26.0 | -40.1 | +0.00 |
| 8 | 6.800 | 204.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "flesh"} | -9 | -15.0 | -29.1 | +0.00 |
| 9 | 6.850 | 205.5 | splat | wet splat | -16 | -22.0 | -36.1 | +0.00 |
| 10 | 7.300 | 219.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -12 | -18.0 | -32.1 | +0.00 |
| 11 | 7.600 | 228.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -14 | -20.0 | -34.1 | +0.00 |
| 12 | 7.900 | 237.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -16 | -22.0 | -36.1 | +0.00 |
| 13 | 8.200 | 246.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -18 | -24.0 | -38.1 | +0.00 |
| 14 | 8.500 | 255.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "hollow"} | -8 | -14.0 | -28.1 | +0.00 |
| 15 | 8.520 | 255.6 | sting_hit | bright orchestral stab (surprise) | -18 | -24.0 | -38.1 | +0.00 |
| 16 | 10.200 | 306.0 | scrape | rough scrape (helmet lifted, metal on stone) | -22 | -28.0 | -42.1 | +0.00 |
| 17 | 11.500 | 345.0 | scrape | rough scrape (helmet lifted, metal on stone) | -24 | -30.0 | -44.1 | +0.00 |
| 18 | 14.100 | 423.0 | ting | bright glint / ting for a detail catching the light | -20 | -26.0 | -40.1 | +0.00 |
| 19 | 15.500 | 465.0 | swish | short high swing (sword, arrow, tail) | -24 | -30.0 | -44.1 | +0.00 |
| 20 | 15.900 | 477.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -17 | -23.0 | -37.1 | +0.00 |
| 21 | 16.400 | 492.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 1.2} | -30 | -30.0 | -44.1 | +0.00 |
| 22 | 19.070 | 572.1 | knock | n knocks on wood, gap seconds apart {"n": 1} | -9 | -15.0 | -29.1 | +0.00 |
| 23 | 19.550 | 586.5 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 24 | 27.200 | 816.0 | whoosh | air sweep: dir up / down / none {"dir": "up"} | -17 | -23.0 | -37.1 | +0.00 |
| 25 | 27.700 | 831.0 | wind (bed, integrated) | BED: wind with gusts (stereo); whistle 0..1 | -34 | -34.0 | -48.1 | +0.00 |
| 26 | 27.900 | 837.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -11 | -17.0 | -31.1 | +0.00 |
| 27 | 28.320 | 849.6 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -12 | -18.1 | -32.2 | +0.00 |
| 28 | 28.790 | 863.7 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -13 | -19.2 | -33.3 | +0.00 |
| 29 | 29.310 | 879.3 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -14 | -20.3 | -34.4 | +0.00 |
| 30 | 29.880 | 896.4 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -15 | -21.4 | -35.5 | +0.00 |
| 31 | 30.500 | 915.0 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -16 | -22.5 | -36.6 | +0.00 |
| 32 | 31.170 | 935.1 | fish_flop | a fish body slapping a wet deck: dull thump, wet slap | -18 | -23.6 | -37.7 | +0.00 |
| 33 | 31.300 | 939.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 34 | 32.000 | 960.0 | heartbeat | n heartbeats (lub-dub) {"n": 8} | -16 | -22.0 | -36.1 | +0.00 |
| 35 | 32.400 | 972.0 | riser | tension build, pitch and noise rise to the end | -22 | -28.0 | -42.1 | +0.00 |
| 36 | 34.200 | 1026.0 | bubbles | stream of bubbles | -24 | -30.0 | -44.1 | +0.00 |
| 37 | 35.700 | 1071.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 38 | 36.000 | 1080.0 | crowd (bed, integrated) | BED: crowd murmur, no words (stereo); size = number of people / 8 {"size": 0.8} | -30 | -30.0 | -44.1 | +0.00 |
| 39 | 36.400 | 1092.0 | fly_buzz (bed, integrated) | a few flies buzzing around | -22 | -22.0 | -36.1 | +0.00 |
| 40 | 37.400 | 1122.0 | splat | wet splat | -14 | -20.0 | -34.1 | +0.00 |
| 41 | 38.800 | 1164.0 | drip | single water drip | -20 | -26.0 | -40.1 | +0.00 |
| 42 | 41.100 | 1233.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 43 | 42.100 | 1263.0 | snap | wood snap / beam breaking, with splinter ticks | -9 | -15.0 | -29.1 | +0.00 |
| 44 | 42.150 | 1264.5 | sparkle | random high twinkles | -16 | -22.0 | -36.1 | +0.00 |
| 45 | 42.300 | 1269.0 | downer | falling pitch and noise (collapse, loss) | -22 | -28.0 | -42.1 | +0.00 |
| 46 | 44.900 | 1347.0 | chime | soft ascending chime (glockenspiel) | -20 | -26.0 | -40.1 | +0.00 |
| 47 | 49.000 | 1470.0 | sparkle | random high twinkles | -15 | -21.0 | -35.1 | +0.00 |
| 48 | 50.000 | 1500.0 | ting | bright glint / ting for a detail catching the light | -16 | -22.0 | -36.1 | +0.00 |
| 49 | 51.700 | 1551.0 | whoosh | air sweep: dir up / down / none {"dir": "none"} | -15 | -21.0 | -35.1 | +0.00 |
| 50 | 52.000 | 1560.0 | room (bed, integrated) | BED: quiet room tone | -34 | -34.0 | -48.1 | +0.00 |
| 51 | 52.300 | 1569.0 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -19 | -25.0 | -39.1 | +0.00 |
| 52 | 52.720 | 1581.6 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -19 | -25.0 | -39.1 | +0.00 |
| 53 | 53.140 | 1594.2 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -19 | -25.0 | -39.1 | +0.00 |
| 54 | 53.560 | 1606.8 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -19 | -25.0 | -39.1 | +0.00 |
| 55 | 53.980 | 1619.4 | thunk | dull hit; mat = wood / stone / earth / flesh / hollow / metal {"mat": "wood"} | -19 | -25.0 | -39.1 | +0.00 |
| 56 | 54.650 | 1639.5 | ting | bright glint / ting for a detail catching the light | -14 | -20.0 | -34.1 | +0.00 |
| 57 | 54.800 | 1644.0 | chime | soft ascending chime (glockenspiel) | -16 | -22.0 | -36.1 | +0.00 |
