# The Bridge That Fell for a Song - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.5 LU, max momentary -8.7 LUFS, max short-term -12.0 LUFS
- Stems: voice -14.1 LUFS, music -28.1 LUFS, sfx -35.2 LUFS (voice gain +2.12 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.09 dB, active (>0.1 dB) on 2.59 % of samples, >0.5 dB on 0.28 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         2.5 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.3 LUFS
    LRA high:  -12.8 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-2.70 | -13.2 | -31.0 | -29.5 | -27.6 | 14.4 | 13.6 | 10.8 |
| shot 2 | 2.70-6.23 | -13.4 | -27.1 | -38.3 | -26.8 | 13.4 | 13.3 | 10.2 |
| shot 3 | 6.23-9.20 | -13.2 | -28.8 | -38.7 | -28.3 | 15.1 | 14.8 | 12.4 |
| shot 4 | 9.20-11.43 | -13.4 | -27.2 | -31.8 | -25.8 | 12.4 | 10.7 | 7.8 |
| shot 5 | 11.43-13.00 | -12.5 | -27.3 | -30.7 | -25.7 | 13.2 | 13.1 | 10.7 |
| shot 6 | 13.00-14.63 | -12.9 | -27.0 | -36.2 | -26.4 | 13.5 | 13.9 | 8.0 |
| shot 7 | 14.63-16.20 | -15.1 | -28.2 | -31.1 | -26.4 | 11.3 | 12.2 | 9.1 |
| shot 8 | 16.20-18.30 | -13.0 | -27.9 | -36.7 | -27.5 | 14.4 | 15.0 | 12.4 |
| shot 9 | 18.30-20.90 | -14.9 | -28.9 | -41.6 | -28.7 | 13.8 | 13.7 | 9.4 |
| shot 10 | 20.90-22.67 | -13.1 | -29.1 | -39.0 | -28.7 | 15.5 | 15.2 | 11.2 |
| shot 11 | 22.67-27.13 | -15.5 | -29.4 | -39.8 | -29.0 | 13.6 | 12.2 | 8.0 |
| shot 12 | 27.13-28.83 | -15.8 | -26.7 | -44.9 | -26.6 | 10.8 | 8.5 | 6.5 |
| shot 13 | 28.83-31.53 | -14.4 | -28.0 | -44.6 | -27.9 | 13.5 | 14.0 | 5.8 |
| shot 14 | 31.53-34.23 | -14.1 | -29.5 | -40.3 | -29.1 | 15.0 | 14.7 | 12.8 |
| shot 15 | 34.23-37.63 | -15.0 | -29.6 | -38.3 | -29.1 | 14.1 | 13.9 | 10.4 |
| shot 16 | 37.63-39.97 | -13.0 | -30.5 | -43.4 | -30.3 | 17.3 | 17.4 | 15.6 |
| shot 17 | 39.97-44.00 | -14.8 | -29.3 | -39.8 | -29.0 | 14.2 | 13.9 | 11.3 |
| shot 18 | 44.00-47.40 | -13.8 | -28.3 | -44.9 | -28.2 | 14.4 | 14.4 | 12.1 |
| shot 19 | 47.40-50.63 | -14.1 | -27.6 | -35.8 | -27.0 | 12.9 | 13.2 | 8.9 |
| shot 20 | 50.63-56.03 | -13.3 | -26.2 | -31.5 | -25.1 | 11.8 | 13.9 | 7.3 |

## Music map (the story score from music.py)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): night -14.5, ghost -14.0, morning -14.0, discovery -13.5, explain -14.5, room -15.5, yard -14.5, wail -13.5, storm -13.0. Applied section gains (dB): night -5.8, ghost -2.3, morning -8.1, discovery -11.3, explain -10.4, room -6.7, yard -7.9, wail -6.7, storm -6.9.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | night: Am drone, single bells; soft low hit under the second moan |
| 13.00 | 390 | ghost: tremolo cluster (the imagined ghost) |
| 14.60 | 438 | dawn: C major chord + bell on the cut to morning |
| 14.60 | 438 | morning walk: pentatonic plucks, brush offbeats, C - G - Am |
| 21.00 | 630 | discovery: ascending vibes, pad swell up to the flute |
| 28.80 | 864 | explanation: music-box tune, Am - C - F pad |
| 37.60 | 1128 | night room: low Am pad, slow vibes |
| 44.00 | 1320 | yard: sunny plucks in C |
| 47.40 | 1422 | wail: tremolo cluster, repeated high bell |
| 50.60 | 1518 | storm: urgent timpani/brush pulse; hits at the taut rope (53.0) and on the gust (54.45) |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | clips/crickets_forest.wav (bed, integrated) | Forest at night, crickets, cicadas and insects in the Sian Ka'an Biosphere Reserve by felix.blume [clip crickets_forest] (CC0) | -26 | -26.0 | -40.1 | +0.00 |
| 2 | 0.050 | 1.5 | clips/moan_low.wav | Halloween - Graveyard At Night Howling Wind.mp3 by mistersherlock [clip moan_low] (CC0) | -5 | -11.0 | -25.1 | -0.15 |
| 3 | 6.350 | 190.5 | foley/326460_creaking_floor_owi_wav_by_miekyj.mp3 | creaking floor OWI.wav by miekyj (CC0) | -8 | -14.0 | -28.1 | -0.30 |
| 4 | 9.200 | 276.0 | clips/moan_b.wav | window wind moans long.flac by TRP [clip moan_b] (CC0) | -5 | -11.0 | -25.1 | +0.15 |
| 5 | 10.200 | 306.0 | foley/320144_blanket_movement_6_by_owlstorm.mp3 | Blanket Movement 6 by OwlStorm (CC0) | -5 | -11.0 | -25.1 | -0.20 |
| 6 | 13.000 | 390.0 | clips/ghost.wav | Creepy Whoosh Subtle by SoundEffectsForAll [clip ghost] (CC0) | -8 | -14.0 | -28.1 | +0.00 |
| 7 | 14.500 | 435.0 | clips/village_day.wav (bed, integrated) | Village ambience rooster and light birds with wind .wav by The_Sound_Side [clip village_day] (CC0) | -27 | -27.0 | -41.1 | +0.00 |
| 8 | 14.620 | 438.6 | foley/219499_door_creak_wav_by_jarredgibb.mp3 | Door - Creak.wav by JarredGibb (CC0) | -6 | -12.0 | -26.1 | +0.10 |
| 9 | 14.800 | 444.0 | day/43382_rooster_chicken_calls_2_wav_by_agfx.mp3 | Rooster chicken calls_2.wav by AGFX (CC0) | -12 | -18.0 | -32.1 | +0.35 |
| 10 | 15.100 | 453.0 | clips/steps_a.wav | Gravel Footsteps 1 by simonjeffery13 [clip steps_a] (CC0) | -7 | -13.0 | -27.1 | -0.10 |
| 11 | 16.200 | 486.0 | clips/steps_b.wav | Gravel Footsteps 1 by simonjeffery13 [clip steps_b] (CC0) | -8 | -14.0 | -28.1 | +0.15 |
| 12 | 18.400 | 552.0 | clips/steps_c.wav | Gravel Footsteps 1 by simonjeffery13 [clip steps_c] (CC0) | -9 | -15.0 | -29.1 | +0.00 |
| 13 | 20.900 | 627.0 | clips/stream.wav (bed, integrated) | Stream River Water Up Close by jackthemurray [clip stream] (CC0) | -31 | -31.0 | -45.1 | +0.00 |
| 14 | 23.200 | 696.0 | clips/hum_a.wav | window wind moans long.flac by TRP [clip hum_a] (CC0) | -11 | -17.0 | -31.1 | +0.00 |
| 15 | 27.000 | 810.0 | clips/wind_bed.wav (bed, integrated) | Ambiance_Wind_Strong_Warehouse_Loop.wav by Nox_Sound [clip wind_bed] (CC0) | -30 | -30.0 | -44.1 | +0.00 |
| 16 | 34.200 | 1026.0 | clips/hum_b.wav | SCARY WIND.wav by beautifuldaymonster1968 [clip hum_b] (CC0) | -9 | -15.0 | -29.1 | +0.00 |
| 17 | 37.600 | 1128.0 | clips/crickets_porch.wav (bed, integrated) | Night Crickets Back Porch.aiff by hdfreema [clip crickets_porch] (CC0) | -26 | -26.0 | -40.1 | +0.00 |
| 18 | 38.000 | 1140.0 | clips/hum_a.wav | window wind moans long.flac by TRP [clip hum_a] (CC0) | -13 | -19.0 | -33.1 | +0.00 |
| 19 | 44.000 | 1320.0 | clips/village_day.wav (bed, integrated) | Village ambience rooster and light birds with wind .wav by The_Sound_Side [clip village_day] (CC0) | -28 | -28.0 | -42.1 | +0.00 |
| 20 | 47.300 | 1419.0 | clips/wind_bed.wav (bed, integrated) | Ambiance_Wind_Strong_Warehouse_Loop.wav by Nox_Sound [clip wind_bed] (CC0) | -24 | -24.0 | -38.1 | +0.00 |
| 21 | 47.400 | 1422.0 | clips/whistle.wav | FX_DOOR_NOISE_WHISTLING_LOOP.wav by Olichite [clip whistle] (CC0) | -8 | -14.0 | -28.1 | +0.00 |
| 22 | 50.900 | 1527.0 | foley/171149_sheep_3_mp3_by_esperar.mp3 | sheep 3.mp3 by esperar (CC0) | -7 | -13.0 | -27.1 | -0.25 |
| 23 | 51.900 | 1557.0 | clips/rope_creak.wav | hanging3.wav by jameswrowles [clip rope_creak] (CC0) | -7 | -13.0 | -27.1 | +0.00 |
| 24 | 52.400 | 1572.0 | foley/171151_sheep_2_mp3_by_esperar.mp3 | sheep 2.mp3 by esperar (CC0) | -8 | -14.0 | -28.1 | +0.30 |
| 25 | 53.000 | 1590.0 | foley/137711_rope_goes_tight_wav_by_dansotak.mp3 | ROPE_GOES_TIGHT.WAV by dansotak (CC0) | -6 | -12.0 | -26.1 | +0.00 |
| 26 | 54.450 | 1633.5 | clips/gust.wav | Strong Wind Recorded with Soundfield Microphone Manchester 2 by keirofinch [clip gust] (CC0) | -7 | -13.0 | -27.1 | +0.00 |
