import * as THREE from "three";
import { NOINK } from "./ink.js";
export class Occluder {
    mesh;
    mat;
    constructor(){
        this.mat = new THREE.MeshBasicMaterial({
            color: "#0d0c0b",
            fog: false,
            toneMapped: false
        });
        this.mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.mat);
        this.mesh.name = "occluder";
        this.mesh.visible = false;
        this.mesh.castShadow = false;
        this.mesh.receiveShadow = false;
        this.mesh.frustumCulled = false;
        this.mesh.layers.set(NOINK);
    }
    apply(s) {
        const m = this.mesh;
        m.visible = !!s;
        if (!s) return;
        m.position.set(...s.pos);
        m.rotation.set(0, s.yaw, 0);
        m.scale.set(s.w, s.h, s.t);
        this.mat.color.set(s.color);
    }
}
