# The Bridge That Fell for a Song - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.9 LU, max momentary -9.9 LUFS, max short-term -12.4 LUFS
- Stems: voice -14.1 LUFS, music -28.3 LUFS, sfx -31.3 LUFS (voice gain +2.26 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.25 dB, active (>0.1 dB) on 3.71 % of samples, >0.5 dB on 0.50 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.2 LUFS
  Loudness range:
    LRA:         2.9 LU
    Threshold: -34.2 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -12.8 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-3.73 | -13.8 | -29.0 | - | -29.0 | 15.1 | 15.3 | 12.9 |
| shot 2 | 3.73-5.47 | -11.9 | -27.2 | - | -27.2 | 15.3 | 15.4 | 12.6 |
| shot 3 | 5.47-9.93 | -13.8 | -28.7 | - | -28.7 | 14.9 | 15.0 | 13.0 |
| shot 4 | 9.93-11.60 | -12.2 | -27.6 | - | -27.6 | 15.3 | 15.2 | 13.7 |
| shot 5 | 11.60-14.53 | -16.9 | -28.3 | - | -28.3 | 11.4 | 12.0 | 10.2 |
| shot 6 | 14.53-17.60 | -13.8 | -29.0 | - | -29.0 | 15.2 | 15.0 | 11.6 |
| shot 7 | 17.60-21.73 | -13.3 | -26.0 | -31.9 | -25.1 | 11.9 | 13.3 | 7.1 |
| shot 8 | 21.73-25.47 | -13.0 | -26.1 | -30.0 | -24.5 | 11.5 | 11.4 | 6.7 |
| shot 9 | 25.47-28.20 | -15.1 | -26.5 | -33.5 | -25.7 | 10.6 | 10.7 | 9.2 |
| shot 10 | 28.20-32.93 | -14.9 | -30.0 | -31.2 | -27.8 | 12.9 | 13.4 | 10.5 |
| shot 11 | 32.93-36.17 | -14.1 | -30.3 | - | -30.3 | 16.2 | 15.6 | 10.0 |
| shot 12 | 36.17-39.67 | -15.8 | -29.5 | - | -29.5 | 13.7 | 13.6 | 11.7 |
| shot 13 | 39.67-43.20 | -15.1 | -29.7 | - | -29.7 | 14.7 | 15.3 | 11.5 |
| shot 14 | 43.20-46.67 | -14.6 | -30.3 | - | -30.3 | 15.7 | 15.8 | 12.4 |
| shot 15 | 46.67-50.00 | -12.5 | -28.4 | - | -28.4 | 15.9 | 15.4 | 12.0 |
| shot 16 | 50.00-54.50 | -13.7 | -29.3 | - | -29.3 | 15.6 | 14.5 | 13.0 |

## Music map (the story score from music.py)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): kampung -14.5, gempa -13.0, pagi -15.0, akhir -15.5. Applied section gains (dB): kampung -10.3, gempa -4.6, pagi -11.8, akhir -10.1.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | kampung: pluck figure (pentatonic), pad drone, brushes |
| 17.60 | 528 | gempa: low pad, irregular timpani under the quake, tremolo cluster |
| 32.90 | 987 | pagi: pad + vibes arpeggio, glock sparkle on the cutaway |
| 46.70 | 1401 | akhir: music box tune, final C chord |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 17.600 | 528.0 | crickets/352514_ambience_night_wildlife_a_wav_by_inspect.mp3 (bed, integrated) | Ambience, Night Wildlife, A.wav by InspectorJ (CC BY 4.0) | -27 | -27.0 | -41.1 | +0.00 |
| 2 | 19.400 | 582.0 | quake/222521_cracking_earthquake_cracking_soil_cracki.mp3 | Cracking Earthquake (cracking soil, cracking stone) by uagadugu (CC0) | -7 | -13.0 | -27.1 | +0.00 |
| 3 | 23.700 | 711.0 | quake/222521_cracking_earthquake_cracking_soil_cracki.mp3 | Cracking Earthquake (cracking soil, cracking stone) by uagadugu (CC0) | -10 | -16.0 | -30.1 | -0.30 |
| 4 | 27.000 | 810.0 | creak/195193_largewoodenship_mp3_by_pimfeijen.mp3 | LargeWoodenShip.mp3 by PimFeijen (CC0) | -12 | -18.0 | -32.1 | +0.00 |
| 5 | 28.500 | 855.0 | stone/243699_hidden_wall_opening_by_ertfelda.mp3 | Hidden Wall Opening by ertfelda (CC0) | -9 | -15.0 | -29.1 | +0.10 |
