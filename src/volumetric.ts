import { Effect, BlendFunction, EffectAttribute } from "postprocessing";
import * as THREE from "three";

// ---------------- volumetric sun (v18.2) ----------------
// Real light shafts, not a screen-space radial blur: for every pixel the effect marches a ray from the camera to the surface (or `maxDist` m
// into the sky), asks the SUN'S OWN SHADOW MAP at every step whether that point of the haze is lit, and adds the sun colour there.
// So the shafts are cut by the trees, the roof, the hills and the fence exactly like the shadows on the ground, and they work with the sun
// anywhere (behind the camera, to the side, or low in front). Haze is a height fog (thicker near the ground) with slow drifting patches.
// No file is loaded: the shadow map is the one the sun already renders. Pure function of (frame, camera, sun): the same frame renders the same.
// Knobs live in REAL_PRESET.<light>.vol (real.ts); a preset without `vol` pays nothing (pass disabled). Hash flag #novol switches it off.
export type VolSpec = {
  density: number;      // haze at ground level, 1/m. 0.010 = soft, 0.020 = thick shafts. Optical depth over maxDist ~ density * maxDist * ~0.4
  height: number;       // e-fold height of the haze in m (smaller = a low ground mist, larger = haze up to the sky)
  maxDist: number;      // m. cap for far surfaces (keep <= the sun shadow box, ~60-90 m in the diorama)
  skyDist: number;      // m. ray length for sky pixels: shorter = clearer sky, longer = the whole sky glows (30-50 is a good range)
  steps: number;        // 16 (fast, banded) .. 40 (smooth). 28 is the default; time ~ linear
  gain: number;         // brightness of the scattered sun (HDR; bloom threshold is ~2.0 in golden)
  color: string;        // scatter colour, normally the sun colour
  g: number;            // Henyey-Greenstein anisotropy: 0 = even, 0.5-0.7 = strong glow when the camera looks toward the sun
  ambient: number;      // isotropic part (0.2-0.5) so the shafts are still visible when the sun is behind the camera
  drift: number;        // speed of the drifting patches (m/s), 0 = frozen
  patch: number;        // 0..1 strength of the patchy haze (0 = smooth, .6 = clouds of dust in the light)
  extinction: number;   // 0..1 how much the haze dims what is behind it (aerial perspective)
  beam: number;         // 0..1 artistic gaps in the light (sun through cloud / leaf gaps): columns of light parallel to the sun that no object casts. 0 = strictly the shadow map
  beamScale: number;    // gaps per 100 m across the light (4-10: broad shafts, 15+: thin streaks)
};
export const VOL_DEFAULT: VolSpec = { density: 0.012, height: 14, maxDist: 80, skyDist: 40, steps: 28, gain: 2.2, color: "#ffb35c", g: 0.55, ambient: 0.35, drift: 0.6, patch: 0.45, extinction: 0.35, beam: 0.5, beamScale: 7 };

const frag = /* glsl */ `
uniform sampler2DShadow uShadow;
uniform mat4 uInvProj, uCamWorld, uShadowMat;
uniform vec3 uCamPos, uSunDir, uColor;
uniform float uOn, uDensity, uHeight, uMaxDist, uSkyDist, uGain, uG, uAmb, uDrift, uPatch, uExt, uBeam, uBeamScale, uTime, uSeed, uBias;
uniform int uSteps;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / (12.5663706 * pow(1.0 + g2 - 2.0 * g * c, 1.5)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  outputColor = inputColor;
  if (uOn < 0.5) return;
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 vp = uInvProj * ndc; vp /= vp.w;
  vec3 wp = (uCamWorld * vec4(vp.xyz, 1.0)).xyz;
  bool sky = depth > 0.99999;
  vec3 rd = sky ? normalize((uCamWorld * vec4(normalize(vp.xyz), 0.0)).xyz) : normalize(wp - uCamPos);
  float len = sky ? uSkyDist : min(distance(wp, uCamPos), uMaxDist);
  float dt = len / float(uSteps);
  float j = fract(ign(gl_FragCoord.xy) + uSeed);                 // jitter the first sample: banding becomes fine noise
  float phase = hg(dot(rd, uSunDir), uG) + uAmb * 0.0795775;     // 0.0795775 = 1 / (4 pi)
  vec3 acc = vec3(0.0); float tau = 0.0;
  for (int i = 0; i < 64; i++) {
    if (i >= uSteps) break;
    float t = (float(i) + j) * dt;
    vec3 p = uCamPos + rd * t;
    float hgt = exp(-max(p.y, 0.0) / uHeight);
    vec2 q = p.xz * 0.045 + vec2(uTime * uDrift * 0.02, -uTime * uDrift * 0.013);
    float pat = mix(1.0, 0.35 + 1.3 * (0.6 * vnoise(q) + 0.4 * vnoise(q * 2.7 + 7.1 + p.y * 0.05)), uPatch);
    float d = uDensity * hgt * pat;
    vec4 sc = uShadowMat * vec4(p, 1.0); sc.xyz /= sc.w;
    float lit = 1.0;
    if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = texture(uShadow, vec3(sc.xy, sc.z + uBias));
    if (uBeam > 0.0) {                                             // gaps in the light: noise on the plane across the sun (sc.xy), the same for the whole length of a ray
      vec2 b = sc.xy * (uBeamScale * 1.2) + vec2(uTime * uDrift * 0.004, 0.0);
      float g = 0.65 * vnoise(b * vec2(1.0, 0.45)) + 0.35 * vnoise(b * vec2(2.9, 1.3) + 3.7);
      lit *= mix(1.0, smoothstep(0.30, 0.62, g), uBeam);
    }
    acc += lit * d * dt * exp(-tau);
    tau += d * dt * uExt * 2.0;
  }
  vec3 scatter = uColor * uGain * phase * acc * 12.5663706;      // phase * 4 pi so uAmb = 1 is "as bright as the density"
  outputColor = vec4(inputColor.rgb * exp(-tau) + scatter, inputColor.a);
}`;

