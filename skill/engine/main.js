// Browser entry: one frame = window.renderFrame(f) painted into <canvas id="c"> (1080x1920).
// The render method is unchanged from stickman v2 (tools/render.mjs calls renderFrame, reads the canvas as JPEG).
// Two looks (real.ts): REAL = the DIORAMA look (default) and TOON (hash #toon, the old painted look). Both: World (story layer) -> passes -> MSAA 4.
//   REAL : RenderPass -> N8AO ambient occlusion -> [bloom (emissive only) + exposure + Neutral tone map + finish]; procedural gradient environment light,
//          Preetham sky + exponential fog, MeshStandardMaterial world, thin ink on inked() buildings and props only (v20.1). Depth of field on close / medium framings (#nodof = off).
//   TOON : RenderPass -> InkPass -> [bloom + NEUTRAL tone map + grade]. Sharp.
// Two render slots exist so a place change can crossfade (layersAt(f) returns 1 or 2 layers); slot 0 is the base.
// URL hash flags for A/B stills (render.mjs: HASH="#noao,nobloom"): real: noao nobloom noenv nograde nodof nomodes toon:  toon noink nobloom nograde.
import { loadComicFont } from './comic.js';
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction, DepthOfFieldEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import * as WORLD from './world.js';
const { World } = WORLD;
import { InkPass, noInkFallback } from './ink.js';
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from './grade.js';
import { TOTAL, FLASH_AT, SHOTS, layersAt } from './story.js';
import * as STORY from './story.js';                       // optional MODES export (docs/visual-modes.md); no MODES = no cost
import { ModeRig, modesNeed, timelapseAt } from './modes.js';
import { REAL, RFLAG, REAL_PRESET, REAL_INK, EnvBank, ExposureEffect, FinishEffect } from './real.js';
import { VolumetricSunEffect } from './volumetric.js';
import { handheld, handAmount } from './handheld.js';
import { lightingAt } from './skymix.js';   // v25: the look of a frame = the shot's preset, or a blend of two inside the sky morph of a `sky` link

const W = 1080, H = 1920;
const FLAGS = new Set((location.hash || '').replace('#', '').split(',').filter(Boolean));
const DOF_RANGE = 3;
const DOF_RACK_RANGE = 1.4;   // metres that stay sharp around a racked focus point (the narrower zone is what makes the rack readable)
const DOF_NEAR = 2.4;   // metres of picture height at the focus: below this = close / medium framing -> background blur. ShotDef.dof: 0 = off, 2-6 = forced bokeh; #nodof = all off
const MODES = FLAGS.has('nomodes') ? [] : (STORY.MODES || []), NEED = modesNeed(MODES);
const on = { ink: !FLAGS.has('noink'), bloom: !FLAGS.has('nobloom'), grade: !FLAGS.has('nograde') };

// Bloom for emissive sources only: its MIP chain always starts at 540x960 so the glow keeps its size at any output size.
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w, h) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

