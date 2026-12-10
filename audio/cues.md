# Aroma Daun, Teriakan Minta Tolong - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 1,334,400 samples = 55.667 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 3.4 LU, max momentary -8.6 LUFS, max short-term -12.0 LUFS
- Stems: voice -14.1 LUFS, music -25.4 LUFS, sfx -39.4 LUFS (voice gain +2.45 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 1.28 dB, active (>0.1 dB) on 8.10 % of samples, >0.5 dB on 1.46 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         3.4 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -12.5 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-6) | 0.00-14.80 | -13.2 | -24.2 | -40.9 | -24.1 | 10.9 | 10.7 | 6.3 |
| reveal (7-8) | 14.80-22.10 | -15.5 | -27.0 | -44.7 | -26.9 | 11.4 | 10.9 | 8.3 |
| cell (9-10) | 22.10-27.93 | -14.0 | -25.5 | -34.4 | -25.0 | 11.1 | 10.8 | 7.1 |
| siren (11-12) | 27.93-34.13 | -13.4 | -24.4 | -41.8 | -24.3 | 10.9 | 11.5 | 6.8 |
| wind (13-14) | 34.13-38.20 | -14.2 | -25.5 | -40.4 | -25.4 | 11.2 | 12.5 | 8.7 |
| swarm (15-17) | 38.20-47.23 | -14.9 | -26.9 | -38.5 | -26.6 | 11.7 | 11.5 | 7.8 |
| payoff (18-19) | 47.23-55.67 | -14.9 | -26.4 | -40.5 | -26.2 | 11.3 | 12.9 | 7.1 |