export class VolumetricSunEffect extends Effect {
  private cam: THREE.PerspectiveCamera; private sun: THREE.DirectionalLight | null = null; private spec: VolSpec = VOL_DEFAULT;
  constructor(camera: THREE.PerspectiveCamera) {
    const U = (v: any) => new THREE.Uniform(v);
    super("VolumetricSunEffect", frag, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([
        ["uShadow", U(null)], ["uInvProj", U(new THREE.Matrix4())], ["uCamWorld", U(new THREE.Matrix4())], ["uShadowMat", U(new THREE.Matrix4())],
        ["uCamPos", U(new THREE.Vector3())], ["uSunDir", U(new THREE.Vector3(0, 1, 0))], ["uColor", U(new THREE.Color("#ffb35c"))],
        ["uOn", U(0)], ["uDensity", U(0.012)], ["uHeight", U(14)], ["uMaxDist", U(80)], ["uSkyDist", U(40)], ["uGain", U(2.2)], ["uG", U(0.55)], ["uAmb", U(0.35)],
        ["uDrift", U(0.6)], ["uPatch", U(0.45)], ["uExt", U(0.35)], ["uBeam", U(0.5)], ["uBeamScale", U(7)], ["uTime", U(0)], ["uSeed", U(0)], ["uBias", U(0.0006)], ["uSteps", U(28)],
      ]),
    });
    this.cam = camera;
  }
  private set(k: string, v: any) { this.uniforms.get(k)!.value = v; }
  /** per shot / frame, before composer.render: which sun, which numbers (null = off), the frame number (jitter + drift) */
  configure(sun: THREE.DirectionalLight | null, spec: VolSpec | null, frame: number, sunDir: THREE.Vector3) {
    this.sun = sun; this.spec = spec ?? this.spec;
    const s = this.spec;
    this.set("uOn", spec && sun ? 1 : 0);
    this.set("uDensity", s.density); this.set("uHeight", s.height); this.set("uMaxDist", s.maxDist); this.set("uSkyDist", s.skyDist); this.set("uSteps", Math.min(64, Math.max(4, Math.round(s.steps))));
    this.set("uGain", s.gain); this.set("uG", s.g); this.set("uAmb", s.ambient); this.set("uDrift", s.drift); this.set("uPatch", s.patch); this.set("uExt", s.extinction); this.set("uBeam", s.beam); this.set("uBeamScale", s.beamScale);
    (this.uniforms.get("uColor")!.value as THREE.Color).set(s.color);
    this.set("uTime", frame / 30); this.set("uSeed", (frame * 0.6180339887) % 1);
    (this.uniforms.get("uSunDir")!.value as THREE.Vector3).copy(sunDir).normalize();
  }
  /** called by the EffectPass after the RenderPass has drawn the shadow map of this frame */
  update(_renderer: THREE.WebGLRenderer, _inputBuffer: THREE.WebGLRenderTarget, _dt: number) {
    const sun = this.sun, map = sun && sun.shadow && sun.shadow.map ? sun.shadow.map.depthTexture : null;
    if (!sun || !map) { this.set("uOn", 0); return; }
    this.set("uShadow", map);
    (this.uniforms.get("uShadowMat")!.value as THREE.Matrix4).copy(sun.shadow.matrix);
    this.cam.updateMatrixWorld();
    (this.uniforms.get("uInvProj")!.value as THREE.Matrix4).copy(this.cam.projectionMatrixInverse);
    (this.uniforms.get("uCamWorld")!.value as THREE.Matrix4).copy(this.cam.matrixWorld);
    (this.uniforms.get("uCamPos")!.value as THREE.Vector3).setFromMatrixPosition(this.cam.matrixWorld);
  }
}
