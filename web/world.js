import * as THREE from "three";
import { FPS, SHOTS, TAKE, camAt, skyAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { CHAR } from "./shade.js";
import { NOINK } from "./ink.js";
import { CARD_K, setPush, PUSH_STAND, setCardLight } from "./cardshade.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real.js";
import { lightingAt } from "./skymix.js";
import { Places } from "./places.js";
import { Occluder } from "./occluder.js";
import { Pool, Actor, Fx, HeldRig, stage } from "./cast.js";
import { bengkel, lahan, tungku, pisang, bak, bambu, bilah } from "./set_places.js";
const rad = (d)=>d * Math.PI / 180;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const loadKit = async ()=>({});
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
export class World {
    root = new THREE.Group();
    sunOverride = null;
    lapse = null;
    lastSun = new THREE.Vector3(0, 1, 0);
    light = "day";
    pool = new Pool();
    actors = [];
    fxs = [];
    held = new HeldRig(this.root);
    rim = new THREE.DirectionalLight("#bcd4ff", 0);
    sun = new THREE.DirectionalLight("#fff1dc", 3);
    hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
    sky = makeSky();
    clouds = makeClouds();
    rfog = realFog(REAL_PRESET.day);
    occ = new Occluder();
    places;
    constructor(_kit){
        const R = this.root;
        this.places = new Places(R, [
            {
                name: "bengkel",
                at: S(0),
                build: (root, _rig, at)=>bengkel(root, at)
            },
            {
                name: "lahan",
                at: S(1),
                build: (root, _rig, at)=>lahan(root, at)
            },
            {
                name: "tungku",
                at: S(2),
                build: (root, _rig, at)=>tungku(root, at)
            },
            {
                name: "pisang",
                at: S(3),
                build: (root, _rig, at)=>pisang(root, at)
            },
            {
                name: "bak",
                at: S(4),
                build: (root, _rig, at)=>bak(root, at)
            },
            {
                name: "bambu",
                at: S(5),
                build: (root, _rig, at)=>bambu(root, at)
            },
            {
                name: "bilah",
                at: S(6),
                build: (root, _rig, at)=>bilah(root, at)
            }
        ], {
            keep: 2
        });
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target, this.occ.mesh);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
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
        const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], c = camAt(id, f);
        const LT = lightingAt({
            SHOTS,
            skyAt
        }, id, f, REAL_PRESET), P = LT.P;
        cam.position.set(...c.pos);
        cam.up.set(0, 1, 0);
        cam.lookAt(...c.look);
        cam.fov = c.fov;
        cam.near = 0.05;
        cam.far = 2500;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        cam.layers.enable(NOINK);
        const focus = new THREE.Vector3(...c.look), az = rad(LT.sun[0]), el = rad(LT.sun[1]), sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
        this.sun.position.copy(focus).addScaledVector(sunDir, 150);
        this.sun.target.position.copy(focus);
        const sc = this.sun.shadow.camera;
        sc.left = -50;
        sc.right = 50;
        sc.top = 50;
        sc.bottom = -50;
        sc.near = 20;
        sc.far = 320;
        sc.updateProjectionMatrix();
        this.sun.shadow.bias = L.bias;
        this.sun.shadow.normalBias = L.normalBias * 3;
        this.sun.color.set(P.sunCol);
        this.sun.intensity = P.sunI;
        const FL = FILL[s.light];
        this.hemi.color.set(FL.sky);
        this.hemi.groundColor.set(FL.ground);
        this.hemi.intensity = FL.hemi;
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        this.rim.color.set(FL.rim);
        this.rim.intensity = FL.rimI;
        this.lastSun.copy(sunDir);
        this.light = s.light;
        this.places.show([
            {
                name: s.place,
                light: s.light
            }
        ], t, cam.position);
        this.occ.apply(TAKE.occluderAt(f));
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.rfog.color.set(P.fog);
        this.rfog.density = P.fogDensity * 1.2;
        scene.fog = this.rfog;
        scene.background = null;
        CHAR.uCharTint.value.set(...L.charTint);
        CHAR.uCharShade.value = L.charShade;
        CHAR.uGrad.value = L.charGrad;
        CHAR.uBodyGrad.value = L.bodyGrad;
        CHAR.uSideTint.value.set(...L.sideTint);
        CARD_K.uGain.value = P.cardGain;
        setCardLight(P, sunDir);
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
            a.mesh.scale.set((p.scale ?? 1) * (p.squash?.[0] ?? 1), (p.scale ?? 1) * (p.squash?.[1] ?? 1), p.scale ?? 1);
            a.mesh.castShadow = L.actorShadow;
            used.push(a);
        });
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
        this.held.update(st.held);
        this.pool.flush();
        for (const a of used)a.bind();
        for (const e of fused)e.bind();
        return focus;
    }
}