## Music map (original score, D major pentatonic, 76 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, reveal -11.5, cell -11.5, siren -11.0, wind -11.5, swarm -12.0, payoff -11.5. Applied section gains (dB): hook -4.9, reveal -7.3, cell -7.5, siren -5.6, wind -6.1, swarm -8.5, payoff -9.1.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. 

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: warm pad D-A-Bm-G, plucked bass, sparse vibraphone from bar 2 |
| 14.80 | 444 | reveal: Bm-G-Bm-A, music box over the dark pad |
| 22.10 | 663 | cell: pulsing plucks (8ths) crescendo, soft timpani on the bar |
| 27.90 | 837 | siren: F#-Bm tension, two-tone alarm on the music box, glock run |
| 34.10 | 1023 | wind: D-G, vibraphone ascending arpeggio |
| 38.20 | 1146 | swarm: driving 16th plucks + timpani crescendo to the landing at 47.0 s |
| 47.23 | 1417 | payoff: warm D-A-G-D, vibraphone melody resolving to a D chord on 'sendiri.' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | ambience/269759_10am_calm_village_bokhoven_150405_0586_o.mp3 (bed, integrated) | 10am calm village Bokhoven 150405_0586.ogg by klankbeeld (CC BY 4.0) | -31 | -31.0 | -45.1 | +0.00 |
| 2 | 0.100 | 3.0 | steps/750797_gravel_footsteps_1_by_simonjeffery13.mp3 | Gravel Footsteps 1 by simonjeffery13 (CC0) | -17 | -23.0 | -37.1 | -0.20 |
| 3 | 3.000 | 90.0 | chew/412068_chewing_carrot_a_wav_by_inspectorj.mp3 | Chewing, Carrot, A.wav by InspectorJ (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.15 |
| 4 | 4.700 | 141.0 | chew/412068_chewing_carrot_a_wav_by_inspectorj.mp3 | Chewing, Carrot, A.wav by InspectorJ (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.15 |
| 5 | 6.300 | 189.0 | chew/412068_chewing_carrot_a_wav_by_inspectorj.mp3 | Chewing, Carrot, A.wav by InspectorJ (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.15 |
| 6 | 7.850 | 235.5 | steps/750797_gravel_footsteps_1_by_simonjeffery13.mp3 | Gravel Footsteps 1 by simonjeffery13 (CC0) | -18 | -24.0 | -38.1 | +0.10 |
| 7 | 9.050 | 271.5 | breath/151218_sniff_by_owlstorm.mp3 | Sniff by OwlStorm (CC0) | -13 | -19.0 | -33.1 | +0.00 |
| 8 | 14.680 | 440.4 | whoosh/73263_whoosh_soft_wav_by_junggle.mp3 | whoosh.soft.wav by junggle (CC BY 4.0) | -16 | -22.0 | -36.1 | +0.00 |
| 9 | 14.900 | 447.0 | steps/750797_gravel_footsteps_1_by_simonjeffery13.mp3 | Gravel Footsteps 1 by simonjeffery13 (CC0) | -18 | -24.0 | -38.1 | +0.25 |
| 10 | 21.980 | 659.4 | whoosh/73263_whoosh_soft_wav_by_junggle.mp3 | whoosh.soft.wav by junggle (CC BY 4.0) | -16 | -22.0 | -36.1 | +0.00 |
| 11 | 22.300 | 669.0 | chew/420463_crunch_munch_wav_by_daustin13.mp3 | crunch munch.WAV by daustin13 (CC0) | -12 | -18.0 | -32.1 | -0.20 |
| 12 | 23.050 | 691.5 | leaf_tear/469455_049_arbolsiendorasgado_002_wav_by_aabbcc.mp3 | 049_ArbolsiendoRasgado-002.wav by aabbccddee123 (CC0) | -8 | -14.0 | -28.1 | +0.00 |
| 13 | 24.900 | 747.0 | wind/414112_wind_whistle_by_felix_blume.mp3 (bed, integrated) | Wind whistle. by felix.blume (CC0) | -33 | -33.0 | -47.1 | +0.00 |
| 14 | 27.810 | 834.3 | whoosh/73263_whoosh_soft_wav_by_junggle.mp3 | whoosh.soft.wav by junggle (CC BY 4.0) | -16 | -22.0 | -36.1 | +0.00 |
| 15 | 28.400 | 852.0 | siren/469363_distant_ambulance_siren_by_brunoboselli.mp3 (bed, integrated) | Distant Ambulance Siren by brunoboselli (CC0) | -28 | -28.0 | -42.1 | +0.30 |
| 16 | 34.200 | 1026.0 | wind/351609_prairiesummer_ambience_wav_by_dsebeste.mp3 (bed, integrated) | PrairieSummer_ambience.wav by dsebeste (CC0) | -29 | -29.0 | -43.1 | +0.00 |
| 17 | 35.080 | 1052.4 | whoosh/73263_whoosh_soft_wav_by_junggle.mp3 | whoosh.soft.wav by junggle (CC BY 4.0) | -16 | -22.0 | -36.1 | +0.00 |
| 18 | 36.200 | 1086.0 | buzz/790282_bee_single_and_hive_real_field_audio_rec.mp3 (bed, integrated) | Bee Single and Hive Real Field-Audio Recording Sounds by DudeAwesome (CC BY 4.0) | -30 | -30.0 | -44.1 | -0.30 |
| 19 | 41.000 | 1230.0 | buzz/402003_wasps_and_bees_in_our_garden_by_straget.mp3 (bed, integrated) | Wasps and bees in our garden by straget (CC BY 4.0) | -25 | -25.0 | -39.1 | +0.20 |
| 20 | 47.000 | 1410.0 | hit/377303_deep_cinematic_impact_by_meijstroaudio.mp3 | Deep Cinematic Impact by MeijstroAudio (CC BY 4.0) | -14 | -20.0 | -34.1 | +0.00 |
| 21 | 47.110 | 1413.3 | whoosh/73263_whoosh_soft_wav_by_junggle.mp3 | whoosh.soft.wav by junggle (CC BY 4.0) | -16 | -22.0 | -36.1 | +0.00 |
| 22 | 54.460 | 1633.8 | hit/408141_cinematic_low_pitch_impact_by_jofae.mp3 | Cinematic Low Pitch Impact by Jofae (CC0) | -10 | -16.0 | -30.1 | +0.00 |
