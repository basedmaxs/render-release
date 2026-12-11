---
name: diorama-world
description: Make toon-shaded 3D worlds and props as PNG images and camera-move MP4s. Use when the user wants backgrounds, environments or prop cut-outs to combine with their own characters.
---
# Diorama world
This tool makes worlds and props only. Characters and captions are added elsewhere.

1. Write `scenes/<name>.json`, copying `scenes/example.json`; one shot per world.
2. Run `npm ci`, then `node render.mjs scenes/<name>.json`. Needs Node 22, FFmpeg and `npx playwright install chromium`.
3. Look at `output/world_*.png`, fix framing, render again.

Output: `output/world_N.png`, `output/video.mp4`, and transparent `output/props/*.png` plus a 3D model of each prop in `output/props/*.glb`.

## Custom objects
For anything not built in, add top-level `objects: {name: [part, ...]}` and use `name` as a prop `type`.
A part is `{shape, size, at, rot (degrees), color, repeat: {count, step}}`. Sizes: box [w,h,d], sphere [r], cylinder [rTop,rBottom,h], cone [r,h], torus [r,tube]. Build each object standing on y = 0. Do not use it to build characters.

## Scene format
- Top level: `size`, `fps`, `fade` (seconds), `shots`.
- Shot: `seconds`, `sky` [top, horizon], `clouds` (color), `ground`, `props`, `signs`, `camera`.
- `props`: `{type, at:[x,y,z], scale, color}`; type is tree, house, tower, mesa, rock, track or water.
- `signs`: `{text, at}`. `camera`: `{from, to, look, fov}`.

Y is up and the camera sits on +Z. Leave open ground near the centre for characters.
