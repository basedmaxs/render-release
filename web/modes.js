import * as THREE from "three";
import { Effect, EffectPass, EffectAttribute, BlendFunction } from "postprocessing";
import { NOINK } from "./ink.js";
export const clamp01m = (x)=>Math.max(0, Math.min(1, x));
const ss = (x)=>{
    const t = clamp01m(x);
    return t * t * (3 - 2 * t);
};
const lerp = (a, b, t)=>a + (b - a) * t;
const hashI = (n)=>{
    n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
    n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
};
const rnd = (seed, i, k = 0)=>hashI(seed * 7919 + i * 104729 + k * 1299709 | 0);
const col = (hex, m = 1)=>{
    const c = new THREE.Color(hex);
    return [
        c.r * m,
        c.g * m,
        c.b * m
    ];
};
const easeFn = (e, u)=>e === "in" ? u * u : e === "out" ? 1 - (1 - u) * (1 - u) : e === "inout" ? ss(u) : u;
export const lapse = (f, a, b, ease = "inout")=>easeFn(ease, clamp01m((f - a) / Math.max(1, b - a)));
export const lapseSun = (u, az0 = -80, az1 = 80, elMax = 52, elMin = 8)=>[
        lerp(az0, az1, u),
        elMin + (elMax - elMin) * Math.sin(Math.PI * clamp01m(u))
    ];
