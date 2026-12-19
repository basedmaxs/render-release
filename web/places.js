import * as THREE from "three";
import { ColorRig, enrichWorld } from "./rich.js";
export class Places {
    root;
    map = new Map();
    clock = 0;
    keep;
    constructor(root, defs, opt = {}){
        this.root = root;
        this.keep = Math.max(1, opt.keep ?? 2);
        for (const d of defs){
            if (this.map.has(d.name)) throw new Error(`Places: the place "${d.name}" is defined twice`);
            this.map.set(d.name, {
                def: d,
                node: null,
                rig: null,
                tick: null,
                seen: -1,
                builds: 0
            });
        }
        if (opt.lazy === false) for (const e of this.map.values())this.build(e);
    }
    has(name) {
        return this.map.has(name);
    }
    names() {
        return [
            ...this.map.keys()
        ];
    }
    build(e) {
        if (e.node) return;
        const node = new THREE.Group();
        node.name = `place:${e.def.name}`;
        node.visible = false;
        this.root.add(node);
        const rig = new ColorRig(node);
        e.tick = e.def.build(node, rig, e.def.at) ?? null;
        e.node = node;
        e.rig = rig;
        e.builds++;
        enrichWorld(node);
    }
    evict(e) {
        if (!e.node) return;
        e.node.traverse((o)=>{
            const m = o;
            if (m.geometry) m.geometry.dispose();
            for (const mat of Array.isArray(m.material) ? m.material : m.material ? [
                m.material
            ] : [])mat.dispose();
            const im = o;
            if (im.isInstancedMesh) im.dispose();
        });
        this.root.remove(e.node);
        e.node = null;
        e.rig = null;
        e.tick = null;
    }
    show(want, t, cam) {
        this.clock++;
        for (const w of want){
            const e = this.map.get(w.name);
            if (!e) throw new Error(`Places: unknown place "${w.name}" (known: ${this.names().join(", ")})`);
            this.build(e);
        }
        const on = new Set(want.map((w)=>w.name));
        for (const [name, e] of this.map){
            if (e.node) e.node.visible = on.has(name);
            if (on.has(name)) e.seen = this.clock;
        }
        const built = [
            ...this.map.values()
        ].filter((e)=>e.node).sort((a, b)=>b.seen - a.seen);
        for (const e of built.slice(this.keep))if (!on.has(e.def.name)) this.evict(e);
        for (const w of want){
            const e = this.map.get(w.name);
            e.rig.apply(w.light, t);
            e.tick?.tick(t, cam);
        }
    }
    nodeOf(name) {
        return this.map.get(name)?.node ?? undefined;
    }
    stats() {
        const built = [], visible = [], builds = {};
        let lights = 0, meshes = 0;
        for (const [n, e] of this.map){
            builds[n] = e.builds;
            if (!e.node) continue;
            built.push(n);
            if (e.node.visible) visible.push(n);
        }
        this.root.traverseVisible((o)=>{
            if (o.isLight) lights++;
            if (o.isMesh) meshes++;
        });
        return {
            built,
            visible,
            lights,
            meshes,
            builds
        };
    }
}
