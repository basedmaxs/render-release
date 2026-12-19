import * as THREE from "three";
const mat = (c, rough = 0.7, metal = 0)=>new THREE.MeshStandardMaterial({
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
const cyl = (r, h, m, seg = 12)=>new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w, h, d, m)=>new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const held = (o, id, make, rotation = [
    0,
    0,
    0
], offset = [
    0,
    0,
    0
])=>({
        id: o.id ?? id,
        side: o.side ?? 1,
        scale: o.scale,
        offset,
        rotation,
        body: true,
        make: ()=>cast(make())
    });
export const broom = (o = {})=>held(o, "broom", ()=>{
        const g = new THREE.Group(), pole = cyl(0.014, 1.45, mat("#a9825a"));
        pole.position.y = 0.075;
        const head = box(0.34, 0.05, 0.07, mat("#c9a24a", 0.9));
        head.position.y = -0.62;
        const bristles = box(0.3, 0.13, 0.06, mat(o.color ?? "#d8c27a", 1));
        bristles.position.y = -0.69;
        g.add(pole, head, bristles);
        return g;
    }, [
        -0.32,
        0,
        0
    ], [
        0,
        -0.05,
        0
    ]);
export const shovel = (o = {})=>held(o, "shovel", ()=>{
        const g = new THREE.Group(), shaft = cyl(0.018, 1.25, mat("#8a6a44"));
        shaft.position.y = -0.05;
        const handle = cyl(0.016, 0.2, mat("#8a6a44"));
        handle.rotation.z = Math.PI / 2;
        handle.position.y = 0.58;
        const blade = box(0.2, 0.26, 0.015, mat(o.color ?? "#9aa3ad", 0.4, 0.6));
        blade.position.y = -0.72;
        g.add(shaft, handle, blade);
        return g;
    }, [
        -0.22,
        0,
        0
    ]);
export const hammer = (o = {})=>held(o, "hammer", ()=>{
        const g = new THREE.Group(), shaft = cyl(0.02, 0.95, mat("#8a6a44"));
        shaft.position.y = 0.2;
        const head = box(0.11, 0.11, 0.26, mat(o.color ?? "#5d6670", 0.4, 0.7));
        head.position.y = 0.7;
        g.add(shaft, head);
        return g;
    }, [
        -0.1,
        0,
        0
    ]);
export const rifle = (o = {})=>held(o, "rifle", ()=>{
        const g = new THREE.Group(), body = box(0.045, 0.07, 0.62, mat("#3b3f46", 0.5, 0.4)), barrel = cyl(0.014, 0.5, mat("#25282d", 0.4, 0.6)), stock = box(0.05, 0.09, 0.24, mat(o.color ?? "#7a5a3a", 0.8));
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.01, 0.5);
        stock.position.set(0, -0.02, -0.4);
        body.position.set(0, 0, 0.05);
        const grip = box(0.04, 0.12, 0.04, mat("#25282d"));
        grip.position.set(0, -0.08, -0.02);
        g.add(body, barrel, stock, grip);
        return g;
    }, [
        0,
        0,
        0
    ], [
        0,
        0.02,
        0
    ]);
export const crate = (o = {})=>held(o, "crate", ()=>box(0.3, 0.3, 0.42, mat(o.color ?? "#b88a4a", 0.85)), [
        0,
        0,
        0
    ], [
        0,
        0,
        0.1
    ]);
