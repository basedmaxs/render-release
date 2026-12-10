import * as THREE from "three";
import { RFLAG } from "./real.js";
import { G, clamp, hash01, ballistic, kin, brakePower, rollAngle, PHYS_LIMITS, physCheck } from "./physmath.js";
export { G, hash01, ballistic, kin, brakePower, rollAngle, PHYS_LIMITS, physCheck };
const SC = new Map();
export function steel(kind, hex) {
    const k = `${kind}|${hex ?? ""}`;
    let m = SC.get(k);
    if (m) return m;
    const std = (c, rough, metal)=>new THREE.MeshStandardMaterial({
            color: c,
            roughness: rough,
            metalness: metal
        });
    switch(kind){
        case "rail":
            m = std(hex ?? "#d3d9e2", 0.2, 1);
            break;
        case "railFoot":
            m = std(hex ?? "#6e4a38", 0.78, 0.45);
            break;
        case "tire":
            m = std(hex ?? "#c9cfd9", 0.26, 1);
            break;
        case "rod":
            m = std(hex ?? "#c4cad4", 0.3, 1);
            break;
        case "brass":
            m = std(hex ?? "#e9b83a", 0.27, 1);
            break;
        case "iron":
            m = std(hex ?? "#26252c", 0.42, 0.85);
            break;
        case "chrome":
            m = std(hex ?? "#f2f5fa", 0.1, 1);
            break;
        case "lacquer":
            {
                const p = new THREE.MeshPhysicalMaterial({
                    color: hex ?? "#1f6b43",
                    roughness: 0.38,
                    metalness: 0,
                    clearcoat: 0.85,
                    clearcoatRoughness: 0.1
                });
                m = p;
                break;
            }
    }
    m.userData.steel = kind;
    SC.set(k, m);
    return m;
}
export const metalOr = (toy, kind, hex)=>RFLAG.steel ? steel(kind, hex) : toy;
export function sparkColor(u, out = new THREE.Color()) {
    const w = [
        6.0,
        5.0,
        2.8
    ], o = [
        4.6,
        1.8,
        0.35
    ], r = [
        1.15,
        0.2,
        0.05
    ], d = [
        0.2,
        0.03,
        0.01
    ];
    const mix = (a, b, t)=>a.map((x, i)=>x + (b[i] - x) * t);
    const c = u < 0.18 ? w : u < 0.55 ? mix(w, o, (u - 0.18) / 0.37) : u < 0.85 ? mix(o, r, (u - 0.55) / 0.3) : mix(r, d, clamp((u - 0.85) / 0.15));
    return out.setRGB(c[0], c[1], c[2]);
}
export class SparkRig {
    mesh = null;
    heads = null;
    light;
    K;
    C;
    floorY;
    thick;
    seed;
    n = 0;
    root;
    dummy = new THREE.Object3D();
    col = new THREE.Color();
    q = new THREE.Quaternion();
    ax = new THREE.Vector3(1, 0, 0);
    dir = new THREE.Vector3();
    constructor(root, o = {}){
        this.root = root;
        this.K = o.slots ?? 34;
        this.C = o.cycle ?? 0.4;
        this.floorY = o.floorY ?? 0.3;
        this.thick = o.thick ?? 0.07;
        this.seed = o.seed ?? 7;
        this.light = new THREE.PointLight("#ff8a2e", 0, 6, 2);
        this.light.visible = false;
        this.light.castShadow = false;
        root.add(this.light);
    }
    ensure(n) {
        if (this.mesh && this.n === n) return;
        this.n = n;
        for (const o of [
            this.mesh,
            this.heads
        ])if (o) {
            this.root.remove(o);
            o.dispose();
        }
        const mk = (th)=>{
            const m = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                fog: false,
                toneMapped: false
            });
            m.userData.noRich = true;
            const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, th, th), m, Math.max(1, n * this.K));
            im.frustumCulled = false;
            im.castShadow = false;
            im.receiveShadow = false;
            im.setColorAt(0, this.col.setRGB(1, 1, 1));
            this.root.add(im);
            return im;
        };
        this.mesh = mk(this.thick * 0.6);
        this.heads = mk(this.thick * 1.15);
    }
    update(t, ems) {
        if (!RFLAG.phys) {
            if (this.mesh) this.mesh.visible = false;
            if (this.heads) this.heads.visible = false;
            this.light.visible = false;
            return;
        }
        this.ensure(ems.length);
        const M = this.mesh, Hd = this.heads, K = this.K, C = this.C, d = this.dummy;
        M.visible = true;
        Hd.visible = true;
        let lx = 0, lz = 0, ly = 0, lw = 0, live = 0;
        ems.forEach((e, ei)=>{
            for(let k = 0; k < K; k++){
                const idx = ei * K + k, ph = k / K * C, nCyc = Math.floor((t - ph) / C), ts = nCyc * C + ph, age = t - ts;
                const s1 = hash01(this.seed, ei, k, nCyc), s2 = hash01(this.seed + 1, ei, k, nCyc), s3 = hash01(this.seed + 2, ei, k, nCyc), s4 = hash01(this.seed + 3, ei, k, nCyc);
                const life = C * (0.45 + 0.55 * s2), pw = clamp(e.power(ts) * e.weight, 0, 1);
                if (nCyc < 0 || s1 > Math.pow(pw, 0.6) || age > life) {
                    d.position.set(0, -50, 0);
                    d.scale.setScalar(0);
                    d.updateMatrix();
                    M.setMatrixAt(idx, d.matrix);
                    Hd.setMatrixAt(idx, d.matrix);
                    continue;
                }
                const v = e.v(ts), el = (4 + 36 * Math.pow(s3, 1.4)) * Math.PI / 180, az = (-22 + 58 * s4) * Math.PI / 180, sp = 0.5 * Math.abs(v) + 1.5 + 5 * s2 * s2, ce = Math.cos(el);
                const vel = [
                    sp * ce * Math.cos(az) + 0.65 * v,
                    sp * Math.sin(el),
                    sp * ce * Math.sin(az) * e.side
                ];
                const p0 = [
                    e.x(ts) - 0.04,
                    e.y,
                    e.z
                ];
                const p = ballistic(p0, vel, age, this.floorY, 0.38, 0.8);
                const vy = vel[1] - G * Math.min(age, 1), vx = vel[0], vz = vel[2], spd = Math.hypot(vx, vy, vz), len = clamp(spd * 0.055 + 0.14, 0.2, 1.1), hl = 0.1 + 0.03 * spd / 6, u = age / life;
                this.dir.set(vx, p[1] <= this.floorY + 1e-3 ? 0 : vy, vz).normalize();
                this.q.setFromUnitVectors(this.ax, this.dir);
                d.position.set(p[0] - this.dir.x * len / 2, p[1] - this.dir.y * len / 2, p[2] - this.dir.z * len / 2);
                d.quaternion.copy(this.q);
                d.scale.set(len, 1 - 0.55 * u, 1 - 0.55 * u);
                d.updateMatrix();
                M.setMatrixAt(idx, d.matrix);
                M.setColorAt(idx, sparkColor(u + 0.12, this.col));
                d.position.set(p[0] - this.dir.x * hl / 2, p[1] - this.dir.y * hl / 2, p[2] - this.dir.z * hl / 2);
                d.scale.set(hl, 1 - 0.4 * u, 1 - 0.4 * u);
                d.updateMatrix();
                Hd.setMatrixAt(idx, d.matrix);
                Hd.setColorAt(idx, sparkColor(Math.max(0, u - 0.2), this.col).multiplyScalar(1.25));
                if (age < 0.12) {
                    lx += p0[0];
                    ly += p0[1];
                    lz += p0[2];
                    lw += pw;
                    live++;
                }
            }
        });
        M.instanceMatrix.needsUpdate = true;
        if (M.instanceColor) M.instanceColor.needsUpdate = true;
        Hd.instanceMatrix.needsUpdate = true;
        if (Hd.instanceColor) Hd.instanceColor.needsUpdate = true;
        if (live > 0 && lw > 0.4 && this.light) {
            const fl = 0.75 + 0.25 * Math.sin(t * 61) * Math.sin(t * 23 + 1);
            this.light.visible = true;
            this.light.position.set(lx / live, ly / live + 0.5, lz / live + 0.9);
            this.light.intensity = Math.min(5, 0.55 * Math.sqrt(lw)) * fl;
        } else {
            this.light.visible = false;
            this.light.intensity = 0;
        }
    }
}
