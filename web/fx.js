import * as THREE from "three";
import { REAL, RFLAG } from "./real.js";
import { NOINK } from "./ink.js";
import { hash01, clamp } from "./physmath.js";
export const FX_ON = REAL && RFLAG.fx;
const U_COMMON = ()=>({
        uCamR: {
            value: new THREE.Vector3(1, 0, 0)
        },
        uCamU: {
            value: new THREE.Vector3(0, 1, 0)
        },
        uCamF: {
            value: new THREE.Vector3(0, 0, 1)
        },
        uTime: {
            value: 0
        },
        uSunDir: {
            value: new THREE.Vector3(0.4, 0.8, 0.4)
        },
        uSunCol: {
            value: new THREE.Color("#fff1dc")
        },
        uSky: {
            value: new THREE.Color("#cfe0ff")
        },
        uGround: {
            value: new THREE.Color("#c9d8a8")
        },
        uSun: {
            value: 0.9
        },
        uAmb: {
            value: 0.72
        }
    });
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s / 0.875; }
`;
const VS_PUFF = `
attribute vec3 iPos; attribute vec4 iData;
uniform vec3 uCamR, uCamU;
varying vec2 vUv, vScr; varying vec4 vData; varying vec3 vCenter;
#include <fog_pars_vertex>
void main(){
  vec2 q = position.xy * 2.0; float c = cos(iData.w), s = sin(iData.w);
  vUv = q; vScr = vec2(c * q.x - s * q.y, s * q.x + c * q.y); vData = iData; vCenter = iPos;
  vec3 wp = iPos + (uCamR * vScr.x + uCamU * vScr.y) * iData.x;
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FS_SMOKE = `
precision highp float;
uniform vec3 uSunDir, uSunCol, uSky, uGround, uCamR, uCamU, uCamF, uAlbedo, uSootCol;
uniform float uSoot, uAlpha, uSoft, uStyle, uBright, uAmb, uSun, uErode, uBillow;
varying vec2 vUv, vScr; varying vec4 vData; varying vec3 vCenter;
#include <fog_pars_fragment>
${NOISE}
float billow(vec2 uv, float seed, float u){ return fbm3(uv * 1.15 + seed * 17.3 + vec2(0.0, -u * 0.4)); }
void main(){
  float u = vData.y, seed = vData.z, r2 = dot(vScr, vScr);
  if (r2 > 1.0) discard;
  float n1 = billow(vUv, seed, u);
  float n2 = vn(vUv * 3.2 + seed * 5.1 - vec2(0.0, u));
  float body = 1.0 - sqrt(r2);
  float fld = (body - 0.30) * 1.6 + (n1 - 0.5) * uBillow + (n2 - 0.5) * (0.06 + 0.14 * u);
  float th = mix(0.04, 0.95, pow(u, uErode));
  float a = smoothstep(th, th + uSoft, fld);
  a *= smoothstep(1.0, 0.84, sqrt(r2)) * smoothstep(0.0, 0.03, u) * (1.0 - smoothstep(0.88, 1.0, u));
  if (a < 0.004) discard;
  // fake sphere normal (screen aligned) bent by the gradient of the billow noise; the gradient is taken in quad space, then turned into screen space
  float e = 0.12; float c = cos(vData.w), s = sin(vData.w);
  vec2 g = vec2(billow(vUv + vec2(e, 0.0), seed, u) - n1, billow(vUv + vec2(0.0, e), seed, u) - n1) / e;
  vec2 gs = vec2(c * g.x - s * g.y, s * g.x + c * g.y);
  vec3 nrm = normalize(vec3(vScr * 0.85 - gs * 0.34 * uBillow, sqrt(max(0.06, 1.0 - r2 * 0.7))));
  vec3 nw = uCamR * nrm.x + uCamU * nrm.y + uCamF * nrm.z;
  float l = clamp(0.5 + 0.5 * dot(nw, uSunDir) + (n2 - 0.5) * 0.16, 0.0, 1.0);
  float band = smoothstep(0.34, 0.41, l) * 0.45 + smoothstep(0.60, 0.67, l) * 0.55;
  float bnd = mix(l, band, uStyle);
  vec3 amb = mix(uGround, uSky, clamp(nw.y * 0.5 + 0.5, 0.0, 1.0)) * uAmb;
  vec3 lit = uSunCol * uSun * bnd;
  float dens = smoothstep(th, th + 0.8, fld);
  vec3 col = uAlbedo * (amb + lit) * uBright;
  col *= 1.0 - 0.20 * dens * (1.0 - bnd);                                               // thick middle: less light gets through
  float soot = uSoot * (1.0 - smoothstep(0.0, 0.55, u)) * (0.35 + 0.65 * dens);          // young exhaust is dark, then turns pale as it mixes with air
  col = mix(col, uSootCol * (amb * 1.1 + lit * 0.4), soot);
  vec3 toCam = normalize(cameraPosition - vCenter);
  float fwd = pow(clamp(dot(-toCam, uSunDir), 0.0, 1.0), 2.4), edge = 1.0 - smoothstep(th, th + 0.5, fld);
  col += uSunCol * uSun * fwd * edge * 0.55;                                               // sun behind the smoke: thin edges glow
  gl_FragColor = vec4(col, a * uAlpha);
  #include <fog_fragment>
}`;
const FS_EMBER = `
precision highp float;
uniform float uTime;
varying vec2 vUv, vScr; varying vec4 vData; varying vec3 vCenter;
vec3 ramp(float u){ vec3 w = vec3(5.0, 3.6, 1.6), o = vec3(3.2, 1.05, 0.18), r = vec3(0.9, 0.12, 0.03);
  return u < 0.35 ? mix(w, o, u / 0.35) : mix(o, r, clamp((u - 0.35) / 0.5, 0.0, 1.0)); }
void main(){
  float u = vData.y, seed = vData.z, r2 = dot(vScr, vScr);
  if (r2 > 1.0) discard;
  float tw = 0.62 + 0.38 * sin(uTime * (22.0 + seed * 31.0) + seed * 61.0);
  float k = (exp(-r2 * 8.0) + 0.28 * exp(-r2 * 2.4)) * tw * (1.0 - smoothstep(0.5, 1.0, u)) * smoothstep(0.0, 0.05, u);
  gl_FragColor = vec4(ramp(u) * k, 0.0);                                                  // premultiplied, alpha 0 = purely additive
}`;
const VS_FLAME = `
attribute vec3 iOff; attribute vec4 iDim; attribute vec2 iHeat;
uniform float uTime;
varying vec2 vUv; varying vec4 vDim; varying vec2 vHeat;
void main(){
  vUv = position.xy; vDim = iDim; vHeat = iHeat;
  vec4 wc = modelMatrix * vec4(iOff, 1.0);
  vec3 toCam = cameraPosition - wc.xyz; toCam.y = 0.0; toCam = normalize(toCam + vec3(1e-4, 0.0, 0.0));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
  float y = position.y;
  vec3 wp = wc.xyz + right * (position.x * iDim.x + iDim.w * y * y) + vec3(0.0, y * iDim.y, 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
const FS_FLAME = `
precision highp float;
uniform float uTime, uSoft, uStyle, uGain; uniform vec3 uTint;
varying vec2 vUv; varying vec4 vDim; varying vec2 vHeat;
${NOISE}
vec3 band(float t, vec3 a, vec3 b, float lo, float hi){ return mix(a, b, smoothstep(lo, hi, t)); }
void main(){
  float y = vUv.y, seed = vDim.z, tt = uTime * (1.5 + 0.6 * seed) + seed * 20.0;
  float sway = (fbm3(vec2(y * 1.6 - tt * 0.7, seed * 13.0)) - 0.5) * 0.9 * y;
  float n = fbm3(vec2(vUv.x * 1.5 + seed * 7.0, y * 2.5 - tt * 1.9));
  float w = 0.92 * pow(1.0 - y, 0.62) * (0.62 + 0.38 * sqrt(clamp(y / 0.10, 0.0, 1.0)));
  float edge = w * (0.84 + 0.55 * n);
  float d = edge - abs(vUv.x - sway) - smoothstep(0.45, 1.0, y) * (0.55 - n) * 0.22;
  float mask = smoothstep(0.0, uSoft, d);
  if (mask < 0.01) discard;
  float temp = clamp(d / (1.15 * w + 0.02), 0.0, 1.0) * (1.0 - 0.45 * y) + (n - 0.5) * 0.30 + vHeat.x;
  temp = clamp(temp, 0.0, 1.0);
  // smooth ramp: soot red -> red -> orange -> yellow -> white-hot (linear HDR)
  vec3 c0 = vec3(0.30, 0.04, 0.02), c1 = vec3(1.10, 0.14, 0.03), c2 = vec3(2.10, 0.55, 0.06), c3 = vec3(2.70, 1.35, 0.26), c4 = vec3(3.60, 2.70, 1.30);
  float k = temp * 4.0;
  vec3 sm = k < 1.0 ? mix(c0, c1, k) : k < 2.0 ? mix(c1, c2, k - 1.0) : k < 3.0 ? mix(c2, c3, k - 2.0) : mix(c3, c4, k - 3.0);
  vec3 bd = band(temp, c0, c1, 0.14, 0.20); bd = band(temp, bd, c2, 0.34, 0.40); bd = band(temp, bd, c3, 0.56, 0.62); bd = band(temp, bd, c4, 0.80, 0.86);
  vec3 col = mix(sm, bd, uStyle) * uTint * vHeat.y * uGain;
  float a = mask * clamp(0.34 + temp * 1.5, 0.0, 1.0);
  float add = smoothstep(0.24, 0.70, temp);
  gl_FragColor = vec4(col * a, a * (1.0 - add));                                         // premultiplied: hot parts add light, cool parts cover what is behind
}`;
export class FxSystem {
    group = new THREE.Group();
    U = U_COMMON();
    parts = [];
    constructor(root){
        this.group.name = "fx";
        root.add(this.group);
    }
    add(p) {
        this.parts.push(p);
        return p;
    }
    light = {
        sunDir: new THREE.Vector3(0.4, 0.8, 0.4),
        sunCol: "#fff1dc",
        sky: "#cfe0ff",
        ground: "#c9d8a8"
    };
    update(t, cam, L) {
        cam.updateMatrixWorld();
        const e = cam.matrixWorld.elements, U = this.U;
        this.light = L;
        U.uCamR.value.set(e[0], e[1], e[2]);
        U.uCamU.value.set(e[4], e[5], e[6]);
        U.uCamF.value.set(e[8], e[9], e[10]);
        U.uTime.value = t;
        U.uSunDir.value.copy(L.sunDir).normalize();
        U.uSunCol.value.set(L.sunCol);
        const soft = (c, k)=>new THREE.Color("#ffffff").lerp(new THREE.Color(c), k);
        U.uSky.value.copy(soft(L.sky, 0.62));
        U.uGround.value.copy(soft(L.ground, 0.22));
        U.uSun.value = L.sun ?? 0.78;
        U.uAmb.value = L.amb ?? 0.70;
        for (const p of this.parts)p.update(t, cam, this, L);
    }
}
const quad = ()=>{
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1);
    g.index = p.index;
    g.setAttribute("position", p.attributes.position);
    return g;
};
const inst = (g, name, n, k)=>{
    const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(name, a);
    return a;
};
const place = (m, order)=>{
    m.frustumCulled = false;
    m.renderOrder = order;
    m.castShadow = false;
    m.receiveShadow = false;
    m.userData.noRich = true;
    if (!REAL) m.layers.set(NOINK);
    return m;
};
export const SMOKE = {
    coal: {
        albedo: "#f6f3f0",
        sootCol: "#4d4a56",
        soot: 0.62,
        alpha: 0.95,
        soft: 0.15,
        style: 0.70,
        billow: 0.85,
        erode: 1.30,
        bright: 1.0
    },
    steam: {
        albedo: "#ffffff",
        sootCol: "#ffffff",
        soot: 0,
        alpha: 0.86,
        soft: 0.17,
        style: 0.55,
        billow: 0.95,
        erode: 1.05,
        bright: 1.04
    },
    wood: {
        albedo: "#cfc9c4",
        sootCol: "#5a5560",
        soot: 0.35,
        alpha: 0.62,
        soft: 0.20,
        style: 0.60,
        billow: 1.1,
        erode: 0.95,
        bright: 0.95
    },
    dust: {
        albedo: "#e4cfa8",
        sootCol: "#e4cfa8",
        soot: 0,
        alpha: 0.70,
        soft: 0.22,
        style: 0.50,
        billow: 1.0,
        erode: 0.85,
        bright: 0.98
    }
};
export class SmokePlume {
    sys;
    spec;
    mesh;
    g;
    pos;
    dat;
    mat;
    n;
    tmp = [];
    constructor(sys, spec){
        this.sys = sys;
        this.spec = spec;
        const n = this.n = spec.n ?? 20, t = spec.tone, g = this.g = quad();
        this.pos = inst(g, "iPos", n, 3);
        this.dat = inst(g, "iData", n, 4);
        g.instanceCount = 0;
        const U = sys.U;
        this.mat = new THREE.ShaderMaterial({
            vertexShader: VS_PUFF,
            fragmentShader: FS_SMOKE,
            transparent: true,
            depthWrite: false,
            depthTest: true,
            side: THREE.DoubleSide,
            fog: true,
            toneMapped: false,
            uniforms: THREE.UniformsUtils.merge([
                THREE.UniformsLib.fog,
                {
                    uCamR: U.uCamR,
                    uCamU: U.uCamU,
                    uCamF: U.uCamF,
                    uSunDir: U.uSunDir,
                    uSunCol: U.uSunCol,
                    uSky: U.uSky,
                    uGround: U.uGround,
                    uAmb: U.uAmb,
                    uSun: U.uSun,
                    uAlbedo: {
                        value: new THREE.Color(t.albedo)
                    },
                    uSootCol: {
                        value: new THREE.Color(t.sootCol)
                    },
                    uSoot: {
                        value: t.soot
                    },
                    uAlpha: {
                        value: t.alpha
                    },
                    uSoft: {
                        value: t.soft
                    },
                    uStyle: {
                        value: t.style
                    },
                    uBillow: {
                        value: t.billow
                    },
                    uErode: {
                        value: t.erode
                    },
                    uBright: {
                        value: t.bright
                    }
                }
            ])
        });
        this.mat.userData.noRich = true;
        this.mesh = place(new THREE.Mesh(g, this.mat), 4);
        sys.group.add(this.mesh);
        for(let i = 0; i < n; i++)this.tmp.push({
            d: 0,
            x: 0,
            y: 0,
            z: 0,
            r: 0,
            u: 0,
            s: 0,
            rot: 0
        });
        sys.add(this);
    }
    update(t, cam) {
        const S = this.spec, n = this.n, L = S.life ?? 4, seed = S.seed ?? 3, jet = S.jet ?? 3.5, buoy = S.buoy ?? 0.55, k = S.drag ?? 1.4, r0 = S.r0 ?? 0.3, r1 = S.r1 ?? 1.6, spread = S.spread ?? 0.9;
        const cp = cam.getWorldPosition(new THREE.Vector3());
        let m = 0;
        for(let i = 0; i < n; i++){
            const ph = i / n * L, cyc = Math.floor((t - ph) / L), ts = cyc * L + ph, age = t - ts, u = age / L;
            const pw = S.power ? clamp(S.power(ts)) : 1;
            const h1 = hash01(seed, i, cyc, 1), h2 = hash01(seed, i, cyc, 2), h3 = hash01(seed, i, cyc, 3), h4 = hash01(seed, i, cyc, 4);
            if (pw < 0.05 || u < 0 || u >= 1) continue;
            const o = S.origin(ts), v0 = S.inherit ? S.inherit(ts) : [
                0,
                0,
                0
            ], w = S.wind ? S.wind(ts) : [
                -0.9,
                0,
                0.25
            ];
            const slow = (1 - Math.exp(-k * age)) / k;
            const meander = spread * Math.pow(u, 0.85), ang = h1 * 6.283 + age * (0.5 + 0.4 * h2);
            const x = o[0] + v0[0] * slow + w[0] * age + Math.sin(ang) * meander * 0.6 + (h3 - 0.5) * 0.2;
            const y = o[1] + (jet * (0.8 + 0.4 * h2) + v0[1]) * slow + buoy * age * (0.8 + 0.4 * h4) + (h3 - 0.5) * 0.1;
            const z = o[2] + v0[2] * slow + w[2] * age + Math.cos(ang * 0.8) * meander * 0.6 + (h4 - 0.5) * 0.2;
            const grow = 1 - Math.pow(1 - u, 1.9), r = (r0 + (r1 - r0) * grow) * (0.85 + 0.3 * h3) * (0.55 + 0.45 * pw);
            const q = this.tmp[m++];
            q.x = x;
            q.y = y;
            q.z = z;
            q.r = r;
            q.u = u;
            q.s = h1 * 20 + i * 1.7;
            q.rot = h2 * 6.283 + (h4 - 0.5) * 0.4 * age;
            q.d = (x - cp.x) ** 2 + (y - cp.y) ** 2 + (z - cp.z) ** 2;
        }
        const alive = this.tmp.slice(0, m).sort((a, b)=>b.d - a.d);
        const P = this.pos.array, D = this.dat.array;
        alive.forEach((q, j)=>{
            P[j * 3] = q.x;
            P[j * 3 + 1] = q.y;
            P[j * 3 + 2] = q.z;
            D[j * 4] = q.r;
            D[j * 4 + 1] = q.u;
            D[j * 4 + 2] = q.s;
            D[j * 4 + 3] = q.rot;
        });
        this.pos.needsUpdate = true;
        this.dat.needsUpdate = true;
        this.g.instanceCount = m;
        this.mesh.visible = m > 0;
    }
}
export class Flame {
    sys;
    spec;
    group = new THREE.Group();
    tg;
    off;
    dim;
    heat;
    mat;
    tongues;
    emberMesh = null;
    ep = null;
    ed = null;
    lay = [];
    plume = null;
    nE;
    constructor(sys, spec){
        this.sys = sys;
        this.spec = spec;
        const S = spec, nT = S.tongues ?? 5, nC = 2, N = nT + nC, H = S.height ?? 1.4, R = S.radius ?? 0.45, seed = S.seed ?? 5;
        this.nE = S.embers ?? 10;
        for(let i = 0; i < nT; i++){
            const a = i * 2.399 + seed, rr = i === 0 ? 0 : R * (0.45 + 0.5 * hash01(seed, i, 1)), hh = i === 0 ? 1 : 0.55 + 0.38 * hash01(seed, i, 2);
            this.lay.push({
                x: Math.cos(a) * rr,
                z: Math.sin(a) * rr,
                h: H * hh,
                w: R * (0.95 + 0.5 * hash01(seed, i, 3)),
                heat: 0,
                br: 1,
                lean: 0,
                s: hash01(seed, i, 4) * 9 + 1
            });
        }
        for(let i = 0; i < nC; i++)this.lay.push({
            x: (i - 0.5) * R * 0.35,
            z: (i - 0.5) * R * 0.2,
            h: H * (0.5 + 0.12 * i),
            w: R * 0.72,
            heat: 0.22,
            br: 1.05,
            lean: 0,
            s: hash01(seed, i + 40, 4) * 9 + 1
        });
        const g = this.tg = quad();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
            -1,
            0,
            0,
            1,
            0,
            0,
            -1,
            1,
            0,
            1,
            1,
            0
        ]), 3));
        this.off = inst(g, "iOff", N, 3);
        this.dim = inst(g, "iDim", N, 4);
        this.heat = inst(g, "iHeat", N, 2);
        g.instanceCount = N;
        this.mat = new THREE.ShaderMaterial({
            vertexShader: VS_FLAME,
            fragmentShader: FS_FLAME,
            transparent: true,
            depthWrite: false,
            depthTest: true,
            side: THREE.DoubleSide,
            fog: false,
            toneMapped: false,
            blending: THREE.CustomBlending,
            blendEquation: THREE.AddEquation,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneMinusSrcAlphaFactor,
            blendSrcAlpha: THREE.OneFactor,
            blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
            uniforms: {
                uTime: sys.U.uTime,
                uSoft: {
                    value: S.soft ?? 0.13
                },
                uStyle: {
                    value: S.style ?? 0.6
                },
                uGain: {
                    value: 1
                },
                uTint: {
                    value: new THREE.Vector3(...S.tint ?? [
                        1,
                        1,
                        1
                    ])
                }
            }
        });
        this.mat.userData.noRich = true;
        this.tongues = place(new THREE.Mesh(g, this.mat), 6);
        this.group.add(this.tongues);
        if (this.nE > 0) {
            const eg = quad();
            this.ep = inst(eg, "iPos", this.nE, 3);
            this.ed = inst(eg, "iData", this.nE, 4);
            eg.instanceCount = 0;
            const em = new THREE.ShaderMaterial({
                vertexShader: VS_PUFF.replace("#include <fog_pars_vertex>", "").replace("#include <fog_vertex>", ""),
                fragmentShader: FS_EMBER,
                transparent: true,
                depthWrite: false,
                fog: false,
                toneMapped: false,
                blending: THREE.CustomBlending,
                blendEquation: THREE.AddEquation,
                blendSrc: THREE.OneFactor,
                blendDst: THREE.OneMinusSrcAlphaFactor,
                blendSrcAlpha: THREE.OneFactor,
                blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
                uniforms: {
                    uCamR: sys.U.uCamR,
                    uCamU: sys.U.uCamU,
                    uTime: sys.U.uTime
                }
            });
            em.userData.noRich = true;
            this.emberMesh = place(new THREE.Mesh(eg, em), 7);
            sys.group.add(this.emberMesh);
        }
        this.group.position.set(...S.pos);
        sys.group.add(this.group);
        if (S.smoke) {
            const top = H * 1.05, w = S.wind ?? [
                0.25,
                0,
                0.1
            ];
            this.plume = new SmokePlume(sys, {
                tone: SMOKE.wood,
                n: 8,
                life: 3.2,
                origin: ()=>[
                        S.pos[0],
                        S.pos[1] + top,
                        S.pos[2]
                    ],
                wind: ()=>[
                        w[0] + 0.15,
                        0,
                        w[2]
                    ],
                jet: 0.9,
                buoy: 0.45,
                drag: 1.2,
                r0: 0.12,
                r1: 0.62,
                spread: 0.45,
                seed: seed + 7,
                power: (ts)=>this.k(this.sys.light) > 0 ? 0.8 : 0
            });
        }
        sys.add(this);
    }
    k(L) {
        const p = this.spec.per;
        return p ? p[L.name ?? ""] ?? 1 : 1;
    }
    update(t, cam, sys, L) {
        const S = this.spec, k = this.k(L), vis = k > 0.01;
        this.tongues.visible = vis;
        if (this.emberMesh) this.emberMesh.visible = vis;
        if (!vis) {
            return;
        }
        const w = S.wind ?? [
            0.25,
            0,
            0.1
        ], seed = S.seed ?? 5, O = this.off.array, D = this.dim.array, Hh = this.heat.array;
        const cp = cam.getWorldPosition(new THREE.Vector3());
        const gp = this.group.position;
        const order = this.lay.map((q, i)=>({
                i,
                d: (gp.x + q.x - cp.x) ** 2 + (gp.z + q.z - cp.z) ** 2
            })).sort((a, b)=>b.d - a.d);
        order.forEach(({ i }, j)=>{
            const q = this.lay[i], fl = 0.90 + 0.10 * Math.sin(t * (5 + q.s * 0.7) + q.s * 31) + 0.07 * Math.sin(t * (13 + q.s) + q.s * 9) + 0.04 * Math.sin(t * 27 + q.s * 5);
            O[j * 3] = q.x;
            O[j * 3 + 1] = 0;
            O[j * 3 + 2] = q.z;
            D[j * 4] = q.w * (0.88 + 0.12 * Math.sin(t * 3.1 + q.s)) * (0.45 + 0.55 * Math.min(1, k));
            D[j * 4 + 1] = q.h * fl * (0.4 + 0.6 * Math.min(1, k));
            D[j * 4 + 2] = q.s;
            D[j * 4 + 3] = (Math.hypot(w[0], w[2]) * 0.55 + 0.04 * Math.sin(t * 2.3 + q.s)) * q.h;
            Hh[j * 2] = q.heat;
            Hh[j * 2 + 1] = q.br * Math.min(1.3, 0.55 + 0.45 * k);
        });
        this.off.needsUpdate = true;
        this.dim.needsUpdate = true;
        this.heat.needsUpdate = true;
        if (this.emberMesh && this.ep && this.ed) {
            const n = this.nE, EP = this.ep.array, ED = this.ed.array;
            let m = 0;
            const Lf = 2.4, H = S.height ?? 1.4, R = S.radius ?? 0.45;
            for(let i = 0; i < n; i++){
                const ph = i / n * Lf, cyc = Math.floor((t - ph) / Lf), ts = cyc * Lf + ph, age = t - ts, h1 = hash01(seed + 9, i, cyc, 1), h2 = hash01(seed + 9, i, cyc, 2), h3 = hash01(seed + 9, i, cyc, 3), life = Lf * (0.45 + 0.55 * h2), u = age / life;
                if (u >= 1 || h1 > 0.75 * Math.min(1, k)) continue;
                const rise = 0.7 + 1.1 * h3, a = h1 * 40 + age * (1.4 + h2);
                EP[m * 3] = gp.x + (h2 - 0.5) * R * 1.4 + w[0] * age * 1.3 + Math.sin(a) * 0.18 * age;
                EP[m * 3 + 1] = gp.y + H * 0.45 + rise * age;
                EP[m * 3 + 2] = gp.z + (h3 - 0.5) * R * 1.4 + w[2] * age * 1.3 + Math.cos(a * 0.9) * 0.18 * age;
                ED[m * 4] = 0.035 + 0.045 * h3;
                ED[m * 4 + 1] = u;
                ED[m * 4 + 2] = h2 * 10 + i;
                ED[m * 4 + 3] = 0;
                m++;
            }
            this.ep.needsUpdate = true;
            this.ed.needsUpdate = true;
            this.emberMesh.geometry.instanceCount = m;
            this.emberMesh.visible = m > 0;
        }
    }
}
