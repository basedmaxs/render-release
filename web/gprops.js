import * as THREE from "three";
const mat = (c, rough = 0.8, metal = 0)=>new THREE.MeshStandardMaterial({
        color: c,
        roughness: rough,
        metalness: metal
    });
const castAll = (o)=>{
    o.traverse((m)=>{
        m.castShadow = true;
    });
    return o;
};
const cyl = (r, h, m, seg = 14)=>new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w, h, d, m)=>new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
export const paddle = ()=>({
        id: "paddle",
        side: 1,
        offset: [
            0,
            -0.05,
            0
        ],
        rotation: [
            -0.32,
            0,
            0
        ],
        body: true,
        make: ()=>castAll((()=>{
                const g = new THREE.Group(), pole = cyl(0.017, 1.45, mat("#9a6e44"));
                pole.position.y = 0.075;
                const blade = box(0.2, 0.3, 0.035, mat("#b78552"));
                blade.position.y = -0.6;
                g.add(pole, blade);
                return g;
            })())
    });
export const bowl = (o = {})=>({
        id: "bowl",
        side: 1,
        from: o.from,
        to: o.to,
        offset: [
            0,
            0,
            0.1
        ],
        rotation: [
            0,
            0,
            0
        ],
        body: true,
        make: ()=>castAll((()=>{
                const g = new THREE.Group(), b = cyl(0.17, 0.07, mat("#7a5230"));
                const heap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), mat("#f7f0e2", 0.95));
                heap.scale.set(1, 0.5, 1);
                heap.position.y = 0.05;
                g.add(b, heap);
                return g;
            })())
    });
export const gulaBlock = (o = {})=>({
        id: "gula",
        side: 1,
        from: o.from,
        to: o.to,
        offset: [
            0,
            0.05,
            0.05
        ],
        rotation: [
            0,
            0,
            0
        ],
        body: false,
        make: ()=>castAll((()=>{
                const g = new THREE.Group(), a = cyl(0.1, 0.06, mat("#7b4521", 0.7)), b = cyl(0.1, 0.06, mat("#8a4f26", 0.7));
                b.position.y = 0.065;
                g.add(a, b);
                return g;
            })())
    });
