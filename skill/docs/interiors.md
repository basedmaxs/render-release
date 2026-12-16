# Interiors: house, office (real look)

Stories set indoors use the same engine, with two extra light presets. Build the room with the blockout kit (walls around real window openings so the sun makes patches on the floor; day and night; ~17-22 s per frame on one CPU with software GL). The older room kit `engine/room.ts` (sofa, desk, monitor ... furniture functions) still works for a house or an office; build a room from it the way the `room.ts` header shows:
```
bash <skill>/tools/setup.sh ~/shorts/<slug>
node build.mjs . && node render.mjs stills 30,120,210,300 && python3 sheet.py stills stills/sheet.jpg 4
```
Interiors are **real look only** (`#toon` would run, but the toon look has no interior grade).

## Light presets
| `light` | what it is | sun | ambient | lamps |
|---|---|---|---|---|
| `indoor` | a daylit room | the sun, WORLD-absolute, through the windows only (walls cast the shadows) | procedural warm-grey environment (`env`, `envI`) + `skylight()` fills | on, weak (`lampK` .5) |
| `night` | a lamp-lit room | weak blue moon through the windows | procedural dark-blue environment (`env`, `envI` .7), nothing else | full (`lampK` 1), city windows lit |
`day` / `golden` stay for outdoor shots; a story may mix all four (the office example crossfades house -> office, day -> night). Add a new one (an overcast office, a hospital at 3 a.m.) by copying a block in `LIGHTS` (`lights.ts`), `LOOK` and `REAL_PRESET` (`real.ts`), and the `LightName` type.
Preset fields that only matter indoors: `lampK` (every `Lamp`), `dayK` (daylight fills), `cardGain` (brightness of the flat cards: 1.0 by day, ~.85 at night, otherwise the cards look lit by a different sun than the room), `room`.
**Sun in shots:** in a room the sun is **absolute**, not camera-relative: `SHOTS[i].sun = [az, el]` degrees, az 0 = toward +z, 90 = toward +x. Put the sun on the side of the window wall; the light patch on the floor is then free and correct.

## The room kit (`engine/room.ts`)
- `shell({w, d, h, wall, floor, ceil, openings})`: floor slab, ceiling, four walls built **around** the openings (so the sun really only enters through them), frames, sills, mullions, thin glass, skirting and crown moulding. Openings: `{wall: "N"|"S"|"E"|"W", at, y, w, h, kind: "window"|"door"}`; `at` runs along the wall in room coordinates. A door opens onto a dark hallway so the sky never shows through it. Room inside = x 0..w, z 0..d, floor y = 0.
- Surfaces: `surf(Tex.parquet() | plaster() | carpet() | ceilTile() | wood() | fabric(), sizeInMetres, {rough, bump})`, `flat(colour, roughness)`. All procedural (canvas) with a derived normal map; world-space UVs so a wall texture continues around a window. Pictures: `Tex.art(seed, palette)`.
- Furniture (origin = floor under the centre; place with `at(obj, x, z, yaw)`): `sofa armchair table chair shelf desk officeChair monitor keyboard mug plant rug picture` (+ `onWall`). Soft things are squashed spheres (`blob`) so they do not look like boxes.
- Lamps: `Lamp` (real.ts) is a light + visible bulb; `floorLamp / tableLamp / ceilingPanel` give the body with a glowing shade; `skylight(x, y, z, intensity)` is a shadowless fill just inside a window, switched by `dayK`. Call `lamp.tick(REAL_PRESET[light])` every frame (the example world does).
- Outside the glass: `garden({grass, cx, cz, facing})` (lawn, trees, fence) or `city({cx, cz, baseY})` (skyline boxes north of the glass, lit windows at night via `tick`). The sky and clouds of the real look show through the windows as usual.

## Rules that differ from outdoors
1. **Lamp numbers are candela, the sun is not.** `sunI` 3.4 already lights a surface fully. A lamp 1.5 m away gives `I / 2.25`: use 1.5-4 for a lamp, 4-8 for a ceiling panel. 9 cd lamps turned a night shot into day.
2. **No global illumination.** A real-time room is dark where the sun does not reach. Daylit rooms need the ambient environment (`envI` ~1 on the `indoor` preset; every preset builds its own procedural environment) and one `skylight()` per window; lamp-lit rooms need a ceiling light besides the lamps.
3. **At most one shadow-casting lamp** per shot (`Lamp({kind: "spot", shadow: true})`); the rest are shadowless. Every lamp adds work to every material, and the other place's lamps are hidden per shot (the example world switches whole places with `group.visible`).
4. **Characters are cards**: they are 2.16 m tall at scale 1, so scale them to 0.75-0.85 in a room (`scale` in the Place) and keep the camera 3+ m away. A seated card sits in `mode: "sit"`: either `seat: <metres>` with the card's y on the floor (preferred, docs/staging.md "Figures and props") or the old anchor at `seat height + SEAT_DY * scale` (SEAT_DY = -0.28); put it a hand's width in front of the backrest and **behind** soft cushions only if it should sink in. Cards turn to the camera, so monitors face away from the camera or sideways.
5. **Camera inside**: a small room needs fov 52-60 and the camera at a corner or doorway; real focal lengths (35 mm = 54 degrees) look right. Never put the camera inside a wall piece: walls are boxes, backface culling is on for their outside.
6. **Backgrounds are never empty, interior version:** near framing object, a set with life in it (shelf with books, plants, pictures, lamps, a second desk, a window with a view), and a far layer = what is beyond the window or door (garden, city, hallway). A bare plastered wall behind a character needs a picture, a shelf, a window or a door. `fillcheck.py` thresholds are the same; the two office frames measured 42-43 % flat with a biggest blob of 8-16 %, all `ok`; judge by the biggest blob.
7. Memory: each place adds textures to every WebGL context (a crossfade uses two). Procedural textures here are 256-1024 px; keep it that way, or crossfade frames can come out black on small machines.

## Aircraft, car, train
Same kit, a different shell: a cabin is a narrow `shell` (w 3.5, d 12, h 2.1) with `openings` for the small oval windows (`kind: "window"`, `w` .35, `h` .45) and a custom `outside()` (cloud deck below: a plane with the procedural cloud shader, `makeClouds` from real.ts, seen from above). Seats = `chair` rows. Not built in the example; budget a story's worth of work for the kit pieces.
