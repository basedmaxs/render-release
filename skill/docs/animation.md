# Animation timing at 30 fps

| thing | frames |
|---|---|
| blink | 5-8, every 2-5 s, never in sync between characters |
| head turn | 8-13 |
| arm gesture | 10-18 |
| sit / stand | 20-30 |
| walk step | 15 (brisk 10-13, tired 20) |
| anticipation | small 3-5, normal 5-10, big 10-20 (opposite direction, 10-30 % of the move) |
| follow-through lag per link | 3-5 |
| overshoot settle | 8-15 |
| key pose before the stressed word | 3-5 |
| pose hold (moving hold) | at least 15 |
| take: anticipation / accent / settle | 5 / 9 / 9, then hold the reaction 23-45 |
| gag: setup / beat / payoff / reaction | 30+ / 8-15 / 5-13 / 23-45 |

- Ease every move (smootherstep); no linear keys, no two eased moves butted into a stop-start.
- Moving hold: breathing 1-2 % over 2-4 s, drift, eye darts. Low frequency only, never per-frame random.
- Walk phase follows distance, not time, so feet do not slide.
- Squash keeps volume (`sx = 1/sqrt(sy)`), pivot at the feet. Props never pop in: present, enter, or scale in over 5+ frames.
- Subject of a beat is 25-50 % of frame height; nothing else moves faster.

## Acting and readability
- One key pose per idea; no more than 3 pose changes a second. No twinning (both arms or legs doing the same thing at once).
- Double take: glance, look away, 8-13 frames to register, snap back, then hold.
- Mouth changes every 2-3 frames while speaking; closed with small corner moves between lines.
- Push comic poses 1.5-2x; exaggerate the pose, not the speed.
- Silhouette test: the pose must read as a 64 px tall thumbnail.
- Diagrams: at most 5 elements, text at least 5 % of frame height, camera still for 1 s + 0.3 s per word (2 s minimum).
- Keys at least 4 frames apart, except a deliberate snap.
