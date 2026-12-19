import * as THREE from "three";
import { paint, octopus, poseOcto } from "./gurita.js";
const cast = (o)=>{
    o.traverse((m)=>{
        m.castShadow = true;
    });
    return o;
};
const held = (id, make, o = {})=>({
        id,
        side: o.side ?? 1,
        offset: o.offset ?? [
            0,
            0,
            0
        ],
        rotation: o.rotation ?? [
            0,
            0,
            0
        ],
        scale: o.scale,
        body: true,
        make: ()=>cast(make())
    });
export const ropeCoil = ()=>held("rope", ()=>{
        const g = new THREE.Group(), m = paint("#c8a867", 0.95);
        for(let i = 0; i < 4; i++){
            const t = new THREE.Mesh(new THREE.TorusGeometry(0.17 - i * 0.008, 0.028, 8, 24).rotateX(Math.PI / 2), m);
            t.position.y = i * 0.05;
            g.add(t);
        }
        return g;
    }, {
        offset: [
            0,
            0,
            0.14
        ]
    });
export const purse = ()=>held("purse", ()=>{
        const g = new THREE.Group(), leather = paint("#6b4426", 0.85), dark = paint("#241610", 0.9);
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.82), new THREE.MeshStandardMaterial({
            color: "#6b4426",
            roughness: 0.85,
            side: THREE.DoubleSide
        }));
        body.scale.set(1, 1.1, 0.8);
        g.add(body);
        const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14).rotateX(-Math.PI / 2), dark);
        mouth.position.y = 0.083;
        g.add(mouth);
        const cord = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 16).rotateX(Math.PI / 2), paint("#d9b25a", 0.7));
        cord.position.y = 0.075;
        g.add(cord);
        void leather;
        return g;
    }, {
        offset: [
            0,
            0,
            0.05
        ]
    });
export const bucketOcto = ()=>held("ember", ()=>{
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 18, 1, true), new THREE.MeshStandardMaterial({
            color: "#2f7fc0",
            roughness: 0.5,
            side: THREE.DoubleSide
        }));
        b.position.y = 0;
        g.add(b);
        const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18).rotateX(-Math.PI / 2), paint("#245f93", 0.6));
        bottom.position.y = -0.14;
        g.add(bottom);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 6, 24).rotateX(Math.PI / 2), paint("#1d4f7c", 0.5));
        rim.position.y = 0.15;
        g.add(rim);
        const o = octopus();
        o.g.scale.setScalar(0.5);
        o.g.position.set(0, 0.0, 0);
        poseOcto(o, 1.2, {
            lift: 0.25,
            curl: 0.35,
            wave: 0.1,
            rate: 1.5
        });
        g.add(o.g);
        const arm = (a)=>{
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.03, 0.26, 8), paint("#e0552b", 0.5));
            c.position.set(Math.cos(a) * 0.23, 0.0, Math.sin(a) * 0.23);
            c.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
            g.add(c);
        };
        [
            0.4,
            2.2,
            3.9,
            5.3
        ].forEach(arm);
        return g;
    }, {
        offset: [
            0,
            -0.05,
            0.22
        ]
    });
export const notes = ()=>held("uang", ()=>{
        const g = new THREE.Group();
        for(let i = 0; i < 6; i++){
            const n = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.075), paint(i % 2 ? "#c93a3e" : "#d4484a", 0.8));
            n.position.set(0, i * 0.007, 0);
            n.rotation.y = (i - 3) * 0.05;
            g.add(n);
        }
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.08), paint("#f4f2ee", 0.8));
        band.position.y = 0.02;
        g.add(band);
        return g;
    }, {
        offset: [
            0,
            0.02,
            0.12
        ]
    });
