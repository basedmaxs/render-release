# PLAN: "Langit desa sudah berubah" (id, 57.9 s voice, TOTAL 1758 f, 30 fps, SEMI ONE TAKE)

Timing: Whisper (GitHub run 50348055191), 153 words. Whisper echoed the end of the script prompt as 23 junk words at 0.0-0.46 s;
they were removed from words.json/phrases.json/match.md and "Langit" starts at 0.313 s (the first speech segment). Nothing else edited.
Pivot sentence (MECHANISM): "Ternyata, api raksasa ... menyedot oksigen ... tarikan angin" f1039-f1258. Payoff: last word "hitam." f1716.

## Places (need >= 6; plan has 6 places in 7 legs)
| # | place | what it is (built in code, PBR dirt / grass / planks / roof_tiles / plaster) | on screen |
|---|---|---|---|
| 1 | kampung | jalan tanah desa, rumah kayu panggung beratap genteng, jemuran, pohon pisang, tiang listrik, langit merah penuh asap | f0-228 (7.6 s) |
| 2 | hutan | tepi hutan di bukit: dinding api, kolom asap, ladang di bawahnya, angin membawa abu | f228-335 + f1035-1265 (10.1 s) |
| 3 | batas | batas kampung: pagar bambu, deretan rumput kering di depan rumah warga, warga di balik pagar | f335-620 (9.5 s) |
| 4 | parit | parit tanah dengan tanggul, warga di belakangnya, cahaya api di latar | f620-1035 (13.8 s) |
| 5 | semak | hamparan semak kering terbuka antara kampung dan hutan, jalan setapak | f1265-1490 (7.5 s) |
| 6 | abu | hamparan abu hitam, tunggul berasap, kampung utuh jauh di belakang | f1490-1758 (8.9 s) |

## Cast (one era: present day / Indonesia; no hoodie)
| id | role | wardrobe + wear | recognisable thing | colours |
|---|---|---|---|---|
| komandan | kepala regu pemadam | `firefighter`, badge | helm kuning + obor (hold) | oranye tua, kuning |
| anto | pemuda marah 1 | `adult`, hair spiky | topi cap krem | biru laut |
| joko | pemuda marah 2 | `adult`, bandana | bandana hitam | mustard |
| sari | ibu warga | `ibuHijab` | hijab krem + buntalan kain | teal |
| dika | anak sari | `siswaSD` | tas sekolah | hijau muda |
| pak-tani | warga tua | `farmer` | topi jerami + karung | coklat |

## Legs and beats (frames absolute; the lens follows ACTS, goes to the FRONT of a talker)
| leg | place | frames | light | what the camera follows | acts / talk |
|---|---|---|---|---|---|
| A | kampung | 0-228 | golden, sun low red, cover high | opens EWS/WS with sari + dika running across the street, then follows them (profile) | sari `carry` + dika `run` (f9-228); pak-tani pushes a cart; "berlarian" f169 |
| B | hutan | 228-335 | golden, darker | wide on the fire wall, pak-tani runs toward the lens ("dinding api" f231, "ratus meter" f274-283) | pak-tani `run`; embers and wind |
| C | batas | 335-620 | golden | komandan walks out with the torch (f389-445), lights the dry grass (f482-543), warga react behind the fence | komandan `walk` then offer + obor; sari, pak-tani shocked faces |
| D | parit | 620-1035 | golden | anto + joko grab komandan's collar (f661), front of anto/joko while they accuse (f747-861), komandan holds (f875-956), then he points warga behind the ditch (f966-1030) | anto/joko `walk` then talk windows; komandan talk f966-1030 |
| E | hutan | 1035-1265 | dusk, cover high, big smoke column | MECHANISM: wide of the giant fire pulling air in: dust, leaves and cloth blow TOWARD it; komandan's coat flaps toward the fire ("Ternyata," f1039, "tarikan angin" f1195) | air-flow streaks (MICRO_FLOW, no labels), komandan in foreground |
| F | semak | 1265-1490 | golden | the small fire runs AWAY from the village across the scrub, leaving black ground (f1270-1489); komandan watches from the path | komandan point / relieved face |
| G | abu | 1490-1758 | golden to grey | the wall of fire arrives at the ash (f1489-1567), finds no twig (f1574-1645), dies on "hitam." f1716; last frame: komandan and warga small, village whole | fire flares, shrinks, goes out |

Links (hidden by the camera; lint decides): A->B sky (tilt up, sky morphs), B->C whip, C->D trigger (tiang listrik pillar wipe), D->E sky (look up into the smoke column), E->F whip, F->G trigger (smoke pillar). Hard cuts: at most 5 (budget floor(58/10)), only on action.

Props: all from code: rumah kayu, pagar bambu, pohon pisang, tiang listrik, gerobak, karung, obor (3D held prop), parit + tanggul, semak, tunggul. World text: none. Sound: original synthesized (api, angin, langkah, teriakan jauh), music from tense to a held breath at the end.
