# The Bridge That Fell for a Song - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.6 LU, max momentary -10.1 LUFS, max short-term -12.3 LUFS
- Stems: voice -14.2 LUFS, music -28.2 LUFS, sfx -37.6 LUFS (voice gain +1.98 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 0.66 dB, active (>0.1 dB) on 3.18 % of samples, >0.5 dB on 0.15 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.2 LUFS
  Loudness range:
    LRA:         2.6 LU
    Threshold: -34.1 LUFS
    LRA low:   -15.4 LUFS
    LRA high:  -12.8 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-2.07 | -14.0 | -29.6 | -40.3 | -29.2 | 15.3 | 16.7 | 10.7 |
| shot 2 | 2.07-5.10 | -13.6 | -28.1 | -37.5 | -27.6 | 14.1 | 13.5 | 11.3 |
| shot 3 | 5.10-7.27 | -12.9 | -27.2 | -37.6 | -26.8 | 13.9 | 14.0 | 11.8 |
| shot 4 | 7.27-9.53 | -16.0 | -27.1 | -37.4 | -26.8 | 10.8 | 11.3 | 10.2 |
| shot 5 | 9.53-11.73 | -12.9 | -29.2 | -39.6 | -28.8 | 15.9 | 15.9 | 13.2 |
| shot 6 | 11.73-14.67 | -13.7 | -26.7 | -36.1 | -26.3 | 12.6 | 12.7 | 10.4 |
| shot 7 | 14.67-16.87 | -13.9 | -29.0 | -34.5 | -28.0 | 14.2 | 12.8 | 11.6 |
| shot 8 | 16.87-19.33 | -14.4 | -29.7 | -37.6 | -29.2 | 14.9 | 15.3 | 12.3 |
| shot 9 | 19.33-21.60 | -14.4 | -32.2 | - | -32.2 | 17.8 | 18.2 | 12.3 |
| shot 10 | 21.60-23.00 | -16.7 | -29.9 | -29.2 | -28.3 | 11.7 | 13.6 | 8.6 |
| shot 11 | 23.00-24.27 | -18.5 | -33.6 | -38.2 | -32.4 | 13.9 | 15.5 | 12.3 |
| shot 12 | 24.27-27.60 | -14.2 | -30.8 | -41.7 | -30.4 | 16.2 | 15.8 | 9.9 |
| shot 13 | 27.60-31.33 | -15.6 | -28.8 | -37.8 | -28.3 | 12.7 | 13.2 | 8.2 |
| shot 14 | 31.33-35.60 | -14.6 | -27.9 | -40.6 | -27.7 | 13.0 | 12.8 | 10.4 |
| shot 15 | 35.60-37.67 | -13.1 | -29.4 | -34.5 | -28.2 | 15.1 | 15.1 | 11.7 |
| shot 16 | 37.67-41.67 | -14.2 | -27.4 | -37.4 | -26.9 | 12.8 | 12.7 | 9.1 |
| shot 17 | 41.67-43.93 | -13.0 | -26.3 | -40.2 | -26.6 | 13.7 | 13.8 | 11.4 |
| shot 18 | 43.93-46.67 | -13.1 | -26.3 | -41.5 | -26.2 | 13.1 | 12.7 | 10.1 |
| shot 19 | 46.67-50.20 | -13.0 | -28.0 | -41.7 | -27.9 | 14.9 | 14.6 | 13.3 |

## Music map (the story score from music.py)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): mesin -14.0, legenda -13.0, cibir -15.0, pivot -15.5, mekanisme -14.0, ancaman -14.0, resolusi -13.5. Applied section gains (dB): mesin -7.9, legenda -5.6, cibir -4.0, pivot -10.5, mekanisme -7.0, ancaman -5.9, resolusi -7.3.

Rides (music only, dB): 23.35-24.05 s -2.5, 48.20-49.00 s -2.5 - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | mesin: dengung diesel + marimba |
| 5.20 | 156 | lonceng di Pak Darso |
| 11.73 | 352 | legenda: gugus minor kedua |
| 14.67 | 440 | cibir: pizzikato menyindir |
| 19.33 | 580 | pivot: hening, lonceng |
| 22.20 | 666 | pad naik di bukan hantu |
| 24.27 | 728 | mekanisme: arpeggio air naik |
| 35.60 | 1068 | ancaman: detak jantung |
| 41.67 | 1250 | resolusi: akord mayor hangat |
| 48.20 | 1446 | akord akhir di melanggarnya |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.2 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | engine/187564_truck_engine_idle_loops_flac_by_qubodup.mp3 (bed, integrated) | Truck Engine Idle Loops.flac by qubodup (CC0) | -27 | -27.0 | -41.2 | +0.00 |
| 2 | 1.700 | 51.0 | engine/462878_back_hoe_tractor_wav_by_drdufus.mp3 | Back Hoe Tractor.wav by DrDufus (CC0) | -17 | -23.0 | -37.2 | -0.30 |
| 3 | 5.350 | 160.5 | steps/352870_footsteps_dirt_gravel_by_potatokingxii.mp3 | Footsteps Dirt Gravel by PotatokingXII (CC0) | -15 | -21.0 | -35.2 | +0.10 |
| 4 | 8.150 | 244.5 | synth/drip.wav | tetes air (sintesis) (CC0 (buatan sendiri)) | -13 | -19.0 | -33.2 | +0.00 |
| 5 | 9.600 | 288.0 | synth/wind_soft.wav (bed, integrated) | angin lembut (sintesis) (CC0 (buatan sendiri)) | -31 | -31.0 | -45.2 | +0.00 |
| 6 | 11.630 | 348.9 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 7 | 11.730 | 351.9 | spooky/397091_soft_tonal_wind_01_by_janbezouska.mp3 (bed, integrated) | Soft Tonal Wind_01 by janbezouska (CC0) | -25 | -25.0 | -39.2 | +0.00 |
| 8 | 13.550 | 406.5 | spooky/194364_thunder_clap_owb_ky_441x16_wav_by_dave_w.mp3 | Thunder Clap OWB KY 441x16.wav by Dave Welsh (CC0) | -12 | -18.0 | -32.2 | +0.00 |
| 9 | 16.850 | 505.5 | paper/632220_paper_thin_tracing_blueprint_rustle_wav_.mp3 | paper, thin, tracing, blueprint, rustle.wav by golovlev.sound (CC0) | -14 | -20.0 | -34.2 | +0.20 |
| 10 | 22.450 | 673.5 | pop/245646_cartoon_pop_distorted_by_unfa.mp3 | Cartoon Pop (Distorted) by unfa (CC0) | -9 | -15.0 | -29.2 | +0.00 |
| 11 | 22.900 | 687.0 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 12 | 23.100 | 693.0 | synth/wind_dry.wav (bed, integrated) | angin kering (sintesis) (CC0 (buatan sendiri)) | -26 | -26.0 | -40.2 | +0.00 |
| 13 | 24.170 | 725.1 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 14 | 24.270 | 728.1 | cicada/645936_cicadas_loop_by_patrick_corra.mp3 (bed, integrated) | Cicadas loop by Patrick_Corra (CC0) | -29 | -29.0 | -43.2 | +0.00 |
| 15 | 27.500 | 825.0 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 16 | 27.700 | 831.0 | water/433589_stream_river_water_up_close_by_jackthemu.mp3 (bed, integrated) | Stream River Water Up Close by jackthemurray (CC0) | -27 | -27.0 | -41.2 | +0.00 |
| 17 | 28.300 | 849.0 | water/552485_water_flowing_into_underground_sinkhole_.mp3 | Water Flowing into Underground Sinkhole by hinchinbrook (CC0) | -19 | -25.0 | -39.2 | -0.20 |
| 18 | 35.500 | 1065.0 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 19 | 35.600 | 1068.0 | engine/462878_back_hoe_tractor_wav_by_drdufus.mp3 | Back Hoe Tractor.wav by DrDufus (CC0) | -15 | -21.0 | -35.2 | -0.30 |
| 20 | 36.550 | 1096.5 | synth/creak.wav | derit kayu (sintesis) (CC0 (buatan sendiri)) | -14 | -20.0 | -34.2 | +0.00 |
| 21 | 37.570 | 1127.1 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 22 | 37.800 | 1134.0 | bucket/491705_wooden_crank_handle_with_rope_winding_wa.mp3 | Wooden Crank, Handle with rope, winding.wav by aUREa (CC0) | -17 | -23.0 | -37.2 | +0.10 |
| 23 | 38.900 | 1167.0 | synth/wind_dry.wav (bed, integrated) | angin kering (sintesis) (CC0 (buatan sendiri)) | -24 | -24.0 | -38.2 | +0.00 |
| 24 | 41.570 | 1247.1 | whoosh/71852_digital_whoosh_soft_wav_by_ludvique.mp3 | digital_whoosh_soft.wav by ludvique (CC0) | -18 | -24.0 | -38.2 | +0.00 |
| 25 | 41.670 | 1250.1 | synth/birds.wav (bed, integrated) | kicau burung sore (sintesis) (CC0 (buatan sendiri)) | -28 | -28.0 | -42.2 | +0.00 |