export const lookoutTower = (o = {})=>{
    const h = o.h ?? 4.2, g = new THREE.Group(), wood = mat(o.color ?? "#8e6b44", 0.9), dark = mat("#6d4f31", 0.9);
    for (const [x, z] of [
        [
            -0.8,
            -0.8
        ],
        [
            0.8,
            -0.8
        ],
        [
            -0.8,
            0.8
        ],
        [
            0.8,
            0.8
        ]
    ]){
        const p = box(0.14, h, 0.14, wood);
        p.position.set(x, h / 2, z);
        g.add(p);
    }
    for (const y of [
        h * 0.35,
        h * 0.7
    ])for (const [w, d, x, z] of [
        [
            1.7,
            0.08,
            0,
            -0.8
        ],
        [
            1.7,
            0.08,
            0,
            0.8
        ],
        [
            0.08,
            1.7,
            -0.8,
            0
        ],
        [
            0.08,
            1.7,
            0.8,
            0
        ]
    ]){
        const b = box(w, 0.1, d, dark);
        b.position.set(x, y, z);
        g.add(b);
    }
    const floor = box(2.2, 0.12, 2.2, wood);
    floor.position.y = h;
    g.add(floor);
    for (const [w, d, x, z] of [
        [
            2.2,
            0.06,
            0,
            -1.07
        ],
        [
            2.2,
            0.06,
            0,
            1.07
        ],
        [
            0.06,
            2.2,
            -1.07,
            0
        ],
        [
            0.06,
            2.2,
            1.07,
            0
        ]
    ]){
        const r = box(w, 0.07, d, mat(o.rail ?? "#c8b48a", 0.9));
        r.position.set(x, h + 0.9, z);
        g.add(r);
    }
    for (const [x, z] of [
        [
            -1.07,
            -1.07
        ],
        [
            1.07,
            -1.07
        ],
        [
            -1.07,
            1.07
        ],
        [
            1.07,
            1.07
        ]
    ]){
        const p = box(0.07, 0.9, 0.07, wood);
        p.position.set(x, h + 0.45, z);
        g.add(p);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.9, 4), mat("#9c3a2e", 0.9));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + 2.2;
    g.add(roof);
    for (const [x, z] of [
        [
            -1.0,
            -1.0
        ],
        [
            1.0,
            -1.0
        ],
        [
            -1.0,
            1.0
        ],
        [
            1.0,
            1.0
        ]
    ]){
        const p = box(0.07, 1.3, 0.07, wood);
        p.position.set(x, h + 1.55, z);
        g.add(p);
    }
    for (const x of [
        -0.24,
        0.24
    ]){
        const r = box(0.06, h + 0.2, 0.06, dark);
        r.position.set(x, (h + 0.2) / 2, 0.92);
        g.add(r);
    }
    for(let y = 0.3; y < h; y += 0.3){
        const r = cyl(0.025, 0.5, wood, 8);
        r.rotation.z = Math.PI / 2;
        r.position.set(0, y, 0.92);
        g.add(r);
    }
    return cast(g);
};
export const jeep = (o = {})=>{
    const g = new THREE.Group(), body = mat(o.color ?? "#5e7a4a", 0.6, 0.2), dark = mat("#2b2d31", 0.8);
    const floor = box(1.5, 0.12, 3.3, body);
    floor.position.y = 0.42;
    g.add(floor);
    const hood = box(1.4, 0.34, 1.1, body);
    hood.position.set(0, 0.62, 1.2);
    g.add(hood);
    const grille = box(1.2, 0.26, 0.05, dark);
    grille.position.set(0, 0.62, 1.78);
    g.add(grille);
    for (const x of [
        -0.72,
        0.72
    ]){
        const side = box(0.08, 0.34, 1.7, body);
        side.position.set(x, 0.72, -0.5);
        g.add(side);
    }
    const back = box(1.5, 0.34, 0.08, body);
    back.position.set(0, 0.72, -1.4);
    g.add(back);
    const seat = box(0.5, 0.1, 0.5, mat("#3d3329", 0.9));
    seat.position.set(-0.28, 0.42, -0.15);
    g.add(seat);
    const wheelM = mat("#18191c", 0.95);
    for (const [x, z] of [
        [
            -0.8,
            1.05
        ],
        [
            0.8,
            1.05
        ],
        [
            -0.8,
            -1.0
        ],
        [
            0.8,
            -1.0
        ]
    ]){
        const w = cyl(0.34, 0.24, wheelM, 20);
        w.rotation.z = Math.PI / 2;
        w.position.set(x, 0.34, z);
        g.add(w);
    }
    const col = cyl(0.025, 0.5, dark);
    col.position.set(-0.28, 0.82, 0.3);
    col.rotation.x = -0.9;
    g.add(col);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 20), dark);
    wheel.position.set(-0.28, 1.02, 0.42);
    wheel.rotation.x = -0.9 + Math.PI / 2 - Math.PI / 2;
    g.add(wheel);
    const wind = box(1.3, 0.46, 0.03, mat("#9ec4d8", 0.2));
    wind.position.set(0, 1.05, 0.62);
    wind.rotation.x = -0.35;
    wind.material.transparent = true;
    wind.material.opacity = 0.35;
    g.add(wind);
    return cast(g);
};
