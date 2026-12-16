# Lighting match (v18.9): the figures share the world's light

A character is a flat card, so the world's lights do not reach it by themselves. Before v18.9 a card only knew the sun's side gradient and the sun's shadow: it ignored the sky, the grass bounce, the lamps and the sparks, and it kept 86 % of its brightness in a cast shadow. It read as pasted on. Now the card takes the same light as the ground it stands on. Code: `engine/cardshade.ts` (`CARD_LIGHT`, `setCardLight`, `cardShadowProxy`). Switch off with `#flatcards`.

## What a figure now does

| in the world | on the figure |
|---|---|
| sky above (blue by day, violet at dusk) | head and shoulders take the preset's horizon colour (`env.horizon`), brightness unchanged |
| grass / ground bounce | legs take the ground colour (`env.ground`): green on a lawn, brown on a path |
| cast shadow (tree, wall, sign, train, another figure) | the card drops to a floor of about .70 (was .86) and goes cool, 30 % of the sky's saturation, so skin in shade is pale blue-white, not blue |
| the figure stands in the sun | **it throws a real shadow**: in the shadow pass the card is turned to face the sun and moved 0.35 m away from it, so the shadow has the full width of the person, falls away from the sun like every other shadow of the shot, and never darkens the figure's own face |
| feet on the ground | a soft occlusion on the lowest 10 % of the card, plus the contact blob |
| lamps, headlamp, spark glow, bulbs (point lights) | the figure is lit by them (wrapped diffuse, distance falloff of the light), so a person beside a lamp or a braking wheel glows on the near side |
| golden hour | warm face, warm rim on the sun side (already there), violet shade |

All colours come from `REAL_PRESET.<light>.env`, the same numbers that colour the grass, so a new preset needs no extra setting. Tints are normalised to the same luminance: the face keeps its readable value (about .93), it only takes the colour of its surroundings.

## Calling it

`world.ts` (and `engine/stageworld.ts`) call `setCardLight(P, sunDir)` once per frame right after the `CHAR` uniforms; `Actor` builds its depth material with `cardShadowProxy(...)`. `LIGHTS.day.actorShadow` is `true` now (golden, indoor and night already were). A new world that makes its own `Actor` needs those two calls and nothing else.

## Tuning (all in `setCardLight`)

| knob | now | effect |
|---|---|---|
| `uAmbK` / `uAmbKG` | .65 / .40 | how much of the sky tint (upper body) / ground tint (legs) the card takes |
| `uShadeK`, tint saturation | .75, .3 | how cool a figure in shade becomes; raise the saturation (the `0.3` in `mix3`) only for a stylised night |
| `uContact` | .30 | foot occlusion |
| `CHAR.uCharShade` x .82, clamp .5-.8 | .70 day | brightness floor in shade; below .5 faces stop being readable |
| `CARD_LIGHT.uShadowOff` | .35 m | how far the shadow caster is moved from the sun; raise if a face still shows its own shadow |

## Checks (same project, same frame, with and without `#flatcards`)

1. A figure in the sun: a person-shaped shadow on the ground, pointing the same way as the tree shadows.
2. A figure under a roof or a tree: darker and cooler, still readable (face luminance above about .6 of its sunlit value).
3. Golden hour: the face is warm, the legs are not blue.
4. Indoors: a lamp beside the figure lights its near side; the contact shadow is under the feet.
5. Nothing blue or green on the skin at normal size: if it is, lower `uShadeK` or the tint saturation.

## Sky rim (kept from v19)
The edge of a card turned AWAY from the sun picks up a thin line of the horizon colour (`cardshade.ts`, uniform `uRimSky`, set in `setCardLight`, 0.22) in every light preset; the golden-hour warm rim on the sun side stays as it was. `RFLAG.cardlight` off (`#flatcards`) switches it off. It is subtle at far-shot size: judge it on a close-up still.
