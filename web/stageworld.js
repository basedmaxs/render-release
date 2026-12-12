import * as THREE from "three";
import { FPS, SHOTS, camAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { CHAR } from "./shade.js";
import { NOINK } from "./ink.js";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade.js";
import { overlapLint } from "./overlap.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real.js";
import { Pool, Actor, Fx } from "./cardstage.js";
import { stage } from "./cast.js";
import { enrichWorld, RICH, ColorRig } from "./rich.js";
const LINT = typeof location !== "undefined" && location.hash.includes("overlap"), LINT_SEEN = new Set();
const rad = (d)=>d * Math.PI / 180;
const FILL = {
    day: {
        sky: "#5f9dff",
        ground: "#8fe04f",
        hemi: 0.28,
        rim: "#6fe0ff",
        rimI: 0.9
    },
    golden: {
        sky: "#8b5fe0",
        ground: "#ff9244",
        hemi: 0.26,
        rim: "#ff5aa5",
        rimI: 1.0
    },
    indoor: {
        sky: "#dcecff",
        ground: "#b49a78",
        hemi: 0.2,
        rim: "#bcd4ff",
        rimI: 0.5
    },
    night: {
        sky: "#4a5cc0",
        ground: "#30283a",
        hemi: 0.3,
        rim: "#8aa4ff",
        rimI: 0.8
    }
};
export class StageWorld {
    root = new THREE.Group();
    sunOverride = null;
    lapse = null;
    lastSun = new THREE.Vector3(0, 1, 0);
    light = "day";
    pool = new Pool();
    actors = [];
    fxs = [];
    rim = new THREE.DirectionalLight("#bcd4ff", 0);
    sun = new THREE.DirectionalLight("#fff1dc", 3);
    hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
    sky = makeSky();
    clouds = makeClouds();
    rfog = realFog(REAL_PRESET.day);
    built;
    o;
    constructor(kit, o){
        this.o = o;
        const R = this.root;
        this.built = o.build(R, kit ?? {});
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
        enrichWorld(R);
    }
    actor(i) {
        while(this.actors.length <= i)this.actors.push(new Actor(this.root));
        return this.actors[i];
    }
    fx(i) {
        while(this.fxs.length <= i)this.fxs.push(new Fx(this.root));
        return this.fxs[i];
    }
    update(id, f, cam, scene) {
        const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], P = REAL_PRESET[s.light], o = this.o;
        const c = camAt(id, f);
        cam.position.set(...c.pos);
        cam.up.set(0, 1, 0);
        cam.lookAt(...c.look);
        if (c.roll) cam.rotateZ(c.roll);
        cam.fov = c.fov;
        cam.near = 0.05;
        cam.far = 2500;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        cam.layers.enable(NOINK);
        const focus = new THREE.Vector3(...c.look);
        const sv = this.sunOverride ?? s.sun, az = rad(sv[0]), el = rad(sv[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
        const D = o.sunDist ?? 150;
        this.sun.position.copy(focus).addScaledVector(sunDir, D);
        this.sun.target.position.copy(focus);
        const sc = this.sun.shadow.camera, R = o.shadowR ? o.shadowR(id) : 60;
        sc.left = -R;
        sc.right = R;
        sc.top = R;
        sc.bottom = -R;
        sc.near = Math.max(1, D - 130);
        sc.far = D + 170;
        sc.updateProjectionMatrix();
        this.sun.shadow.bias = L.bias;
        this.sun.shadow.normalBias = L.normalBias * Math.max(1, R / 20);
        this.sun.color.set(P.sunCol);
        this.sun.intensity = P.sunI;
        const FL = FILL[s.light];
        this.hemi.color.set(FL.sky);
        this.hemi.groundColor.set(FL.ground);
        this.hemi.intensity = RICH ? FL.hemi : 0;
        this.lastSun.copy(sunDir);
        this.light = s.light;
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        if (RICH) {
            this.rim.color.set(FL.rim);
            this.rim.intensity = FL.rimI;
        } else {
            this.rim.color.set(s.light === "golden" ? "#ffc9a0" : "#bcd4ff");
            this.rim.intensity = s.light === "golden" ? 0.9 : 0.7;
        }
        this.built.rig?.apply(s.light, t);
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.rfog.color.set(P.fog);
        this.rfog.density = P.fogDensity * (o.fog ?? 1.4);
        scene.fog = this.rfog;
        scene.background = null;
        CHAR.uCharTint.value.set(...L.charTint);
        CHAR.uCharShade.value = L.charShade;
        CHAR.uGrad.value = L.charGrad;
        CHAR.uBodyGrad.value = L.bodyGrad;
        CHAR.uSideTint.value.set(...L.sideTint);
        CARD_K.uGain.value = P.cardGain;
        setCardLight(P, sunDir);
        this.built.fx?.update(t, cam, {
            sunDir,
            sunCol: P.sunCol,
            sky: FL.sky,
            ground: FL.ground,
            name: s.light
        });
        this.built.tick?.(id, f, t);
        const st = stage(id, t, cam.position), used = [];
        st.places.forEach((p, i)=>{
            const a = this.actor(i), [w, h, k] = p.size ?? [
                300,
                500,
                0.5
            ];
            a.r = this.pool.req(p.key, w, h, k, p.draw);
            a.mesh.visible = true;
            a.mesh.position.set(p.x, p.y, p.z);
            setPush(a.mat, p.push ?? PUSH_STAND * (p.scale ?? 1));
            a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
            a.mesh.scale.set(p.mirror ? -(p.scale ?? 1) : p.scale ?? 1, p.scale ?? 1, p.scale ?? 1);
            a.mesh.castShadow = L.actorShadow;
            used.push(a);
        });
        if (LINT) overlapLint(this.root, st.places.filter((p)=>p.geo !== "swing").map((p)=>({
                key: p.key.split("|")[1] ?? p.key,
                x: p.x,
                y: p.y,
                z: p.z,
                scale: p.scale ?? 1,
                yaw: p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z)
            })), LINT_SEEN);
        for(let i = st.places.length; i < this.actors.length; i++)this.actors[i].mesh.visible = false;
        const fused = [];
        st.fx.forEach((p, i)=>{
            const e = this.fx(i);
            e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
            e.use(!!p.soft);
            e.mesh.visible = true;
            e.mesh.position.set(p.x, p.y, p.z);
            e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
            e.mesh.scale.set(p.w, p.h, 1);
            fused.push(e);
        });
        for(let i = st.fx.length; i < this.fxs.length; i++)this.fxs[i].mesh.visible = false;
        this.pool.flush();
        for (const a of used)a.bind();
        for (const e of fused)e.bind();
        return focus;
    }
}