export const timelapseAt = (specs, shots, id, f)=>{
    for (const s of specs){
        if (s.mode !== "TIMELAPSE") continue;
        const own = s.shot ?? (shots.find((x)=>s.a >= x.a && s.a < x.b) ?? shots[shots.length - 1]).id;
        if (own !== id) continue;
        const u = lapse(f, s.a, s.b, s.ease ?? "inout"), w = s.world?.sun;
        const o = w === true ? {} : w || null;
        return {
            u,
            sun: o ? lapseSun(u, o.az0, o.az1, o.elMax, o.elMin) : null
        };
    }
    return null;
};
export const scaleCam = (o)=>{
    const hh = o.humanH ?? 1.75, fr = o.humanFrac ?? 0.05, fov = o.fov ?? 50, az = (o.az ?? 0) * Math.PI / 180, camY = o.camY ?? 0.5;
    const D = hh / (2 * fr * Math.tan(fov * Math.PI / 360));
    const pos = [
        o.base[0] + Math.sin(az) * D,
        o.base[1] + camY,
        o.base[2] + Math.cos(az) * D
    ];
    const look = [
        o.base[0],
        o.base[1] + o.objectH * (o.lookFrac ?? 0.35),
        o.base[2]
    ];
    const objFrac = o.objectH / (2 * D * Math.tan(fov * Math.PI / 360));
    if (fr > 0.12) console.warn(`scaleCam: human fills ${(fr * 100).toFixed(0)} % of the frame, use <= 12 % so the contrast reads`);
    if (objFrac < 1.1) console.warn(`scaleCam: the object (${o.objectH} m) only fills ${(objFrac * 100).toFixed(0)} % of the frame height at ${D.toFixed(1)} m; lower humanFrac or widen the lens until it overflows (> 110 %)`);
    return {
        pos,
        look,
        fov,
        dist: D,
        objectFrac: objFrac
    };
};
const FRAG = `
uniform sampler2D tMask;
uniform float uPK; uniform float uVig; uniform float uVigIn; uniform float uBlur; uniform float uBlurIn; uniform float uDesat; uniform vec3 uTint; uniform vec3 uShadow; uniform vec3 uVigCol;
uniform float uGhost; uniform vec2 uSway; uniform float uChroma; uniform float uPulse;
uniform float uHK; uniform vec3 uNeon; uniform float uBgSat; uniform float uBgDim; uniform float uGlowPx; uniform float uLinePx; uniform float uGlowAmt;
vec3 mEnc(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), c)); }
vec3 mDec(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
float mLum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec3 c = inputColor.rgb;
  float sc = resolution.y / 1920.0;
  if (uPK > 0.001) {
    float asp = resolution.x / resolution.y;
    vec2 q = (uv - 0.5) * vec2(asp, 1.0);
    float r = length(q) / (0.5 * sqrt(asp * asp + 1.0));          // 0 centre .. 1 corner
    float edge = smoothstep(uBlurIn, 1.0, r);
    vec3 acc = vec3(0.0);
    float px = uBlur * uPK * sc * (0.25 + 0.75 * edge) * uPulse;
    for (int i = 0; i < 16; i++) { float fi = float(i); float a = fi * 2.39996; float rr = sqrt((fi + 0.5) / 16.0);
      acc += texture2D(inputBuffer, uv + vec2(cos(a), sin(a)) * rr * px / resolution).rgb; }
    c = acc / 16.0;
    if (uChroma > 0.001) { vec2 d = normalize(q + 1e-5) * uChroma * uPK * sc * edge / resolution; c.r = texture2D(inputBuffer, uv + d).r; c.b = texture2D(inputBuffer, uv - d).b; }
    if (uGhost > 0.001) { vec3 g = texture2D(inputBuffer, uv + uSway * uPK * sc / resolution).rgb; c = mix(c, g, 0.5 * uGhost * uPK); }
    vec3 e = mEnc(c); float y = mLum(e);
    e = mix(vec3(y), e, 1.0 - uDesat * uPK);
    e *= mix(vec3(1.0), uTint, uPK);
    e += uShadow * (1.0 - smoothstep(0.0, 0.5, y)) * uPK;
    float v = smoothstep(uVigIn, uVigIn + 0.55, r) * uVig * uPK * uPulse;
    e = mix(e, uVigCol, clamp(v, 0.0, 1.0));
    c = mDec(clamp(e, 0.0, 1.0));
  }
  if (uHK > 0.001) {
    vec2 pxu = 1.0 / resolution;
    float m0 = texture2D(tMask, uv).r;
    float mx = 0.0, mn = 1.0, g1 = 0.0, g2 = 0.0, g3 = 0.0;
    for (int d = 0; d < 12; d++) { float a = float(d) * 0.5235988; vec2 dir = vec2(cos(a), sin(a)) * pxu;
      float s0 = texture2D(tMask, uv + dir * uLinePx * sc).r; mx = max(mx, s0); mn = min(mn, s0);
      g1 += texture2D(tMask, uv + dir * uGlowPx * sc * 0.25).r; g2 += texture2D(tMask, uv + dir * uGlowPx * sc * 0.55).r; g3 += texture2D(tMask, uv + dir * uGlowPx * sc).r; }
    float line = max((1.0 - m0) * mx, m0 * (1.0 - mn));
    float glow = (1.0 - m0) * (g1 * 0.5 + g2 * 0.32 + g3 * 0.18) / 12.0;
    vec3 e = mEnc(c); float y = mLum(e);
    vec3 bg = mix(vec3(y), e, uBgSat) * uBgDim;
    vec3 base = mix(bg, min(e * 1.05, 1.0), m0);
    base += uNeon * (line * 1.1 + glow * uGlowAmt);
    e = mix(e, base, uHK);
    c = mDec(clamp(e, 0.0, 1.0));
  }
  outputColor = vec4(c, inputColor.a);
}`;
class ModeEffect extends Effect {
    constructor(mask){
        super("ModeEffect", FRAG, {
            blendFunction: BlendFunction.NORMAL,
            attributes: EffectAttribute.CONVOLUTION,
            uniforms: new Map([
                [
                    "tMask",
                    new THREE.Uniform(mask)
                ],
                [
                    "uPK",
                    new THREE.Uniform(0)
                ],
                [
                    "uVig",
                    new THREE.Uniform(0)
                ],
                [
                    "uVigIn",
                    new THREE.Uniform(0.5)
                ],
                [
                    "uBlur",
                    new THREE.Uniform(0)
                ],
                [
                    "uBlurIn",
                    new THREE.Uniform(0.4)
                ],
                [
                    "uDesat",
                    new THREE.Uniform(0)
                ],
                [
                    "uTint",
                    new THREE.Uniform(new THREE.Vector3(1, 1, 1))
                ],
                [
                    "uShadow",
                    new THREE.Uniform(new THREE.Vector3())
                ],
                [
                    "uVigCol",
                    new THREE.Uniform(new THREE.Vector3())
                ],
                [
                    "uGhost",
                    new THREE.Uniform(0)
                ],
                [
                    "uSway",
                    new THREE.Uniform(new THREE.Vector2())
                ],
                [
                    "uChroma",
                    new THREE.Uniform(0)
                ],
                [
                    "uPulse",
                    new THREE.Uniform(1)
                ],
                [
                    "uHK",
                    new THREE.Uniform(0)
                ],
                [
                    "uNeon",
                    new THREE.Uniform(new THREE.Vector3(0.2, 0.95, 1))
                ],
                [
                    "uBgSat",
                    new THREE.Uniform(0.4)
                ],
                [
                    "uBgDim",
                    new THREE.Uniform(0.75)
                ],
                [
                    "uGlowPx",
                    new THREE.Uniform(16)
                ],
                [
                    "uLinePx",
                    new THREE.Uniform(3.5)
                ],
                [
                    "uGlowAmt",
                    new THREE.Uniform(0.9)
                ]
            ])
        });
    }
    u(k) {
        return this.uniforms.get(k);
    }
}
const PERC = {
    weak: {
        vig: 0.55,
        vigIn: 0.5,
        blur: 5,
        blurIn: 0.45,
        desat: 0.4,
        tint: [
            0.97,
            0.98,
            1.0
        ],
        shadow: [
            0,
            0,
            0.01
        ],
        vigCol: [
            0,
            0,
            0
        ],
        ghost: 0,
        chroma: 0,
        hz: 0.25,
        amt: 0.1,
        sway: 0,
        beat: "breath"
    },
    panic: {
        vig: 0.88,
        vigIn: 0.34,
        blur: 8,
        blurIn: 0.3,
        desat: 0.3,
        tint: [
            1.04,
            0.93,
            0.92
        ],
        shadow: [
            0.02,
            0,
            0
        ],
        vigCol: [
            0.05,
            0,
            0
        ],
        ghost: 0,
        chroma: 2.5,
        hz: 2.1,
        amt: 0.22,
        sway: 0,
        beat: "heart"
    },
    suffocate: {
        vig: 0.8,
        vigIn: 0.3,
        blur: 7,
        blurIn: 0.25,
        desat: 0.5,
        tint: [
            0.9,
            0.98,
            1.0
        ],
        shadow: [
            0,
            0.01,
            0.02
        ],
        vigCol: [
            0,
            0,
            0.02
        ],
        ghost: 0,
        chroma: 1.5,
        hz: 0.5,
        amt: 0.18,
        sway: 0,
        beat: "breath"
    },
    dizzy: {
        vig: 0.45,
        vigIn: 0.55,
        blur: 4.5,
        blurIn: 0.0,
        desat: 0.18,
        tint: [
            0.97,
            1.03,
            0.96
        ],
        shadow: [
            0,
            0,
            0
        ],
        vigCol: [
            0,
            0,
            0
        ],
        ghost: 0.6,
        chroma: 3,
        hz: 0.35,
        amt: 0.05,
        sway: 16,
        beat: "breath"
    },
    cold: {
        vig: 0.55,
        vigIn: 0.45,
        blur: 3,
        blurIn: 0.4,
        desat: 0.42,
        tint: [
            0.86,
            0.96,
            1.1
        ],
        shadow: [
            0,
            0.015,
            0.04
        ],
        vigCol: [
            0.72,
            0.82,
            0.92
        ],
        ghost: 0,
        chroma: 0,
        hz: 6,
        amt: 0.06,
        sway: 0,
        beat: "shiver"
    },
    faint: {
        vig: 0.97,
        vigIn: 0.22,
        blur: 11,
        blurIn: 0.15,
        desat: 0.65,
        tint: [
            0.95,
            0.95,
            0.97
        ],
        shadow: [
            0,
            0,
            0
        ],
        vigCol: [
            0,
            0,
            0
        ],
        ghost: 0,
        chroma: 0,
        hz: 0.3,
        amt: 0.15,
        sway: 0,
        beat: "breath"
    }
};
const ALIAS = {
    lemas: "weak",
    panik: "panic",
    sesak: "suffocate",
    pusing: "dizzy",
    dingin: "cold",
    pingsan: "faint"
};
const gauss = (x, w)=>Math.exp(-((x / w) ** 2));
const beatAt = (kind, t, hz)=>{
    const p = t * hz % 1;
    if (kind === "heart") return gauss(p, 0.07) + 0.6 * gauss(p - 0.27, 0.07);
    if (kind === "shiver") return 0.5 + 0.5 * Math.sin(2 * Math.PI * t * hz) * Math.sin(2 * Math.PI * t * hz * 0.37);
    return 0.5 + 0.5 * Math.sin(2 * Math.PI * (t * hz - 0.25));
};
let SOFT = null, LINE = null;
const softTex = ()=>SOFT ??= (()=>{
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(0.35, "rgba(255,255,255,.55)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    })();
const lineTex = ()=>LINE ??= (()=>{
        const c = document.createElement("canvas");
        c.width = 8;
        c.height = 32;
        const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 32);
        gr.addColorStop(0, "rgba(255,255,255,0)");
        gr.addColorStop(0.5, "rgba(255,255,255,1)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 8, 32);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    })();
class QuadBatch {
    max;
    mesh;
    geo = new THREE.BufferGeometry();
    pos;
    clr;
    uv;
    n = 0;
    cr = new THREE.Vector3();
    cu = new THREE.Vector3();
    cp = new THREE.Vector3();
    t1 = new THREE.Vector3();
    t2 = new THREE.Vector3();
    t3 = new THREE.Vector3();
    constructor(max, tex, additive, offset = false){
        this.max = max;
        this.pos = new Float32Array(max * 12);
        this.clr = new Float32Array(max * 16);
        this.uv = new Float32Array(max * 8);
        const idx = new Uint32Array(max * 6);
        for(let i = 0; i < max; i++){
            const o = i * 4;
            idx.set([
                o,
                o + 1,
                o + 2,
                o,
                o + 2,
                o + 3
            ], i * 6);
        }
        this.geo.setIndex(new THREE.BufferAttribute(idx, 1));
        this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
        this.geo.setAttribute("color", new THREE.BufferAttribute(this.clr, 4).setUsage(THREE.DynamicDrawUsage));
        this.geo.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage));
        const m = new THREE.MeshBasicMaterial({
            map: tex,
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false,
            toneMapped: false,
            blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
            polygonOffset: offset,
            polygonOffsetFactor: offset ? -2 : 0,
            polygonOffsetUnits: offset ? -2 : 0
        });
        this.mesh = new THREE.Mesh(this.geo, m);
        this.mesh.frustumCulled = false;
        this.mesh.layers.set(NOINK);
        this.mesh.renderOrder = 3;
        this.mesh.userData.fx = true;
    }
    begin(cam) {
        this.n = 0;
        cam.matrixWorld.extractBasis(this.cr, this.cu, this.t1);
        this.cp.setFromMatrixPosition(cam.matrixWorld);
    }
    put(i, k, x, y, z, c, a, u, v) {
        const o = i * 4 + k;
        this.pos[o * 3] = x;
        this.pos[o * 3 + 1] = y;
        this.pos[o * 3 + 2] = z;
        this.clr[o * 4] = c[0];
        this.clr[o * 4 + 1] = c[1];
        this.clr[o * 4 + 2] = c[2];
        this.clr[o * 4 + 3] = a;
        this.uv[o * 2] = u;
        this.uv[o * 2 + 1] = v;
    }
    dot(p, size, c, a, rot = 0) {
        if (this.n >= this.max || a <= 0.002) return;
        const i = this.n++, s = size / 2, co = Math.cos(rot) * s, si = Math.sin(rot) * s, r = this.cr, u = this.cu;
        const ox = [
            -co + si,
            co + si,
            co - si,
            -co - si
        ], oy = [
            -si - co,
            si - co,
            si + co,
            -si + co
        ];
        for(let k = 0; k < 4; k++)this.put(i, k, p.x + r.x * ox[k] + u.x * oy[k], p.y + r.y * ox[k] + u.y * oy[k], p.z + r.z * ox[k] + u.z * oy[k], c, a, k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0);
    }
    seg(p0, p1, w0, w1, c, a0, a1 = a0) {
        if (this.n >= this.max || a0 <= 0.002 && a1 <= 0.002) return;
        const i = this.n++, d = this.t1.subVectors(p1, p0), v = this.t2.addVectors(p0, p1).multiplyScalar(0.5).sub(this.cp), s = this.t3.crossVectors(d, v);
        if (s.lengthSq() < 1e-12) s.copy(this.cu);
        s.normalize();
        this.put(i, 0, p0.x - s.x * w0 / 2, p0.y - s.y * w0 / 2, p0.z - s.z * w0 / 2, c, a0, 0, 0);
        this.put(i, 1, p1.x - s.x * w1 / 2, p1.y - s.y * w1 / 2, p1.z - s.z * w1 / 2, c, a1, 1, 0);
        this.put(i, 2, p1.x + s.x * w1 / 2, p1.y + s.y * w1 / 2, p1.z + s.z * w1 / 2, c, a1, 1, 1);
        this.put(i, 3, p0.x + s.x * w0 / 2, p0.y + s.y * w0 / 2, p0.z + s.z * w0 / 2, c, a0, 0, 1);
    }
    end() {
        this.geo.setDrawRange(0, this.n * 6);
        for (const k of [
            "position",
            "color",
            "uv"
        ])this.geo.getAttribute(k).needsUpdate = true;
    }
}
const V = (p)=>new THREE.Vector3(p[0], p[1], p[2]);
const pathAt = (pts, s, out)=>{
    if (pts.length === 1) return out.copy(pts[0]);
    const L = [
        0
    ];
    for(let i = 1; i < pts.length; i++)L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const t = clamp01m(s) * L[L.length - 1];
    let i = 1;
    while(i < L.length - 1 && L[i] < t)i++;
    return out.lerpVectors(pts[i - 1], pts[i], (t - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]));
};
class FlowFx {
    group = new THREE.Group();
    soft;
    line;
    glow;
    spec;
    tmp = new THREE.Vector3();
    tmp2 = new THREE.Vector3();
    tmp3 = new THREE.Vector3();
    pts;
    crack = [];
    constructor(spec){
        this.spec = spec;
        const k = spec.kind;
        this.soft = new QuadBatch(k === "gas" ? 220 : k === "dust" ? 260 : 120, softTex(), k === "current");
        this.line = new QuadBatch(900, lineTex(), k === "current", k === "crack");
        this.glow = new QuadBatch(900, lineTex(), true);
        this.group.add(this.glow.mesh, this.line.mesh, this.soft.mesh);
        const f = spec.from ?? [
            0,
            0,
            0
        ], to = spec.to ?? [
            f[0],
            f[1] + 1,
            f[2]
        ];
        this.pts = (spec.path ?? [
            f,
            to
        ]).map(V);
        if (spec.arc) {
            const n = this.pts.length, mid = [
                ...this.pts
            ];
            if (n === 2) {
                const m = this.pts[0].clone().lerp(this.pts[1], 0.5);
                m.y -= spec.arc;
                mid.splice(1, 0, m);
                this.pts = mid;
            }
        }
        if (k === "crack") this.buildCrack();
    }
    buildCrack() {
        const s = this.spec, o = V(s.from ?? [
            0,
            0,
            0
        ]), n = V(s.normal ?? [
            0,
            0,
            1
        ]).normalize(), seed = s.seed ?? 3;
        const t1 = new THREE.Vector3().crossVectors(n, Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(), t2 = new THREE.Vector3().crossVectors(n, t1);
        const len = s.len ?? 0.6, walk = (start, ang, L, k)=>{
            const out = [
                start.clone()
            ], steps = Math.max(6, Math.round(L / 0.03));
            let a = ang;
            const p = start.clone();
            for(let i = 0; i < steps; i++){
                a += (rnd(seed, k * 100 + i) - 0.5) * 1.1;
                p.addScaledVector(t1, Math.cos(a) * L / steps).addScaledVector(t2, Math.sin(a) * L / steps);
                out.push(p.clone().addScaledVector(n, 0.004));
            }
            return out;
        };
        const main = walk(o, rnd(seed, 1) * 6.28, len, 1);
        this.crack.push(main);
        for(let b = 0; b < (s.branches ?? 4); b++){
            const at = Math.floor(rnd(seed, 50 + b) * (main.length - 3)) + 2, base = main[at];
            const ang = Math.atan2(main[at + 1].dot(t2) - base.dot(t2), main[at + 1].dot(t1) - base.dot(t1)) + (rnd(seed, 70 + b) < 0.5 ? -1 : 1) * (0.6 + rnd(seed, 90 + b) * 0.7);
            this.crack.push(walk(base, ang, len * (0.25 + rnd(seed, 110 + b) * 0.35), 5 + b));
        }
    }
    update(cam, f, k) {
        const s = this.spec, t = f / 30, a = k * (s.opacity ?? 1);
        this.soft.begin(cam);
        this.line.begin(cam);
        this.glow.begin(cam);
        const P = this.tmp, Q = this.tmp2, R = this.tmp3, seed = s.seed ?? 1;
        if (s.kind === "gas") {
            const n = s.count ?? 70, base = V(s.from ?? [
                0,
                0,
                0
            ]), dir = V(s.dir ?? (s.to ? [
                s.to[0] - base.x,
                s.to[1] - base.y,
                s.to[2] - base.z
            ] : [
                0,
                1,
                0
            ])), len = Math.max(0.3, dir.length()), d = dir.normalize();
            const side1 = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0));
            if (side1.lengthSq() < 1e-4) side1.set(1, 0, 0);
            side1.normalize();
            const side2 = new THREE.Vector3().crossVectors(d, side1);
            const c = col(s.color ?? "#cfdad2"), life = 2.4 / Math.max(0.2, s.speed ?? 1);
            for(let i = 0; i < n; i++){
                const age = (rnd(seed, i) + t / life) % 1, e = age * len * (s.dir ? 2 : 1), sp = (s.spread ?? 0.35) * age;
                P.copy(base).addScaledVector(d, e).addScaledVector(side1, (rnd(seed, i, 1) - 0.5) * 2 * sp + Math.sin(t * 1.3 + i) * 0.05 * age).addScaledVector(side2, (rnd(seed, i, 2) - 0.5) * 2 * sp);
                P.y += (s.sink ? -1 : 1) * age * age * 0.5;
                this.soft.dot(P, (s.size ?? 0.35) * (0.2 + 0.8 * age), c, a * 0.4 * Math.pow(Math.sin(Math.PI * age), 1.2), rnd(seed, i, 3) * 6.28 + t * 0.3);
            }
        } else if (s.kind === "dust") {
            const n = s.count ?? 110, base = V(s.from ?? [
                0,
                1,
                0
            ]), box = s.box ?? [
                2,
                1.5,
                2
            ], c = col(s.color ?? "#fff1d2");
            for(let i = 0; i < n; i++){
                P.set(base.x + (rnd(seed, i) - 0.5) * box[0] + Math.sin(t * 0.4 + i * 1.7) * 0.12, base.y + (rnd(seed, i, 1) - 0.5) * box[1] + Math.sin(t * 0.3 + i * 0.9) * 0.08 - t * 0.03 * (1 + rnd(seed, i, 4)) % box[1] * 0.0, base.z + (rnd(seed, i, 2) - 0.5) * box[2] + Math.cos(t * 0.35 + i * 1.3) * 0.12);
                const tw = 0.35 + 0.65 * Math.pow(Math.sin(t * (0.8 + rnd(seed, i, 5)) + i), 2);
                this.soft.dot(P, (s.size ?? 0.014) * (0.6 + rnd(seed, i, 6)), c, a * tw * 0.9);
            }
        } else if (s.kind === "water" || s.kind === "air") {
            const water = s.kind === "water", n = s.lines ?? (water ? 6 : 10), c = col(s.color ?? (water ? "#6fc3ff" : "#e8f0ff")), w = s.width ?? (water ? 0.025 : 0.01), tail = water ? 0.32 : 0.22, spd = (s.speed ?? 1) * (water ? 0.9 : 1.4);
            const dir = new THREE.Vector3().subVectors(this.pts[this.pts.length - 1], this.pts[0]);
            const L = Math.max(0.3, dir.length());
            dir.normalize();
            const sx = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
            if (sx.lengthSq() < 1e-4) sx.set(1, 0, 0);
            sx.normalize();
            const sy = new THREE.Vector3().crossVectors(dir, sx);
            for(let i = 0; i < n; i++){
                const off1 = (rnd(seed, i) - 0.5) * 2 * (s.spread ?? 0.12), off2 = (rnd(seed, i, 1) - 0.5) * 2 * (s.spread ?? 0.12), head = (rnd(seed, i, 2) + t * spd / L * 0.5) % 1.0, wob = rnd(seed, i, 3) * 6.28;
                const SEG = 9;
                let prev = null;
                for(let j = 0; j <= SEG; j++){
                    const sj = head - tail * (1 - j / SEG);
                    if (sj < 0 || sj > 1) {
                        prev = null;
                        continue;
                    }
                    pathAt(this.pts, sj, P);
                    const amp = water ? 0.015 : 0.035;
                    P.addScaledVector(sx, off1 + Math.sin(sj * 9 + t * 3 + wob) * amp).addScaledVector(sy, off2 + Math.cos(sj * 7 + t * 2.4 + wob) * amp);
                    const fade = j / SEG * Math.sin(Math.PI * clamp01m(sj));
                    if (prev) this.line.seg(prev, P, w * (j - 1) / SEG, w * j / SEG, c, a * (water ? 0.75 : 0.45) * fade * (j - 1) / SEG, a * (water ? 0.75 : 0.45) * fade);
                    if (!prev) prev = new THREE.Vector3();
                    prev.copy(P);
                }
                if (water) {
                    pathAt(this.pts, clamp01m(head), P);
                    P.addScaledVector(sx, off1).addScaledVector(sy, off2);
                    this.soft.dot(P, w * 1.6, c, a * 0.8 * Math.sin(Math.PI * clamp01m(head)));
                }
            }
        } else if (s.kind === "current") {
            const arcs = s.arcs ?? 3, jit = s.jit ?? 0.05, key = Math.floor(f / 2), on = rnd(seed, key, 9) > 0.3 ? 1 : 0.0, c = col(s.color ?? "#dff7ff", 3.0), g = col("#4cc8ff", 1.6);
            const dir = new THREE.Vector3().subVectors(this.pts[this.pts.length - 1], this.pts[0]), L = dir.length();
            dir.normalize();
            const sx = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
            if (sx.lengthSq() < 1e-4) sx.set(1, 0, 0);
            sx.normalize();
            const sy = new THREE.Vector3().crossVectors(dir, sx);
            for(let i = 0; i < arcs; i++){
                const SEG = 14;
                let prev = new THREE.Vector3();
                let first = true;
                const flick = on * (0.55 + 0.45 * rnd(seed, key, 20 + i));
                for(let j = 0; j <= SEG; j++){
                    const u = j / SEG;
                    pathAt(this.pts, u, P);
                    const env = Math.sin(Math.PI * u);
                    P.addScaledVector(sx, (rnd(seed, key * 31 + j, 40 + i) - 0.5) * 2 * jit * env * (1 + L * 0.3)).addScaledVector(sy, (rnd(seed, key * 31 + j, 70 + i) - 0.5) * 2 * jit * env * (1 + L * 0.3));
                    if (!first) {
                        this.glow.seg(prev, P, 0.07, 0.07, g, a * 0.5 * flick);
                        this.line.seg(prev, P, 0.012, 0.012, c, a * flick);
                    }
                    prev.copy(P);
                    first = false;
                }
            }
            for (const e of [
                0,
                1
            ]){
                pathAt(this.pts, e, P);
                this.soft.dot(P, 0.18 + 0.1 * rnd(seed, key, 5), g, a * 0.9 * on);
            }
            for(let i = 0; i < 10; i++){
                const age = (rnd(seed, i, 50) + t * 2.2) % 1;
                pathAt(this.pts, 1, P);
                P.addScaledVector(sx, (rnd(seed, i, 51) - 0.5) * age * 0.6).addScaledVector(sy, (rnd(seed, i, 52) - 0.2) * age * 0.6);
                P.y -= age * age * 0.3;
                this.soft.dot(P, 0.02, c, a * (1 - age) * on);
            }
        } else if (s.kind === "crack") {
            const grow = ss(k), w = s.width ?? 0.007;
            let total = 0;
            for (const p of this.crack)total += p.length;
            const dark = col("#08090b"), lite = col("#f1ece2");
            let shown = grow * total;
            for (const poly of this.crack){
                const take = Math.min(poly.length - 1, Math.floor(shown));
                shown = Math.max(0, shown - poly.length);
                for(let i = 0; i < take; i++){
                    const u = i / (poly.length - 1), wi = w * (1 - 0.7 * u);
                    this.line.seg(poly[i], poly[i + 1], wi * 2.4, wi * 2.4, lite, 0.10 * a);
                    this.line.seg(poly[i], poly[i + 1], wi * 1.4, wi * 1.0, dark, 0.92 * a);
                }
            }
        }
        this.soft.end();
        this.line.end();
        this.glow.end();
        void Q;
        void R;
    }
}
class Arrow3D {
    group = new THREE.Group();
    shaft;
    head;
    mat;
    spec;
    constructor(spec){
        this.spec = spec;
        const c = col(spec.color ?? "#ffb020", 2.2);
        this.mat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(c[0], c[1], c[2]),
            toneMapped: false,
            fog: false
        });
        this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1), this.mat);
        this.head = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 14), this.mat);
        for (const m of [
            this.shaft,
            this.head
        ]){
            m.layers.set(NOINK);
            m.userData.fx = true;
            this.group.add(m);
        }
    }
    update(f, k) {
        const s = this.spec, a = V(s.from), b = V(s.to), d = new THREE.Vector3().subVectors(b, a), L = d.length();
        d.normalize();
        const w = (s.width ?? 0.03) / 2, hl = Math.min(0.26, L * 0.32), hr = w * 3.2, pulse = s.pulse === false ? 0 : Math.sin(f / 30 * 6.0) * 0.04 * L, grow = ss(k);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), shift = d.clone().multiplyScalar(pulse), tipLen = L * grow;
        this.group.position.copy(a).add(shift);
        this.group.quaternion.copy(q);
        const sl = Math.max(0.001, tipLen - hl);
        this.shaft.scale.set(w, sl, w);
        this.shaft.position.set(0, sl / 2, 0);
        this.head.scale.set(hr, hl * (tipLen > hl ? 1 : tipLen / hl), hr);
        this.head.position.set(0, sl + hl * 0.5 * (tipLen > hl ? 1 : tipLen / hl), 0);
    }
}
let SIL = null;
const silTex = ()=>SIL ??= (()=>{
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 640;
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(128, 62, 40, 0, 7);
        g.fill();
        g.beginPath();
        g.moveTo(98, 112);
        g.quadraticCurveTo(64, 120, 62, 190);
        g.lineTo(58, 330);
        g.lineTo(84, 334);
        g.lineTo(92, 215);
        g.lineTo(100, 215);
        g.lineTo(100, 350);
        g.lineTo(104, 612);
        g.lineTo(122, 622);
        g.lineTo(128, 400);
        g.lineTo(134, 622);
        g.lineTo(152, 612);
        g.lineTo(156, 350);
        g.lineTo(156, 215);
        g.lineTo(164, 215);
        g.lineTo(172, 334);
        g.lineTo(198, 330);
        g.lineTo(194, 190);
        g.quadraticCurveTo(192, 120, 158, 112);
        g.closePath();
        g.fill();
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    })();
class Silhouette {
    spec;
    mesh;
    constructor(spec){
        this.spec = spec;
        const h = spec.height ?? 1.75, g = new THREE.PlaneGeometry(h * 0.4, h);
        g.translate(0, h / 2, 0);
        const m = new THREE.MeshBasicMaterial({
            map: silTex(),
            alphaTest: 0.5,
            side: THREE.DoubleSide,
            color: new THREE.Color(spec.color ?? "#0c0e13"),
            fog: true
        });
        this.mesh = new THREE.Mesh(g, m);
        this.mesh.layers.set(NOINK);
        this.mesh.renderOrder = 1;
        this.mesh.userData.silhouette = true;
        if (spec.flip) this.mesh.scale.x = -1;
        this.mesh.position.set(...spec.at);
    }
}
const isCard = (m)=>{
    const mat = m.material;
    return !!(m.userData.person || m.userData.card || m.userData.silhouette || !Array.isArray(mat) && mat.alphaTest && mat.map && m.layers.mask === 1 << NOINK);
};
class Cut {
    items = [];
    hidden = [];
    plane = new THREE.Plane();
    on = false;
    apply(spec, root, renderer, f) {
        const ax = spec.axis ? ({
            x: [
                1,
                0,
                0
            ],
            y: [
                0,
                1,
                0
            ],
            z: [
                0,
                0,
                1
            ]
        })[spec.axis] : null;
        let nr, pt;
        const at = spec.sweep ? lerp(spec.sweep.from, spec.sweep.to, ss((f - spec.a) / (spec.sweep.frames ?? Math.max(1, spec.b - spec.a)))) : spec.at ?? 0;
        if (ax) {
            nr = new THREE.Vector3(...ax).multiplyScalar(spec.remove ?? 1);
            pt = new THREE.Vector3(...ax).multiplyScalar(at);
        } else {
            nr = V(spec.normal ?? [
                0,
                0,
                1
            ]).normalize();
            pt = V(spec.point ?? [
                0,
                0,
                0
            ]);
            if (spec.sweep) pt.addScaledVector(nr, at);
        }
        this.plane.set(nr.clone().negate(), nr.dot(pt));
        if (this.on) return;
        this.on = true;
        renderer.localClippingEnabled = true;
        const cm = (m)=>{
            const c = m.clone();
            c.clippingPlanes = [
                this.plane
            ];
            c.clipShadows = true;
            return c;
        };
        const capMat = new THREE.MeshBasicMaterial({
            color: spec.capColor ?? "#d7d2c6",
            side: THREE.BackSide,
            clippingPlanes: [
                this.plane
            ],
            fog: false
        });
        for (const name of spec.targets){
            const o = root.getObjectByName(name);
            if (!o) {
                console.warn(`CUTAWAY: no object named "${name}" in the world`);
                continue;
            }
            o.traverse((m)=>{
                const me = m;
                if (!me.isMesh || me.userData.fx || me.userData.cap) return;
                if (isCard(me)) {
                    console.warn(`CUTAWAY: "${name}" contains a character / card: people are never cut, skipped`);
                    return;
                }
                const orig = me.material;
                me.material = Array.isArray(orig) ? orig.map(cm) : cm(orig);
                let cap = null;
                if (!me.isInstancedMesh) {
                    cap = new THREE.Mesh(me.geometry, capMat);
                    cap.userData.cap = true;
                    cap.layers.mask = me.layers.mask;
                    cap.castShadow = false;
                    cap.receiveShadow = false;
                    me.add(cap);
                }
                this.items.push({
                    mesh: me,
                    orig,
                    cap
                });
            });
        }
        for (const name of spec.hide ?? []){
            const o = root.getObjectByName(name);
            if (o) {
                this.hidden.push({
                    o,
                    v: o.visible
                });
                o.visible = false;
            } else console.warn(`CUTAWAY: no object named "${name}" to hide`);
        }
    }
    restore() {
        if (!this.on) return;
        for (const it of this.items){
            const cur = it.mesh.material;
            (Array.isArray(cur) ? cur : [
                cur
            ]).forEach((m)=>m.dispose());
            it.mesh.material = it.orig;
            if (it.cap) it.mesh.remove(it.cap);
        }
        for (const h of this.hidden)h.o.visible = h.v;
        this.items = [];
        this.hidden = [];
        this.on = false;
    }
}
const BLUR_FRAG = `
uniform mat4 uInvVP; uniform mat4 uVPa; uniform mat4 uVPb; uniform float uOn; uniform float uMaxPx;
float mbNoise(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor){
  if (uOn < 0.5) { outputColor = inputColor; return; }
  vec4 w = uInvVP * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);          // world position of this pixel (homogeneous: sky at the far plane works too)
  vec4 pa = uVPa * w, pb = uVPb * w;
  vec2 v = (pb.xy / pb.w - pa.xy / pa.w) * 0.5;                            // uv travelled while the shutter is open
  float px = length(v * resolution), cap = uMaxPx * resolution.x / 1080.0;
  if (px > cap) v *= cap / px;
  if (px < 0.75) { outputColor = inputColor; return; }
  float jit = mbNoise(gl_FragCoord.xy);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 20; i++) { float t = (float(i) + jit) / 20.0 - 0.5; acc += texture2D(inputBuffer, clamp(uv + v * t, vec2(0.001), vec2(0.999))).rgb; }
  outputColor = vec4(acc / 20.0, inputColor.a);
}`;
class BlurEffect extends Effect {
    constructor(){
        super("MotionBlurEffect", BLUR_FRAG, {
            blendFunction: BlendFunction.NORMAL,
            attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
            uniforms: new Map([
                [
                    "uInvVP",
                    new THREE.Uniform(new THREE.Matrix4())
                ],
                [
                    "uVPa",
                    new THREE.Uniform(new THREE.Matrix4())
                ],
                [
                    "uVPb",
                    new THREE.Uniform(new THREE.Matrix4())
                ],
                [
                    "uOn",
                    new THREE.Uniform(0)
                ],
                [
                    "uMaxPx",
                    new THREE.Uniform(140)
                ]
            ])
        });
    }
    u(k) {
        return this.uniforms.get(k);
    }
}
const poseCam = (h, c, real)=>{
    h.position.set(...c.pos);
    h.up.set(0, 1, 0);
    h.lookAt(c.look[0], c.look[1], c.look[2]);
    h.rotateZ(c.roll ?? 0);
    h.fov = c.fov;
    h.near = real.near;
    h.far = real.far;
    h.aspect = real.aspect;
    h.updateProjectionMatrix();
    h.updateMatrixWorld();
    return new THREE.Matrix4().multiplyMatrices(h.projectionMatrix, h.matrixWorldInverse);
};
const HOLO_VS = `
varying vec3 vN; varying vec3 vW;
void main() {
  #ifdef USE_INSTANCING
    mat4 mm = modelMatrix * instanceMatrix;
  #else
    mat4 mm = modelMatrix;
  #endif
  vec4 wp = mm * vec4(position, 1.0); vW = wp.xyz; vN = mat3(mm) * normal;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const HOLO_FS = `
