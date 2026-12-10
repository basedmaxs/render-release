# The Bridge That Fell for a Song - soundtrack cue sheet

Music: synthesized (`instruments.py` / `music.py`). SFX: recorded Freesound files placed by `sfx.py` (credits: `SFX_CREDITS.txt`).
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-2.0 dBTP**, LRA 2.7 LU, max momentary -9.5 LUFS, max short-term -11.6 LUFS
- Stems: voice -14.1 LUFS, music -28.8 LUFS, sfx -39.2 LUFS (voice gain +2.16 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -2.0 dBTP): max gain reduction 0.58 dB, active (>0.1 dB) on 2.56 % of samples, >0.5 dB on 0.10 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.2 LUFS
  Loudness range:
    LRA:         2.7 LU
    Threshold: -34.2 LUFS
    LRA low:   -15.4 LUFS
    LRA high:  -12.7 LUFS
  True peak:
    Peak:       -2.0 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-2.70 | -14.9 | -28.7 | -30.5 | -27.4 | 12.5 | 12.3 | 7.5 |
| shot 2 | 2.70-4.20 | -13.5 | -29.0 | -43.8 | -28.8 | 15.3 | 15.7 | 13.7 |
| shot 3 | 4.20-5.60 | -14.3 | -29.0 | -35.7 | -28.2 | 13.8 | 14.3 | 10.6 |
| shot 4 | 5.60-8.10 | -14.3 | -29.5 | -39.8 | -29.1 | 14.9 | 14.0 | 12.8 |
| shot 5 | 8.10-9.33 | -15.3 | -27.7 | -45.4 | -27.7 | 12.4 | 13.6 | 11.2 |
| shot 6 | 9.33-12.33 | -13.5 | -29.6 | -38.9 | -29.1 | 15.6 | 15.2 | 12.6 |
| shot 7 | 12.33-14.43 | -14.7 | -28.5 | -40.7 | -28.3 | 13.5 | 13.5 | 9.6 |
| shot 8 | 14.43-17.43 | -14.9 | -28.8 | -45.0 | -28.7 | 13.8 | 12.8 | 10.7 |
| shot 9 | 17.43-18.63 | -12.8 | -28.4 | -38.1 | -28.3 | 15.5 | 16.7 | 15.1 |
| shot 10 | 18.63-22.63 | -14.1 | -27.5 | -40.9 | -27.4 | 13.3 | 12.8 | 10.7 |
| shot 11 | 22.63-24.77 | -11.5 | -28.1 | -38.7 | -27.7 | 16.2 | 16.7 | 12.6 |
| shot 12 | 24.77-26.80 | -11.6 | -27.9 | -41.7 | -27.7 | 16.1 | 15.9 | 12.5 |
| shot 13 | 26.80-30.47 | -16.0 | -28.8 | -41.6 | -28.5 | 12.5 | 13.4 | 7.5 |
| shot 14 | 30.47-33.33 | -14.3 | -29.3 | -37.7 | -28.7 | 14.4 | 14.3 | 11.5 |
| shot 15 | 33.33-34.60 | -13.9 | -30.6 | -39.0 | -30.1 | 16.1 | 13.4 | 8.1 |
| shot 16 | 34.60-37.10 | -14.6 | -27.6 | -40.7 | -27.4 | 12.8 | 13.5 | 10.7 |
| shot 17 | 37.10-39.80 | -15.1 | -30.1 | -38.6 | -29.5 | 14.4 | 14.7 | 12.4 |
| shot 18 | 39.80-41.90 | -13.0 | -31.0 | -44.4 | -30.8 | 17.8 | 18.9 | 14.3 |
| shot 19 | 41.90-43.20 | -15.4 | -30.3 | -40.4 | -29.9 | 14.5 | 14.6 | 11.7 |
| shot 20 | 43.20-45.93 | -14.6 | -31.7 | -37.0 | -30.6 | 16.0 | 15.3 | 12.3 |
| shot 21 | 45.93-47.83 | -13.1 | -28.9 | -47.5 | -28.9 | 15.8 | 16.6 | 12.2 |
| shot 22 | 47.83-49.20 | -12.9 | -28.2 | -45.3 | -28.2 | 15.2 | 15.3 | 13.8 |
| shot 23 | 49.20-52.30 | -15.1 | -27.7 | -42.3 | -27.6 | 12.4 | 13.9 | 11.0 |

