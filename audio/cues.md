# The Bridge That Fell for a Song - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 3.1 LU, max momentary -10.1 LUFS, max short-term -12.1 LUFS
- Stems: voice -14.1 LUFS, music -28.0 LUFS, sfx -35.5 LUFS (voice gain +2.54 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.01 dB, active (>0.1 dB) on 5.06 % of samples, >0.5 dB on 0.67 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         3.1 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -12.6 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-2.90 | -13.1 | -27.8 | -29.5 | -26.1 | 13.0 | 12.9 | 10.8 |
| shot 2 | 2.90-6.07 | -13.8 | -27.0 | -35.1 | -26.6 | 12.8 | 13.0 | 10.4 |
| shot 3 | 6.07-10.20 | -14.7 | -27.9 | -42.7 | -27.8 | 13.0 | 13.5 | 8.7 |
| shot 4 | 10.20-13.90 | -13.4 | -30.9 | -38.2 | -30.1 | 16.7 | 16.2 | 14.5 |
| shot 5 | 13.90-18.07 | -15.1 | -29.5 | -38.8 | -29.0 | 13.8 | 13.4 | 9.1 |
| shot 6 | 18.07-19.93 | -14.0 | -28.9 | -38.5 | -28.5 | 14.5 | 14.9 | 9.9 |
| shot 7 | 19.93-23.20 | -14.0 | -28.0 | -37.2 | -27.6 | 13.6 | 13.8 | 11.6 |
| shot 8 | 23.20-25.53 | -13.4 | -29.0 | -40.4 | -28.7 | 15.3 | 15.1 | 12.9 |
| shot 9 | 25.53-28.50 | -14.0 | -27.6 | -34.3 | -26.8 | 12.8 | 11.9 | 10.0 |
| shot 10 | 28.50-29.70 | -17.0 | -26.6 | -36.4 | -26.2 | 9.2 | 8.8 | 4.4 |
| shot 11 | 29.70-33.20 | -14.3 | -28.3 | -40.6 | -28.1 | 13.9 | 13.4 | 11.4 |
| shot 12 | 33.20-36.63 | -17.3 | -28.6 | -39.1 | -28.2 | 10.9 | 10.5 | 8.1 |
| shot 13 | 36.63-39.30 | -13.4 | -28.8 | -43.1 | -28.7 | 15.4 | 15.9 | 11.2 |
| shot 14 | 39.30-42.27 | -13.1 | -28.6 | -36.9 | -28.0 | 14.9 | 15.0 | 12.2 |
| shot 15 | 42.27-46.30 | -13.8 | -29.0 | -34.9 | -28.7 | 15.0 | 14.8 | 11.3 |
| shot 16 | 46.30-49.33 | -12.0 | -28.0 | -27.7 | -26.4 | 14.4 | 14.5 | 11.1 |
| shot 17 | 49.33-52.87 | -14.0 | -25.0 | -38.8 | -24.8 | 10.9 | 13.5 | 9.9 |

## Music map (the story score from music.py)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): yard -13.5, fire -14.5, reveal -14.0, payoff -13.5. Applied section gains (dB): yard -7.7, fire -7.7, reveal -9.0, payoff -7.7.

Rides (music only, dB): 18.00-18.60 s +1.5 - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | yard: G pad + plucked pentatonic eighths |
| 9.50 | 285 | fire: E minor pad, sparse low plucks, timpani at 18.05 and 28.45 |
| 29.70 | 891 | reveal: D lydian music-box 16ths + vibes |
| 44.50 | 1335 | payoff: G major rising pluck line, vibes chord on the last word |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb2/184870_bird_chirps5_wav_by_keweldog.mp3 (bed, integrated) | bird chirps5.wav by keweldog (CC0) | -28 | -28.0 | -42.1 | +0.00 |
| 2 | 0.400 | 12.0 | chop/421929_chopping_wood_02_by_micahlg.mp3 | Chopping wood 02 by micahlg (CC0) | -9 | -15.0 | -29.1 | -0.10 |
| 3 | 1.100 | 33.0 | chop/421929_chopping_wood_02_by_micahlg.mp3 | Chopping wood 02 by micahlg (CC0) | -9 | -15.0 | -29.1 | -0.10 |
| 4 | 1.800 | 54.0 | chop/421929_chopping_wood_02_by_micahlg.mp3 | Chopping wood 02 by micahlg (CC0) | -9 | -15.0 | -29.1 | -0.10 |
| 5 | 2.500 | 75.0 | chop/421929_chopping_wood_02_by_micahlg.mp3 | Chopping wood 02 by micahlg (CC0) | -9 | -15.0 | -29.1 | -0.10 |
| 6 | 3.400 | 102.0 | breath/271245_gasp_male_by_bertiehs.mp3 | Gasp Male by bertiehs (CC0) | -13 | -19.0 | -33.1 | -0.20 |
| 7 | 5.200 | 156.0 | chop/421929_chopping_wood_02_by_micahlg.mp3 | Chopping wood 02 by micahlg (CC0) | -12 | -18.0 | -32.1 | -0.10 |
| 8 | 6.000 | 180.0 | amb2/184870_bird_chirps5_wav_by_keweldog.mp3 (bed, integrated) | bird chirps5.wav by keweldog (CC0) | -29 | -29.0 | -43.1 | +0.00 |
| 9 | 10.200 | 306.0 | fire/40699_campfire_wav_by_spandau.mp3 (bed, integrated) | campfire.wav by Spandau (CC0) | -26 | -26.0 | -40.1 | +0.00 |
| 10 | 11.000 | 330.0 | fire/563765_fire_auto_car_on_fire_by_florianreichelt.mp3 | Fire Auto - car on fire by florianreichelt (CC0) | -17 | -23.0 | -37.1 | +0.20 |
| 11 | 13.900 | 417.0 | fire/563765_fire_auto_car_on_fire_by_florianreichelt.mp3 (bed, integrated) | Fire Auto - car on fire by florianreichelt (CC0) | -31 | -31.0 | -45.1 | +0.00 |
| 12 | 17.950 | 538.5 | breath/271245_gasp_male_by_bertiehs.mp3 | Gasp Male by bertiehs (CC0) | -11 | -17.0 | -31.1 | +0.00 |
| 13 | 26.700 | 801.0 | scrape/417537_scratching_with_fingernails_by_danthaiwa.mp3 | Scratching with Fingernails by danthaiwang (CC0) | -12 | -18.0 | -32.1 | +0.10 |
| 14 | 27.700 | 831.0 | scrape/417537_scratching_with_fingernails_by_danthaiwa.mp3 | Scratching with Fingernails by danthaiwang (CC0) | -13 | -19.0 | -33.1 | +0.10 |
| 15 | 28.300 | 849.0 | boom/177242_cinematic_impact_by_deleted_user_3277771.mp3 | Cinematic Impact by deleted_user_3277771 (CC0) | -15 | -21.0 | -35.1 | +0.00 |
| 16 | 29.450 | 883.5 | whoosh/701104_whoosh_stereo_light_transition_by_xkeril.mp3 | Whoosh stereo light (transition) by xkeril (CC0) | -19 | -25.0 | -39.1 | +0.00 |
| 17 | 29.900 | 897.0 | sting/211624_magic_wand_glitter_by_qubodup.mp3 | Magic Wand Glitter by qubodup (CC0) | -17 | -23.0 | -37.1 | +0.20 |
| 18 | 33.200 | 996.0 | bug/380769_bs_swarm_of_roaches_wav_by_szczur_banshe.mp3 (bed, integrated) | BS _Swarm of roaches.wav by szczur_banshee (CC0) | -25 | -25.0 | -39.1 | +0.00 |
| 19 | 36.500 | 1095.0 | whoosh/701104_whoosh_stereo_light_transition_by_xkeril.mp3 | Whoosh stereo light (transition) by xkeril (CC0) | -20 | -26.0 | -40.1 | +0.00 |
| 20 | 39.300 | 1179.0 | rain2/237729_rain_calm_trim.mp3 (bed, integrated) | Rain and Thunder 4 by FlatHill (trimmed 24.5-30 s) (CC0) | -23 | -23.0 | -37.1 | +0.00 |
| 21 | 42.400 | 1272.0 | glass/416288_empty_beer_bottles_clinking_clanking_wav.mp3 | Empty Beer Bottles Clinking, Clanking.wav by Fugeni (CC0) | -11 | -17.0 | -31.1 | -0.30 |
| 22 | 42.950 | 1288.5 | whoosh/701104_whoosh_stereo_light_transition_by_xkeril.mp3 | Whoosh stereo light (transition) by xkeril (CC0) | -20 | -26.0 | -40.1 | +0.00 |
| 23 | 47.000 | 1410.0 | stake/54850_rubber_metal_wood_impact_collision_bang_.mp3 | Rubber Metal Wood Impact Collision Bang by qubodup (CC0) | -8 | -14.0 | -28.1 | +0.00 |
| 24 | 47.850 | 1435.5 | stake/54850_rubber_metal_wood_impact_collision_bang_.mp3 | Rubber Metal Wood Impact Collision Bang by qubodup (CC0) | -8 | -14.0 | -28.1 | +0.00 |
| 25 | 48.700 | 1461.0 | stake/54850_rubber_metal_wood_impact_collision_bang_.mp3 | Rubber Metal Wood Impact Collision Bang by qubodup (CC0) | -7 | -13.0 | -27.1 | +0.00 |
| 26 | 49.200 | 1476.0 | amb2/184870_bird_chirps5_wav_by_keweldog.mp3 (bed, integrated) | bird chirps5.wav by keweldog (CC0) | -29 | -29.0 | -43.1 | +0.00 |
| 27 | 50.300 | 1509.0 | goat/171149_sheep_3_mp3_by_esperar.mp3 | sheep 3.mp3 by esperar (CC0) | -16 | -22.0 | -36.1 | +0.40 |
| 28 | 51.500 | 1545.0 | sting/399294_synth_sparkle_by_komit_wav.mp3 | Synth Sparkle by komit.wav (CC0) | -16 | -22.0 | -36.1 | +0.00 |