uniform vec3 uColor; uniform float uOp; uniform float uRim; uniform float uK; uniform float uT;
varying vec3 vN; varying vec3 vW;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float fr = pow(1.0 - abs(dot(normalize(vN), V)), 2.0);
  float sc = 0.5 + 0.5 * sin(vW.y * 38.0 - uT * 2.5);
  float a = (uOp * (0.8 + 0.4 * sc) + uRim * fr * 0.55) * uK;
  gl_FragColor = vec4(uColor * (1.0 + 1.6 * fr), clamp(a, 0.0, 1.0));
}`;
const GATE_VS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const GATE_FS = `
uniform vec3 uColor; uniform float uK; varying vec2 vUv;
void main() {
  float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float frame = smoothstep(0.025, 0.0, e), halo = smoothstep(0.12, 0.0, e) * 0.18;
  gl_FragColor = vec4(uColor * (1.2 + frame), clamp((0.07 + halo + 0.85 * frame) * uK, 0.0, 1.0));
}`;
class XrayFx {
    spec;
    group = new THREE.Group();
    on = false;
    shell;
    gate = null;
    gateMat = null;
    items = [];
    glows = [];
    fills = [];
    box = new THREE.Box3();
    constructor(spec){
        this.spec = spec;
        const c = col(spec.color ?? "#37e8ff");
        const mk = (vs, fs, extra)=>new THREE.ShaderMaterial({
                vertexShader: vs,
                fragmentShader: fs,
                uniforms: {
                    uColor: new THREE.Uniform(new THREE.Color(c[0], c[1], c[2])),
                    uK: new THREE.Uniform(0),
                    ...extra
                },
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                toneMapped: false,
                fog: false
            });
        this.shell = mk(HOLO_VS, HOLO_FS, {
            uOp: new THREE.Uniform(spec.opacity ?? 0.16),
            uRim: new THREE.Uniform(spec.rim ?? 1.3),
            uT: new THREE.Uniform(0)
        });
        for (const fl of spec.fill ?? []){
            const [nx, ny, nz] = fl.cells ?? [
                4,
                2,
                2
            ], n = nx * ny * nz, gap = fl.gap ?? 0.08, cs = [
                fl.size[0] / nx,
                fl.size[1] / ny,
                fl.size[2] / nz
            ], cc = col(fl.color ?? "#ffd23c", fl.glow ?? 1.5);
            const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.9,
                toneMapped: false,
                fog: false
            }), n);
            const m4 = new THREE.Matrix4(), cl = new THREE.Color();
            let i = 0;
            for(let iy = 0; iy < ny; iy++)for(let ix = 0; ix < nx; ix++)for(let iz = 0; iz < nz; iz++, i++){
                m4.compose(new THREE.Vector3(fl.at[0] - fl.size[0] / 2 + (ix + 0.5) * cs[0], fl.at[1] - fl.size[1] / 2 + (iy + 0.5) * cs[1], fl.at[2] - fl.size[2] / 2 + (iz + 0.5) * cs[2]), new THREE.Quaternion(), new THREE.Vector3(cs[0] * (1 - gap), cs[1] * (1 - gap), cs[2] * (1 - gap)));
                im.setMatrixAt(i, m4);
                const v = 0.86 + 0.28 * rnd(7, i);
                im.setColorAt(i, cl.setRGB(cc[0] * v, cc[1] * v, cc[2] * v));
            }
            im.count = 0;
            im.frustumCulled = false;
            im.layers.set(NOINK);
            im.userData.fx = true;
            im.renderOrder = 2;
            this.fills.push({
                mesh: im,
                n,
                spec: fl
            });
            this.group.add(im);
        }
    }
    apply(root) {
        if (this.on) return;
        this.on = true;
        const s = this.spec, lc = col(s.color ?? "#37e8ff", 1.5);
        for (const name of s.targets){
            const o = root.getObjectByName(name);
            if (!o) {
                console.warn(`XRAY: no object named "${name}" in the world`);
                continue;
            }
            o.traverse((m)=>{
                const me = m;
                if (!me.isMesh || me.userData.fx) return;
                if (isCard(me)) {
                    console.warn(`XRAY: "${name}" contains a character / card: people are never turned into a hologram, skipped`);
                    return;
                }
                let lines = null;
                if (s.lines !== false && !me.isInstancedMesh && me.geometry.attributes.position.count < 200000) {
                    lines = new THREE.LineSegments(new THREE.EdgesGeometry(me.geometry, 28), new THREE.LineBasicMaterial({
                        color: new THREE.Color(lc[0], lc[1], lc[2]),
                        transparent: true,
                        opacity: 0,
                        blending: THREE.AdditiveBlending,
                        depthWrite: false,
                        toneMapped: false,
                        fog: false
                    }));
                    lines.layers.mask = me.layers.mask;
                    lines.userData.fx = true;
                    lines.renderOrder = 3;
                    me.add(lines);
                }
                this.items.push({
                    mesh: me,
                    orig: me.material,
                    cast: me.castShadow,
                    lines
                });
                me.material = this.shell;
                me.castShadow = false;
            });
        }
        for (const name of s.inside ?? []){
            const o = root.getObjectByName(name);
            if (!o) {
                console.warn(`XRAY: no object named "${name}" in inside`);
                continue;
            }
            o.traverse((m)=>{
                const me = m;
                if (!me.isMesh || me.userData.fx || isCard(me) || Array.isArray(me.material)) return;
                const orig = me.material;
                if (!("emissive" in orig)) return;
                const mine = orig.clone();
                mine.emissive = orig.color.clone();
                mine.emissiveIntensity = (s.glow ?? 0.6) * 1.2;
                me.material = mine;
                this.glows.push({
                    mat: mine,
                    mesh: me,
                    orig,
                    mine
                });
            });
        }
        this.box.makeEmpty();
        for (const it of this.items)this.box.expandByObject(it.mesh);
        if (s.scan) {
            const ax = s.scan.axis, sz = this.box.getSize(new THREE.Vector3()), ctr = this.box.getCenter(new THREE.Vector3());
            this.gateMat = new THREE.ShaderMaterial({
                vertexShader: GATE_VS,
                fragmentShader: GATE_FS,
                uniforms: {
                    uColor: new THREE.Uniform(this.shell.uniforms.uColor.value.clone()),
                    uK: new THREE.Uniform(0)
                },
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                toneMapped: false,
                fog: false
            });
            this.gate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.gateMat);
            this.gate.layers.set(NOINK);
            this.gate.userData.fx = true;
            this.gate.renderOrder = 4;
            this.gate.frustumCulled = false;
            const [w, h] = s.scan.size ?? (ax === "x" ? [
                sz.z + 0.3,
                sz.y + 0.3
            ] : ax === "y" ? [
                sz.x + 0.3,
                sz.z + 0.3
            ] : [
                sz.x + 0.3,
                sz.y + 0.3
            ]);
            this.gate.scale.set(w, h, 1);
            this.gate.userData.ctr = ctr;
            this.gate.userData.ax = ax;
            if (ax === "x") this.gate.rotation.y = Math.PI / 2;
            else if (ax === "y") this.gate.rotation.x = -Math.PI / 2;
            this.group.add(this.gate);
        }
    }
    restore() {
        if (!this.on) return;
        for (const it of this.items){
            it.mesh.material = it.orig;
            it.mesh.castShadow = it.cast;
            if (it.lines) {
                it.mesh.remove(it.lines);
                it.lines.geometry.dispose();
                it.lines.material.dispose();
            }
        }
        for (const g of this.glows){
            g.mesh.material = g.orig;
            g.mine.dispose();
        }
        if (this.gate) {
            this.group.remove(this.gate);
            this.gate.geometry.dispose();
            this.gateMat.dispose();
            this.gate = null;
        }
        this.items = [];
        this.glows = [];
        this.on = false;
    }
    update(f, k) {
        const s = this.spec, t = f / 30, prog = clamp01m((f - s.a) / Math.max(1, s.b - s.a));
        this.shell.uniforms.uK.value = k;
        this.shell.uniforms.uT.value = t;
        for (const it of this.items)if (it.lines) it.lines.material.opacity = 0.85 * k;
        for (const fl of this.fills){
            const fi = fl.spec.fillIn ?? 24, u = fi <= 0 ? 1 : clamp01m((f - s.a - 4) / fi);
            fl.mesh.count = Math.round(fl.n * ss(u));
            fl.mesh.visible = fl.mesh.count > 0;
            fl.mesh.material.opacity = 0.9 * k;
        }
        if (this.gate && s.scan) {
            const ax = s.scan.axis, ctr = this.gate.userData.ctr, i = ax === "x" ? 0 : ax === "y" ? 1 : 2, lo = this.box.min.getComponent(i) - 0.15, hi = this.box.max.getComponent(i) + 0.15;
            const pos = lerp(s.scan.from ?? lo, s.scan.to ?? hi, ss(prog));
            this.gate.position.copy(ctr).setComponent(i, pos);
            this.gateMat.uniforms.uK.value = k * Math.sin(Math.PI * clamp01m(prog)) ** 0.5;
        }
    }
}
export const modesNeed = (specs)=>{
    const screen = specs.some((s)=>s.mode === "HIGHLIGHT" || s.mode === "PERCEPTION_FX"), lapse = specs.some((s)=>s.mode === "TIMELAPSE"), blur = specs.some((s)=>s.mode === "MOTION_BLUR");
    return {
        screen,
        lapse,
        blur,
        any: specs.length > 0
    };
};
const ramp = (s, f)=>ss(Math.min((f - s.a + 1) / Math.max(1, s.in ?? 8), (s.b - f) / Math.max(1, s.out ?? 8)));
const REMOVED = {
    LABEL: "the floating tag is gone: put the words in the world (LABELS in engine/labels.ts: sign, banner, price tag, painted word; docs/diorama.md)",
    HUD_TIMELAPSE: "the corner HUD is gone: use { mode: \"TIMELAPSE\", a, b, world: { sun } } (the world changes, nothing is drawn on screen; docs/visual-modes.md section 6)"
};
const warned = new Set();
export class ModeRig {
    r;
    scene;
    cam;
    root;
    shots;
    camAt;
    pass = null;
    passes = [];
    fxEffect;
    blurFx = null;
    mask = null;
    specs;
    cuts = new Map();
    flows = new Map();
    arrows = new Map();
    sils = new Map();
    group = new THREE.Group();
    xrays = new Map();
    hA = new THREE.PerspectiveCamera();
    hB = new THREE.PerspectiveCamera();
    blurWarned = false;
    variants = new WeakMap();
    constructor(r, scene, cam, root, specs, shots, camAt){
        this.r = r;
        this.scene = scene;
        this.cam = cam;
        this.root = root;
        this.shots = shots;
        this.camAt = camAt;
        for (const s of specs){
            const why = REMOVED[s.mode];
            if (why && !warned.has(s.mode)) {
                warned.add(s.mode);
                console.warn(`${s.mode}: removed, the spec is ignored: ${why}`);
            }
        }
        this.specs = specs.map((s)=>({
                ...s,
                shot: s.shot ?? (shots.find((x)=>s.a >= x.a && s.a < x.b) ?? shots[shots.length - 1]).id
            }));
        const need = modesNeed(this.specs), screen = need.screen, W = r.domElement.width, H = r.domElement.height;
        if (screen) this.mask = new THREE.WebGLRenderTarget(W, H, {
            samples: 4,
            depthBuffer: true,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter
        });
        this.fxEffect = new ModeEffect(this.mask ? this.mask.texture : new THREE.Texture());
        if (need.blur) {
            this.blurFx = new BlurEffect();
            this.passes.push(new EffectPass(cam, this.blurFx));
        }
        if (screen) {
            this.pass = new EffectPass(cam, this.fxEffect);
            this.passes.push(this.pass);
        }
        this.group.name = "modeRig";
        this.group.userData.fx = true;
        scene.add(this.group);
    }
    updateBlur(id, f, s) {
        const b = this.blurFx;
        b.u("uOn").value = 0;
        if (!s) return;
        if (!this.camAt) {
            if (!this.blurWarned) {
                this.blurWarned = true;
                console.warn("MOTION_BLUR: pass story.ts camAt to the ModeRig (main.js does) or the blur has no camera to read");
            }
            return;
        }
        const sh = this.shots.find((x)=>x.id === id), sw = clamp01m(s.shutter ?? 0.5) * ramp(s, f), fa = Math.max(sh ? sh.a : f, f - sw / 2), fb = Math.min(sh ? sh.b - 1 : f, f + sw / 2);
        if (fb - fa < 1e-3) return;
        const vpA = poseCam(this.hA, this.camAt(id, fa), this.cam), vpB = poseCam(this.hB, this.camAt(id, fb), this.cam);
        const real = this.cam, W = this.r.domElement.width, H = this.r.domElement.height, c0 = new THREE.Vector3(), ray = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3();
        c0.setFromMatrixPosition(real.matrixWorld);
        let px = 0;
        const dist = 4;
        for (const [x, y] of [
            [
                0,
                0
            ],
            [
                0.7,
                0.7
            ],
            [
                -0.7,
                0.7
            ],
            [
                0.7,
                -0.7
            ],
            [
                -0.7,
                -0.7
            ]
        ]){
            ray.set(x, y, 0.5).unproject(real).sub(c0).normalize();
            p.copy(c0).addScaledVector(ray, dist);
            q.copy(p);
            p.applyMatrix4(vpA);
            q.applyMatrix4(vpB);
            px = Math.max(px, Math.hypot((q.x - p.x) * 0.5 * W, (q.y - p.y) * 0.5 * H));
        }
        if (px < 1.5) return;
        const inv = new THREE.Matrix4().multiplyMatrices(real.projectionMatrix, real.matrixWorldInverse).invert();
        b.u("uInvVP").value.copy(inv);
        b.u("uVPa").value.copy(vpA);
        b.u("uVPb").value.copy(vpB);
        b.u("uMaxPx").value = s.max ?? 140;
        b.u("uOn").value = 1;
    }
    variant(orig, white) {
        let v = this.variants.get(orig);
        if (!v) {
            const mk = (c)=>new THREE.MeshBasicMaterial({
                    color: c,
                    fog: false,
                    toneMapped: false
                });
            v = {
                b: mk(0x000000),
                w: mk(0xffffff)
            };
            this.variants.set(orig, v);
        }
        const x = white ? v.w : v.b, o = orig;
        x.map = o.alphaTest ? o.map ?? null : null;
        x.alphaTest = o.alphaTest ?? 0;
        x.side = o.side ?? THREE.FrontSide;
        x.clippingPlanes = o.clippingPlanes ?? null;
        x.clipShadows = false;
        return x;
    }
    renderMask(targets) {
        const r = this.r, scene = this.scene, saved = [], hid = [], tset = new Set(targets);
        const walk = (o, isT)=>{
            if (!o.visible) return;
            if (o.userData.fx) {
                o.visible = false;
                hid.push(o);
                return;
            }
            isT = isT || tset.has(o);
            const m = o;
            if (m.isMesh) {
                const mat = m.material;
                if (Array.isArray(mat) || mat.transparent && !mat.depthWrite) {
                    o.visible = false;
                    hid.push(o);
                } else {
                    saved.push([
                        m,
                        mat
                    ]);
                    m.material = this.variant(mat, isT);
                }
            } else if (o.isPoints || o.isLine || o.isSprite) {
                o.visible = false;
                hid.push(o);
                return;
            }
            for (const c of o.children)walk(c, isT);
        };
        walk(scene, false);
        const prevRT = r.getRenderTarget(), prevClr = r.getClearColor(new THREE.Color()), prevA = r.getClearAlpha(), bg = scene.background, fog = scene.fog, au = r.shadowMap.autoUpdate;
        scene.background = null;
        scene.fog = null;
        r.shadowMap.autoUpdate = false;
        r.setRenderTarget(this.mask);
        r.setClearColor(0x000000, 1);
        r.clear(true, true, true);
        r.render(scene, this.cam);
        r.setRenderTarget(prevRT);
        r.setClearColor(prevClr, prevA);
        scene.background = bg;
        scene.fog = fog;
        r.shadowMap.autoUpdate = au;
        for (const [m, mat] of saved)m.material = mat;
        for (const o of hid)o.visible = true;
    }
    update(id, f) {
        const act = this.specs.filter((s)=>s.shot === id && f >= s.a && f < s.b), t = f / 30, u = this.fxEffect;
        u.u("uPK").value = 0;
        u.u("uHK").value = 0;
        for (const [s, c] of this.cuts)if (!act.includes(s)) {
            c.restore();
        }
        for (const s of act)if (s.mode === "CUTAWAY") {
            let c = this.cuts.get(s);
            if (!c) this.cuts.set(s, c = new Cut());
            c.apply(s, this.root, this.r, f);
        }
        for (const [s, x] of this.xrays)if (!act.includes(s)) {
            x.restore();
            x.group.visible = false;
        }
        for (const g of this.group.children)if (!g.userData.keep) g.visible = false;
        let hl = null, hk = 0, mb = null;
        for (const s of act){
            const k = ramp(s, f);
            if (s.mode === "XRAY") {
                let x = this.xrays.get(s);
                if (!x) {
                    x = new XrayFx(s);
                    x.group.userData.keep = true;
                    this.xrays.set(s, x);
                    this.group.add(x.group);
                }
                x.apply(this.root);
                x.group.visible = true;
                x.update(f, k);
            } else if (s.mode === "MOTION_BLUR") mb = s;
            else if (s.mode === "MICRO_FLOW") {
                let fx = this.flows.get(s);
                if (!fx) {
                    fx = new FlowFx(s);
                    this.flows.set(s, fx);
                    this.group.add(fx.group);
                }
                fx.group.visible = true;
                fx.update(this.cam, f, k);
            } else if (s.mode === "SCALE") {
                let L = this.sils.get(s);
                if (!L) {
                    L = s.silhouettes.map((x)=>new Silhouette(x));
                    this.sils.set(s, L);
                    for (const m of L)this.group.add(m.mesh);
                }
                for (const m of L){
                    m.mesh.visible = true;
                    m.mesh.rotation.y = Math.atan2(this.cam.position.x - m.mesh.position.x, this.cam.position.z - m.mesh.position.z);
                }
            } else if (s.mode === "HIGHLIGHT") {
                hl = s;
                hk = k;
                let A = this.arrows.get(s);
                if (!A) {
                    A = (s.arrows ?? []).map((x)=>new Arrow3D(x));
                    this.arrows.set(s, A);
                    for (const a of A)this.group.add(a.group);
                }
                for (const a of A){
                    a.group.visible = true;
                    a.update(f, k);
                }
            } else if (s.mode === "PERCEPTION_FX") {
                const P0 = PERC[ALIAS[s.kind] ?? s.kind], P = {
                    ...P0,
                    ...s.vig !== undefined ? {
                        vig: s.vig
                    } : {},
                    ...s.vigIn !== undefined ? {
                        vigIn: s.vigIn
                    } : {},
                    ...s.blur !== undefined ? {
                        blur: s.blur
                    } : {},
                    ...s.desat !== undefined ? {
                        desat: s.desat
                    } : {},
                    ...s.tint ? {
                        tint: s.tint
                    } : {},
                    ...s.ghost !== undefined ? {
                        ghost: s.ghost
                    } : {},
                    ...s.chroma !== undefined ? {
                        chroma: s.chroma
                    } : {},
                    ...s.hz !== undefined ? {
                        hz: s.hz
                    } : {},
                    ...s.amt !== undefined ? {
                        amt: s.amt
                    } : {}
                };
                const prog = clamp01m((f - s.a) / Math.max(1, s.b - s.a)), kk = lerp(s.k0 ?? 1, s.k1 ?? s.k0 ?? 1, prog) * k, bt = beatAt(P.beat, t, P.hz);
                u.u("uPK").value = kk;
                u.u("uVig").value = P.vig;
                u.u("uVigIn").value = P.vigIn - P.amt * bt * 0.12;
                u.u("uBlur").value = P.blur;
                u.u("uBlurIn").value = P.blurIn;
                u.u("uDesat").value = P.desat;
                u.u("uTint").value.set(...P.tint);
                u.u("uShadow").value.set(...P.shadow);
                u.u("uVigCol").value.set(...P.vigCol);
                u.u("uGhost").value = P.ghost;
                u.u("uChroma").value = P.chroma;
                u.u("uPulse").value = 1 + P.amt * bt;
                u.u("uSway").value.set(Math.cos(2 * Math.PI * t * 0.6) * P.sway, Math.sin(2 * Math.PI * t * 0.9) * P.sway);
            }
        }
        if (this.blurFx) this.updateBlur(id, f, mb);
        if (hl) {
            const names = Array.isArray(hl.target) ? hl.target : [
                hl.target
            ], objs = names.map((n)=>this.root.getObjectByName(n)).filter(Boolean);
            if (!objs.length) console.warn(`HIGHLIGHT: no object named ${names.join(", ")} in the world`);
            this.renderMask(objs);
            const c = col(hl.color ?? "#37f2ff");
            u.u("uNeon").value.set(Math.min(1, c[0] ** 0.45), Math.min(1, c[1] ** 0.45), Math.min(1, c[2] ** 0.45));
            u.u("uBgSat").value = lerp(1, hl.bgSat ?? 0.3, hk);
            u.u("uBgDim").value = lerp(1, hl.bgDim ?? 0.72, hk);
            u.u("uGlowPx").value = hl.glow ?? 16;
            u.u("uLinePx").value = hl.line ?? 3.5;
            u.u("uGlowAmt").value = (0.8 + 0.2 * Math.sin(t * 5)) * hk;
            u.u("uHK").value = hk;
        }
    }
}