## Music map (the story score from music.py)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): pagi -14.5, wabah -15.0, terang -14.0, cara -15.5, hangat -14.5. Applied section gains (dB): pagi -5.5, wabah -1.4, terang -7.1, cara -6.0, hangat -6.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | pagi: pluck arpeggios D-Bm-G-A, soft pad from bar 2, sparse glockenspiel |
| 17.43 | 523 | wabah: Dm-Bb-Gm-A7, warm-less pad, soft timpani, slow low plucks |
| 26.80 | 804 | terang: G-A-Bm-A, rising vibes line, brighter plucks |
| 34.60 | 1038 | cara: music box + vibes, ticking triangle, Em-A-D-Bm |
| 45.93 | 1378 | hangat: D-G-A pluck, then a held D major chord with glockenspiel on the last word |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | ambience/458113_countryside_by_brunoboselli.mp3 (bed, integrated) | Countryside by brunoboselli (CC0) | -31 | -31.0 | -45.1 | +0.00 |
| 2 | 1.450 | 43.5 | foley/82722_digging_wav_by_prozaciswack.mp3 | Digging.wav by prozaciswack (CC0) | -9 | -15.0 | -29.1 | +0.00 |
| 3 | 4.550 | 136.5 | foley/207142_mudsquelch_wav_by_ahill86.mp3 | MudSquelch.wav by ahill86 (CC0) | -12 | -18.0 | -32.1 | -0.20 |
| 4 | 6.400 | 192.0 | foley/207142_mudsquelch_wav_by_ahill86.mp3 | MudSquelch.wav by ahill86 (CC0) | -14 | -20.0 | -34.1 | -0.30 |
| 5 | 10.400 | 312.0 | shovel dig soil | Digging1.wav by cameronmusic (CC BY 3.0) | -12 | -18.0 | -32.1 | -0.20 |
| 6 | 11.500 | 345.0 | water pouring watering can | Pouring Tea into a cup in Morocco by florianreichelt (CC0) | -17 | -23.0 | -37.1 | +0.00 |
| 7 | 17.300 | 519.0 | soft whoosh transition | Whoosh stereo light (transition) by xkeril (CC0) | -15 | -21.0 | -35.1 | +0.00 |
| 8 | 18.500 | 555.0 | wind desolate field (bed, integrated) | Dark-Wind by CosmicEmbers (CC BY 3.0) | -30 | -30.0 | -44.1 | +0.00 |
| 9 | 19.000 | 570.0 | insect swarm buzzing (bed, integrated) | Wasps and bees in our garden by straget (CC BY 4.0) | -28 | -28.0 | -42.1 | +0.00 |
| 10 | 25.200 | 756.0 | dry leaves rustle | DryLeavesWalk.wav by HerbertBoland (CC BY 4.0) | -15 | -21.0 | -35.1 | +0.00 |
| 11 | 26.800 | 804.0 | ambience/458113_countryside_by_brunoboselli.mp3 (bed, integrated) | Countryside by brunoboselli (CC0) | -31 | -31.0 | -45.1 | +0.00 |
| 12 | 31.650 | 949.5 | foley/207142_mudsquelch_wav_by_ahill86.mp3 | MudSquelch.wav by ahill86 (CC0) | -11 | -17.0 | -31.1 | +0.00 |
| 13 | 33.400 | 1002.0 | magic chime sparkle | Wind Chimes, A.wav by InspectorJ (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.00 |
| 14 | 34.500 | 1035.0 | soft whoosh transition | Long, airy whoosh by mokasza (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.00 |
| 15 | 35.200 | 1056.0 | magic chime sparkle | Ambience, Wind Chimes, A.wav by InspectorJ (CC BY 4.0) | -19 | -25.0 | -39.1 | +0.00 |
| 16 | 38.000 | 1140.0 | foley/376809_muddy_and_wet_footsteps_wav_by_alex_hear.mp3 | MUDDY AND WET FOOTSTEPS.wav by Alex_hears_things (CC0) | -17 | -23.0 | -37.1 | +0.00 |
| 17 | 39.700 | 1191.0 | soft whoosh transition | Whoosh stereo light (transition) by xkeril (CC0) | -17 | -23.0 | -37.1 | +0.00 |
| 18 | 40.000 | 1200.0 | single fly buzzing (bed, integrated) | Journey To The Interweb by Aemyn (CC0) | -27 | -27.0 | -41.1 | +0.00 |
| 19 | 42.300 | 1269.0 | soft whoosh transition | Long, airy whoosh by mokasza (CC BY 4.0) | -19 | -25.0 | -39.1 | +0.30 |
| 20 | 44.700 | 1341.0 | foley/412068_chewing_carrot_a_wav_by_inspectorj.mp3 | Chewing, Carrot, A.wav by InspectorJ (CC BY 4.0) | -17 | -23.0 | -37.1 | +0.00 |
| 21 | 45.900 | 1377.0 | ambience/458113_countryside_by_brunoboselli.mp3 (bed, integrated) | Countryside by brunoboselli (CC0) | -32 | -32.0 | -46.1 | +0.00 |
| 22 | 51.000 | 1530.0 | soft bell chime | Notification Chime by hykenfreak (CC BY 4.0) | -19 | -25.0 | -39.1 | +0.00 |
