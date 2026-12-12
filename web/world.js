import * as THREE from "three";
import { FPS, SHOTS, camAt } from "./story.js";
import { LIGHTS } from "./lights.js";
import { NOINK } from "./ink.js";
import { REAL_PRESET, makeSky, setSky, makeClouds, setClouds, realFog } from "./real.js";
import { enrichWorld, RICH, ColorRig } from "./rich.js";
import { canyonSet, hallSet, courtSet, stormSea } from "./sets.js";
export const loadKit = ()=>Promise.resolve({});
const rad = (d)=>d * Math.PI / 180;
const FILL = {
    day: {
        sky: "#5f9dff",
        ground: "#c8804a",
        hemi: 0.34,
        rim: "#6fe0ff",
        rimI: 0.7
    },
    golden: {
        sky: "#8b5fe0",
        ground: "#ff9244",
        hemi: 0.26,
        rim: "#ff5aa5",
        rimI: 1.0
    },
    indoor: {
        sky: "#e8dccf",
        ground: "#8c6a50",
        hemi: 0.55,
        rim: "#ffd7a8",
        rimI: 0.3
    },
    night: {
        sky: "#4a5cc0",
        ground: "#1c2a6a",
        hemi: 0.42,
        rim: "#8aa4ff",
        rimI: 0.9
    }
};
export class World {
    root = new THREE.Group();
    sunOverride = null;
    lapse = null;
    lastSun = new THREE.Vector3(0, 1, 0);
    light = "day";
    rim = new THREE.DirectionalLight("#bcd4ff", 0);
    sun = new THREE.DirectionalLight("#fff1dc", 3);
    hemi = new THREE.HemisphereLight("#ffffff", "#808080", 0);
    sky = makeSky();
    clouds = makeClouds();
    rfog = realFog(REAL_PRESET.day);
    rig;
    sets = [];
    constructor(_kit){
        const R = this.root;
        this.rig = new ColorRig(R);
        this.sets.push(canyonSet(R, this.rig, [
            0,
            0,
            0
        ]), hallSet(R, this.rig, [
            5000,
            0,
            0
        ]), courtSet(R, this.rig, [
            10000,
            0,
            0
        ]), stormSea(R, this.rig, [
            15000,
            0,
            0
        ]));
        const far = (x, col, y, s = 6000)=>{
            const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
                color: col,
                roughness: 1
            }));
            m.position.set(x, y, 0);
            m.receiveShadow = false;
            R.add(m);
        };
        far(10000, "#a3a27a", -0.3, 3600);
        far(15000, "#061a5a", -0.6, 3600);
        R.add(this.sky, this.clouds, this.sun, this.sun.target, this.hemi, this.rim, this.rim.target);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
        enrichWorld(R);
    }
    update(id, f, cam, scene) {
        const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], P = REAL_PRESET[s.light], c = camAt(id, f);
        cam.position.set(...c.pos);
        cam.up.set(0, 1, 0);
        cam.lookAt(...c.look);
        cam.fov = c.fov;
        cam.near = 0.05;
        cam.far = 4000;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        cam.layers.enable(NOINK);
        const focus = new THREE.Vector3(...c.look), sv = this.sunOverride ?? s.sun, az = rad(sv[0]), el = rad(sv[1]);
        const sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
        this.sun.position.copy(focus).addScaledVector(sunDir, 150);
        this.sun.target.position.copy(focus);
        const sc = this.sun.shadow.camera, R = id === 5 ? 90 : 60;
        sc.left = -R;
        sc.right = R;
        sc.top = R;
        sc.bottom = -R;
        sc.near = 20;
        sc.far = 340;
        sc.updateProjectionMatrix();
        this.sun.shadow.bias = L.bias;
        this.sun.shadow.normalBias = L.normalBias * 3;
        this.sun.color.set(P.sunCol);
        this.sun.intensity = s.light === "indoor" ? P.sunI * 0.25 : P.sunI;
        const FL = FILL[s.light];
        this.hemi.color.set(FL.sky);
        this.hemi.groundColor.set(FL.ground);
        this.hemi.intensity = RICH ? FL.hemi : 0;
        this.lastSun.copy(sunDir);
        this.light = s.light;
        this.rim.position.copy(focus).add(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z).normalize().multiplyScalar(100));
        this.rim.target.position.copy(focus);
        this.rim.color.set(FL.rim);
        this.rim.intensity = FL.rimI;
        this.rig.apply(s.light, t);
        setSky(this.sky, P, sunDir, cam.position);
        setClouds(this.clouds, P, sunDir, cam.position, t);
        this.rfog.color.set(P.fog);
        this.rfog.density = P.fogDensity * (id <= 2 ? 0.7 : 1.2);
        scene.fog = this.rfog;
        scene.background = null;
        for (const st of this.sets)st.tick(t, cam.position);
        return focus;
    }
}
