# PLAN: "Kayu yang Sengaja Ditenggelamkan" (kayu-rendam)

Voice: voice.mp3 (55.66 s, Whisper OK, 150 words, lang id). TOTAL = 1692 frames (56.4 s, 0.7 s tail after the last word).
Style: SEMI ONE TAKE (default). Need >= 6 places for 55.7 s; plan has 7, each >= 3 s.

## Places (legs)
| # | place | frames | s | words | what happens | link to next | light |
|---|---|---|---|---|---|---|---|
| 1 | tepi sungai (riverbank, footpath, bamboo) | f0-105 | 3.5 | Hendra tidak mampu lagi menahan emosinya di tepi sungai | Hendra stomps, fists clenched, face shows anger (mid-action at frame 0) | whip | day, low sun |
| 2 | gudang kayu (timber yard) | f105-258 | 5.1 | Kakaknya baru saja berutang ... perahu nelayan | Kakak signs a debt note for the seller; dozens of teak logs stacked behind; workers roll logs | trigger | day |
| 3 | dermaga sungai keruh (muddy river jetty + raft) | f258-621 | 12.1 | Anehnya ... membusuk di dalam air | Kuli tie stones to logs, lower them into brown water; logs vanish; time passes (TIMELAPSE: sun arc, water level); Hendra accuses Kakak, Kakak silent | whip (follows the pointing arm) | day -> overcast |
| 4 | kampung nelayan (fishing village shore, neighbour's old boat) | f621-855 | 7.8 | Namun ... tiga tahun | Kakak points; camera follows arm to the old rotten boat; Tetangga pokes hull, powder of sawdust falls, borer holes; counter "3 tahun" | trigger (pillar wipe: mood change) | grey overcast |
| 5 | dasar sungai (riverbed cross-section: water column, mud, logs) | f855-1320 | 15.5 | Ternyata ... jamur pelapuk | MECHANISM. Mud + bacteria wash the logs; sap, starch, sugar stream out of the pores (MICRO_FLOW); sweet = beetle and fungus food (HIGHLIGHT, beetle shown fleeing the logs) | sky (lens up through the water surface into sun, sky morph) | murky blue-green |
| 6 | galangan perahu (boatyard in sun, drying rack) | f1320-1562 | 8.1 | Saat diangkat ... tidak mudah retak | Kuli lift logs out of the river, rack in sun (TIMELAPSE drying); Kakak planes a hull plank, a beetle walks off it; hammer hit leaves no crack | whip | bright day |
| 7 | laut lepas (open sea, day, big swells) | f1562-1692 | 4.3 | dan sanggup ... puluhan tahun | the finished boat takes the waves, Hendra and Kakak aboard; payoff lands on "tahun" (f1650); hold ~0.6 s after | (end) | golden |

Place source: 1, 2, 3, 4, 6 = own sets from code (PBR `planks`, `dirt`, `grass`, `plaster`, `metal_plate`; river/jetty/boat props from kit objects in code); 5 = own set (mud ground `dirt`, translucent water slabs, bubbles, sparkle particles); 7 = based on `stormSea` swells + foam, daylight palette, own boat.
Seconds on screen: 3.5 / 5.1 / 12.1 / 7.8 / 15.5 / 8.1 / 4.3 -> every place >= 3 s.

## Cast (all present-day Indonesia, one era, `engine/wardrobe.ts`)
| id | role | wardrobe + wear | the one thing you recognise | body colour |
|---|---|---|---|---|
| hendra | the younger brother, hot-tempered | `adult` + spiky hair, red headband (`bandana`) | red headband | red `#d9443a` |
| kakak | older brother, calm, never explains | `farmer` + straw hat, towel on shoulder, no pitchfork (holds a rope / note) | straw hat | teal `#2f7d6b` |
| penjual | timber seller | `adult` + `peci`, glasses | peci | mustard `#c9a227` |
| kuli | worker (jetty, yard, boatyard), 1 figure reused | `worker` + `bandana`, no hardhat | orange wrap | orange `#f08a2c` |
| tetangga | neighbour with the old boat | `adult` + `cap`, sad face | blue cap | blue `#3b7fd6` |
Same clothes in every leg; two people in one frame never share a colour.

## Beats and acts (what the camera follows; every character ACTS)
| leg | camera follows | who talks (voice is narration: nobody talks on screen; faces carry it) | acts |
|---|---|---|---|
| 1 | open WS mid-action, Hendra in the foreground, fists | none (FACETALK not needed) | hendra `run`/stomp toward the water, then `turns` to the lens at "emosinya" (f52) |
| 2 | WS yard, glide to kakak, INSERT debt note at "berutang" (f115), INSERT log pile at "puluhan batang" (f169) | none | kakak signs (pose `offer`), penjual `carry` a log; kuli `push` logs |
| 3 | INSERT stone tied on a log (f331), follow log down into water (f365-f433), MCU Hendra at "menuduh" (f497), WS jetty | none | kuli `carry` + `throw` stone-log; hendra `armsUp`/`point` at kakak; kakak `idle` + shake of the head |
| 4 | follow kakak's pointing arm (f691), reveal old boat (f702), INSERT hull holes at "keropos" (f760), counter 3 at "tiga" (f837) | none | kakak `point`; tetangga `hammer`/poke at the plank (powder falls) |
| 5 | EWS underwater at "Ternyata" (f854), push-in on a log at "bakteri" (f908), MICRO_FLOW sap/starch/sugar at f1084/f1103/f1125, beetle + fungus HIGHLIGHT at "kumbang" f1259 / "jamur" f1292 | none | no people: bacteria sparkles, sugar streams, beetle |
| 6 | lens up to the sky at "Saat diangkat" (f1326), kuli lift logs, rack, TIMELAPSE at "dikeringkan" (f1353), hull INSERT at "lambung perahu" f1478, hammer hit at "retak" f1552 | none | kuli `carry`; kakak `hammer` |
| 7 | EWS boat in the swells, push-in at "ombak" (f1621), payoff at "tahun" f1650 | none | boat rides; hendra `celebrate`, kakak `proud` |

## Visual modes (about 1 per 10 s, never in neighbouring shots)
- f1031-f1144: MICRO_FLOW (sap, starch, sugar leave the pores)
- f1184-f1303: HIGHLIGHT / CUTAWAY (beetle and fungus: the sweet is their food)
- f1353-f1389: TIMELAPSE (logs drying in sun)
- Pivot sentence "Ternyata, air sungai ... mesin pencuci biologis" (f854-f1021): MECHANISM shots, camera job `MECHANISM`.

## Sound (original, synthesized)
Music by mood: tense/low (legs 1-3), hollow and dry (leg 4), curious and watery (leg 5), warm lift (leg 6), big open finish (leg 7). SFX: stomp, wood thud, rope, splash, bubbles, creak and powder, soft drip, hammer, sea swell.

## Risks
- Leg 5 is the longest (15.5 s) and has no people: it carries the film with particles and the camera. If the lint objects, split into a riverbed (5a) and a close "pori kayu" micro set.
- Leg 7 sea is based on `stormSea`, daylight palette: check on stills first.
- Links: whip, trigger, whip, trigger, sky, whip. The lint forbids the same link twice in a row; this pattern does not repeat.