class Slot {
  constructor(kit) {
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, stencil: false, powerPreference: 'high-performance' });
    const r = this.renderer;
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.toneMappingExposure = 1.0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
    this.world = new World(kit);
    this.scene.add(this.world.root);
    this.target = new THREE.Vector3();
    this.env = REAL ? new EnvBank(r) : null;
    this.fx = {
      ink: new InkPass(this.scene, this.camera, REAL ? REAL_INK : {}),   // REAL: thin lines on inked() buildings and props only (v20.1); toon: lines on the whole world
      exposure: new ExposureEffect(1), finish: new FinishEffect(),
      bloom: makeBloom(),
      tone: new ToneMappingEffect({ mode: REAL ? ToneMappingMode[REAL_PRESET.day.tone] : ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    };
    const c = this.composer = new EffectComposer(r, { multisampling: 4 });
    c.setSize(W, H, false);
    c.addPass(new RenderPass(this.scene, this.camera));
    if (on.ink) c.addPass(this.fx.ink);
    if (REAL && RFLAG.ao) {
      const ao = this.ao = new N8AOPostPass(this.scene, this.camera, W, H);
      const q = ao.configuration; q.halfRes = true; q.denoiseSamples = 8; q.denoiseRadius = 12; q.denoiseIterations = 2; q.gammaCorrection = false; q.color = new THREE.Color(0x0b0d14);
      c.addPass(ao);
    }
    if (REAL && RFLAG.vol && SHOTS.some((s) => REAL_PRESET[s.light] && REAL_PRESET[s.light].vol)) {   // volumetric sun (v18.2, engine/volumetric.ts): only built when a shot's light preset has `vol` (golden by default)
      this.fx.vol = new VolumetricSunEffect(this.camera);
      this.volPass = new EffectPass(this.camera, this.fx.vol); c.addPass(this.volPass);
    }
    if (REAL && RFLAG.dof) {   // depth of field (docs/look.md): focus = the shot's look-at point
      this.fx.dof = new DepthOfFieldEffect(this.camera, { bokehScale: 2.4, resolutionScale: 0.5, focalLength: 0.05 });
      this.dofPass = new EffectPass(this.camera, this.fx.dof); c.addPass(this.dofPass);
    }
    const tail = [];
    if (on.bloom) tail.push(this.fx.bloom);
    if (REAL) tail.push(this.fx.exposure);
    tail.push(this.fx.tone);
    if (on.grade) tail.push(REAL ? this.fx.finish : this.fx.grade);
    c.addPass(new EffectPass(this.camera, ...tail));
    // visual modes (engine/modes.ts): CUTAWAY / MICRO_FLOW / SCALE / XRAY objects, MOTION_BLUR + HIGHLIGHT + PERCEPTION_FX screen passes after the tail pass
    this.rig = NEED.any ? new ModeRig(r, this.scene, this.camera, this.world.root, MODES, SHOTS, STORY.camAt) : null;
    if (this.rig) for (const p of this.rig.passes) c.addPass(p);   // motion blur first, then HIGHLIGHT / PERCEPTION_FX (the last one is the render-to-screen pass: never disable it)
  }
  /** per shot: procedural environment, exposure, bloom, AO, finish and the optional DOF focus from REAL_PRESET[light] */
  real(id) {
    const light = SHOTS[id - 1].light, P = lightingAt(STORY, id, this.frameNo || 0, REAL_PRESET).P, fx = this.fx;   // v25: P may be a blend of two presets while the lens looks up (sky morph)
    this.env.apply(this.scene, light);
    fx.exposure.exposure = P.exposure; fx.finish.set(P);
    fx.bloom.intensity = P.bloom.intensity; fx.bloom.luminanceMaterial.threshold = P.bloom.threshold;
    if (fx.vol) { this.volPass.enabled = !!P.vol; fx.vol.configure(this.world.sun || null, P.vol || null, this.frameNo || 0, this.world.lastSun); }   // world.sun = the shadow-casting DirectionalLight (example worlds); null = no shafts
    if (this.ao) { const q = this.ao.configuration; q.aoRadius = P.ao.radius; q.intensity = P.ao.intensity; q.distanceFalloff = P.ao.falloff; q.aoSamples = P.ao.samples; }
    if (fx.dof) {
      const sd = SHOTS[id - 1].dof, d = this.camera.position.distanceTo(this.focusPt || this.target), c = fx.dof.circleOfConfusionMaterial;
      const near = 2 * d * Math.tan((this.camera.fov * Math.PI) / 360) < DOF_NEAR;
      this.dofPass.enabled = sd === undefined ? (near || !!this.focusPt) : sd > 0;   // a rack focus is always shown      // not the last pass of the composer, so it may be switched off per shot
      fx.dof.bokehScale = sd || 3;
      c.copyCameraSettings(this.camera);   // near / far change after the pass is built: copy them again or every depth reads wrong
      c.worldFocusDistance = d; c.worldFocusRange = this.focusPt ? DOF_RACK_RANGE : DOF_RANGE;   // metres around the look-at point that stay sharp
    }
  }
  draw(id, f) {
    const cam = this.camera, fx = this.fx;
    if (NEED.lapse) {                         // TIMELAPSE: a..b drives the sun (world.sunOverride) and world.lapse 0..1; nothing is drawn on screen
      const lw = timelapseAt(MODES, SHOTS, id, f);
      if (lw && lw.sun && !('sunOverride' in this.world) && !window.__sunWarn) { window.__sunWarn = 1; console.warn('TIMELAPSE world.sun: this World has no `sunOverride` field; the sun stays frozen'); }
      this.world.sunOverride = lw ? lw.sun : null; this.world.lapse = lw ? lw.u : null;
    }
    this.frameNo = f;
    this.target.copy(this.world.update(id, f, cam, this.scene));
    const cs = STORY.camAt ? STORY.camAt(id, f) : null;   // rack focus (landhold.ts rackFocus): camAt() may name a focus point other than the look point
    this.focusPt = cs && cs.focus ? new THREE.Vector3(cs.focus[0], cs.focus[1], cs.focus[2]) : null;
    if (REAL ? RFLAG.hand : true) { const sh = SHOTS[id - 1], am = handAmount(sh); if (am > 0) { const h = handheld(f - (sh.hand0 ?? sh.a), sh.seed ?? id * 7919, cam.fov, 30, am); cam.rotateY(h.yaw); cam.rotateX(h.pitch); cam.rotateZ(h.roll); cam.updateMatrixWorld(); } }   // v24.2 hand-held float (engine/handheld.ts)
    noInkFallback(this.world.root);   // sky, clouds, smoke and cards never get lines (both looks)
    if (REAL) this.real(id);
    else gradeFor(fx.grade, SHOTS[id - 1].light);
    if (this.rig) this.rig.update(id, f);
    this.composer.render(1 / 30);
    return this.canvas;
  }
}

const out = document.getElementById('c'), g2 = out.getContext('2d');
let slots = [];
window.err = null;
const boot = async () => {
  await loadComicFont();   // embedded Poppins + Bangers for world text (labels.ts); falls back to Archivo Black / Impact
  const kit = WORLD.loadKit ? await WORLD.loadKit() : {};   // optional: a world may export loadKit() (procedural props or its own files); nothing is required
  slots = [new Slot(kit)];
  window.renderFrame = (f) => {
    const layers = layersAt(f);
    while (slots.length < layers.length) slots.push(new Slot(kit));
    g2.globalAlpha = 1; g2.fillStyle = '#cfe3f2'; g2.fillRect(0, 0, W, H);
    layers.forEach((l, i) => { const cv = slots[i].draw(l.id, f); g2.globalAlpha = l.alpha; g2.drawImage(cv, 0, 0, W, H); });
    const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;   // white flash after the hook
    if (flash > 0) { g2.globalAlpha = flash; g2.fillStyle = '#fff'; g2.fillRect(0, 0, W, H); }
    g2.globalAlpha = 1;
    return true;
  };
  window.TOTAL = TOTAL;
  // v24.3 stats for tools/bench_places.mjs: GPU objects alive, the places each slot has built and shows
  window.renderStats = () => slots.map((sl) => { const i = sl.renderer.info; return { geometries: i.memory.geometries, textures: i.memory.textures, programs: (i.programs || []).length, places: sl.world.places ? sl.world.places.stats() : null }; });
  window.ready = true;
};
boot().catch((e) => { window.err = String(e && e.stack || e); console.log('BOOT ERROR', window.err); });
