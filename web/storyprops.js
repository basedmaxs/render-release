import * as THREE from "three";
const mat = (c, rough = 0.8, metal = 0)=>new THREE.MeshStandardMaterial({
        color: c,
        roughness: rough,
        metalness: metal
    });
const cast = (o)=>{
    o.traverse((m)=>{
        m.castShadow = true;
    });
    return o;
};
export const lidi = ()=>({
        id: "lidi",
        side: 1,
        body: true,
        offset: [
            0,
            0.0,
            0.3
        ],
        rotation: [
            -0.22,
            0,
            0
        ],
        make: ()=>{
            const g = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.005, 0.8, 8).rotateX(Math.PI / 2), mat("#d8c27a", 0.7));
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), mat("#e8d890"));
            tip.position.z = 0.4;
            g.add(s, tip);
            return cast(g);
        }
    });
export const polong = ()=>({
        id: "polong",
        side: 1,
        body: true,
        offset: [
            0,
            0.02,
            0.18
        ],
        rotation: [
            -0.5,
            0,
            0
        ],
        make: ()=>{
            const g = new THREE.Group();
            for(let i = 0; i < 9; i++){
                const p = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 0.3, 6), mat(i % 2 ? "#2a160d" : "#3a2216", 0.55));
                p.position.set((i - 4) * 0.012, 0.15, 0);
                p.rotation.z = (i - 4) * 0.045;
                g.add(p);
            }
            const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), mat("#c9a24a", 0.9));
            tie.position.y = 0.02;
            g.add(tie);
            return cast(g);
        }
    });
export const uang = ()=>({
        id: "uang",
        side: 1,
        body: true,
        offset: [
            0,
            0.05,
            0.16
        ],
        rotation: [
            0,
            0,
            0
        ],
        make: ()=>{
            const g = new THREE.Group();
            for(let i = 0; i < 6; i++){
                const n = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.006, 0.075), mat(i % 2 ? "#c8343a" : "#b92b33", 0.7));
                n.position.set(0, i * 0.007, 0);
                n.rotation.y = (i - 3) * 0.07;
                g.add(n);
            }
            const band = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.08), mat("#f2e8c8", 0.8));
            band.position.y = 0.021;
            g.add(band);
            return cast(g);
        }
    });
