
import { runKeys, move } from "./camera.js";
export const FPS = 30;
export const TOTAL = 1699;
export const FLASH_AT = 100000;
const DAY = [
    38,
    36
];
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 368,
        light: "day",
        sun: DAY,
        scene: "s1"
    },
    {
        id: 2,
        a: 368,
        b: 478,
        light: "day",
        sun: DAY,
        scene: "s2"
    },
    {
        id: 3,
        a: 478,
        b: 596,
        light: "day",
        sun: DAY,
        scene: "s3"
    },
    {
        id: 4,
        a: 596,
        b: 1065,
        light: "day",
        sun: [
            48,
            36
        ],
        scene: "s4"
    },
    {
        id: 5,
        a: 1065,
        b: 1440,
        light: "day",
        sun: [
            30,
            40
        ],
        scene: "s5"
    },
    {
        id: 6,
        a: 1440,
        b: 1545,
        light: "day",
        sun: DAY,
        scene: "s6"
    },
    {
        id: 7,
        a: 1545,
        b: 1632,
        light: "day",
        sun: [
            30,
            40
        ],
        scene: "s7"
    },
    {
        id: 8,
        a: 1632,
        b: TOTAL,
        light: "golden",
        sun: [
            196,
            9
        ],
        scene: "s8"
    }
];
export const XFADE = {
    2: 8,
    3: 8,
    5: 8,
    6: 8,
    7: 6,
    8: 8
};
export const shotAt = (f)=>SHOTS.find((s)=>f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f)=>{
    for (const s of SHOTS){
        const x = XFADE[s.id];
        if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [
            {
                id: s.id - 1,
                alpha: 1
            },
            {
                id: s.id,
                alpha: (f - (s.a - x / 2) + 1) / (x + 1)
            }
        ];
    }
    return [
        {
            id: shotAt(f).id,
            alpha: 1
        }
    ];
};
export const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const ss = (x)=>{
    const t = clamp01(x);
    return t * t * (3 - 2 * t);
};
const lerp = (a, b, t)=>a + (b - a) * t;
const lerp3 = (a, b, t)=>[
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t),
        lerp(a[2], b[2], t)
    ];
export const FX = 60;
export const DBLOCK = [
    -150,
    0,
    0
];
export const NODULE = {
    x: 1.0,
    y: -1.55,
    r: 0.52
};
export const SARI_AT = [
    0.0,
    5.65
];
export const PET_AT = [
    -1.45,
    5.62
];
export const FLOOR_Y = (z)=>z > 5.1 && z < 6.3 ? 0.28 : 0;
export const NODULE_LOCAL = [
    0.005,
    -0.27,
    0.07
];
const PLANT = [
    0.55,
    0.0,
    4.75
], HELD1 = [
    0.3,
    1.2,
    5.15
], HELD2 = [
    -0.78,
    1.2,
    5.4
], HELD3 = [
    0.2,
    1.15,
    5.2
], UP = [
    0.0,
    1.95,
    5.5
];
export const heroPose = (f)=>{
    const sway = Math.sin(f * 0.07) * 0.025, open = ss((f - 826) / 30);
    const base = {
        visible: true,
        scale: 1.15,
        open
    };
    if (f < 170) return {
        ...base,
        pos: PLANT,
        yaw: 0.4,
        tilt: Math.sin(f * 0.9) * 0.01 * (f > 120 ? 1 + (f - 120) * 0.04 : 0),
        roll: 0
    };
    if (f < 202) {
        const u = (f - 170) / 32, e = 1 - Math.pow(1 - u, 3), p = lerp3(PLANT, HELD1, e);
        return {
            ...base,
            pos: [
                p[0],
                p[1] + Math.sin(Math.PI * u) * 0.16,
                p[2]
            ],
            yaw: lerp(0.4, 0.9, e),
            tilt: Math.sin(u * Math.PI * 4) * 0.2 * (1 - u),
            roll: 0
        };
    }
    if (f < 700) return {
        ...base,
        pos: [
            HELD1[0],
            HELD1[1] + sway * 0.4,
            HELD1[2]
        ],
        yaw: 0.9,
        tilt: 0,
        roll: sway
    };
    if (f < 740) {
        const e = ss((f - 700) / 40);
        return {
            ...base,
            pos: lerp3(HELD1, HELD2, e),
            yaw: lerp(0.9, 0.45, e),
            tilt: 0,
            roll: sway
        };
    }
    if (f < 1440) return {
        ...base,
        pos: [
            HELD2[0],
            HELD2[1] + sway * 0.3,
            HELD2[2]
        ],
        yaw: 0.45,
        tilt: 0,
        roll: sway
    };
    if (f < 1632) return {
        ...base,
        open: 1,
        pos: [
            HELD3[0],
            HELD3[1] + sway * 0.4,
            HELD3[2]
        ],
        yaw: 0.6,
        tilt: 0,
        roll: sway
    };
    const e = ss((f - 1632) / 20);
    return {
        ...base,
        open: 1,
        pos: lerp3(HELD3, UP, e),
        yaw: 0.6,
        tilt: 0,
        roll: sway
    };
};
const rotY = (y, v)=>[
        v[0] * Math.cos(y) + v[2] * Math.sin(y),
        v[1],
        -v[0] * Math.sin(y) + v[2] * Math.cos(y)
    ];
export const noduleWorld = (f)=>{
    const h = heroPose(f), v = rotY(h.yaw, [
        NODULE_LOCAL[0] * h.scale,
        NODULE_LOCAL[1] * h.scale,
        NODULE_LOCAL[2] * h.scale
    ]);
    return [
        h.pos[0] + v[0],
        h.pos[1] + v[1],
        h.pos[2] + v[2]
    ];
};
export const FINGER = (f)=>{
    const h = heroPose(f), n = noduleWorld(f), rad = 0.06 * h.scale;
    const inn = ss((f - 775) / 22), press = ss((f - 800) / 12) * (1 - ss((f - 830) / 8)), out = ss((f - 838) / 24);
    const x = lerp(0.5, 0.098, inn) + out * 0.4, y = lerp(0.06, 0.0, inn) - 0.012 * press + Math.sin(f * 1.7) * 0.002 * press, z = rad + 0.012 - 0.013 * press;
    const v = rotY(h.yaw, [
        x,
        y,
        z
    ]);
    return {
        visible: f >= 775 && f < 866,
        pos: [
            n[0] + v[0],
            n[1] + v[1],
            n[2] + v[2]
        ],
        rz: -0.12 * press,
        ry: h.yaw
    };
};
const hold = (from, look, f0, f1, fov, creep = 0.05, roll = 0, look1)=>move({
        from,
        to: lerp3(from, look, creep),
        look,
        look1: look1 ?? look,
        f0,
        f1,
        fov,
        fov1: fov - 0.6,
        roll,
        ease: "linear"
    });
const glideTo = (from, to, look, look1, f0, f1, fov, fov1 = fov, roll = 0, roll1 = roll)=>move({
        from,
        to,
        look,
        look1,
        f0,
        f1,
        fov,
        fov1,
        roll,
        roll1,
        ease: "smooth"
    });
const FACE1 = [
    0.0,
    1.05,
    5.65
];
const macro = (f0, f1, c0 = 0.58, c1 = 0.46, swing = 0.14)=>(f)=>{
        const u = clamp01((f - f0) / (f1 - f0)), n = noduleWorld(f), y = heroPose(f).yaw, d = lerp(c0, c1, u), a = swing * (u - 0.5);
        const off = rotY(y + a, [
            0.1,
            0.03,
            d
        ]);
        return {
            pos: [
                n[0] + off[0],
                n[1] + off[1],
                n[2] + off[2]
            ],
            look: n,
            fov: 28
        };
    };
const D = (x, y, z)=>[
        DBLOCK[0] + x,
        y,
        DBLOCK[2] + z
    ];
const F = (x, y, z)=>[
        FX + x,
        y,
        z
    ];
const KEYS = {
    1: [
        {
            f: 0,
            s: hold([
                3.4,
                1.05,
                9.6
            ], [
                -0.2,
                0.75,
                5.5
            ], 0, 60, 46, 0.05)
        },
        {
            f: 52,
            dur: 34,
            s: hold([
                2.0,
                0.95,
                8.2
            ], [
                0.2,
                0.75,
                5.3
            ], 52, 150, 38, 0.07)
        },
        {
            f: 146,
            dur: 20,
            s: hold([
                1.2,
                0.55,
                6.4
            ], [
                0.55,
                0.42,
                4.75
            ], 146, 190, 32, 0.06)
        },
        {
            f: 190,
            cut: true,
            s: glideTo([
                1.6,
                1.0,
                6.3
            ], [
                1.35,
                1.05,
                6.0
            ], [
                0.3,
                0.95,
                5.15
            ], [
                0.3,
                0.95,
                5.15
            ], 190, 310, 34, 31)
        },
        {
            f: 310,
            cut: true,
            s: hold([
                0.85,
                1.05,
                6.95
            ], FACE1, 310, 368, 30, 0.1)
        }
    ],
    2: [
        {
            f: 368,
            s: hold(F(-3.2, 1.2, 13.0), F(0.6, 1.0, 7.0), 368, 392, 50, 0.04)
        },
        {
            f: 384,
            dur: 24,
            s: hold(F(3.9, 0.9, 9.6), F(2.1, 0.55, 6.2), 384, 432, 40, 0.08)
        },
        {
            f: 424,
            dur: 22,
            s: hold(F(2.6, 1.15, 9.0), F(0.6, 1.0, 4.4), 424, 478, 40, 0.08)
        }
    ],
    3: [
        {
            f: 478,
            s: hold([
                0.6,
                1.05,
                6.8
            ], FACE1, 478, 540, 32, 0.08)
        },
        {
            f: 540,
            dur: 56,
            s: glideTo([
                0.64,
                1.05,
                6.74
            ], [
                3.0,
                3.4,
                16.0
            ], FACE1, [
                0.0,
                0.6,
                -2.0
            ], 540, 596, 32, 58, 0, 0.06)
        }
    ],
    4: [
        {
            f: 596,
            s: hold([
                5.8,
                1.25,
                8.3
            ], [
                -3.2,
                0.95,
                5.6
            ], 596, 640, 54, 0.04)
        },
        {
            f: 626,
            dur: 26,
            s: glideTo([
                -0.9,
                1.2,
                11.4
            ], [
                -0.5,
                1.1,
                9.8
            ], [
                -1.2,
                0.95,
                5.6
            ], [
                -0.7,
                0.9,
                5.6
            ], 626, 736, 56, 46)
        },
        {
            f: 736,
            cut: true,
            s: macro(736, 1004)
        },
        {
            f: 1004,
            cut: true,
            s: hold([
                -1.0,
                1.15,
                8.3
            ], [
                -0.75,
                0.95,
                5.6
            ], 1004, 1065, 40, 0.07)
        }
    ],
    5: [
        {
            f: 1065,
            s: hold(D(1.0, -0.5, 10.5), D(0.0, -1.2, 0), 1065, 1110, 48, 0.05)
        },
        {
            f: 1098,
            dur: 32,
            s: hold(D(0.9, -1.45, 3.4), D(1.0, -1.55, 0), 1098, 1162, 34, 0.07)
        },
        {
            f: 1160,
            dur: 18,
            s: hold(D(1.6, -2.0, 2.8), D(1.1, -2.12, 0.06), 1160, 1235, 34, 0.06)
        },
        {
            f: 1232,
            dur: 28,
            s: hold(D(0.5, -0.6, 11.0), D(0.5, -0.5, 0), 1232, 1345, 50, 0.06)
        },
        {
            f: 1342,
            dur: 24,
            s: hold(D(0.9, -1.3, 3.6), D(1.0, -1.45, 0), 1342, 1440, 34, 0.08)
        }
    ],
    6: [
        {
            f: 1440,
            s: hold([
                0.9,
                1.05,
                6.9
            ], FACE1, 1440, 1545, 32, 0.1)
        }
    ],
    7: [
        {
            f: 1545,
            s: hold(D(1.4, -0.9, 5.2), D(0.9, -1.4, 0), 1545, 1590, 40, 0.06)
        },
        {
            f: 1560,
            dur: 26,
            s: hold(D(1.6, -0.4, 4.2), D(0.9, -0.9, 0.2), 1560, 1596, 38, 0.06)
        },
        {
            f: 1590,
            dur: 32,
            s: hold(D(-0.2, -0.5, 10.5), D(-0.3, 0.1, 1.3), 1590, 1632, 54, 0.05)
        }
    ],
    8: [
        {
            f: 1632,
            s: glideTo([
                -0.9,
                1.2,
                8.0
            ], [
                1.6,
                2.6,
                17.5
            ], [
                0.1,
                1.2,
                5.5
            ], [
                0.0,
                1.0,
                3.0
            ], 1632, TOTAL, 40, 50, 0, 0.06)
        }
    ]
};
export const camAt = (id, f)=>runKeys(KEYS[id], f);
const dx = DBLOCK[0], dz = DBLOCK[2];
export const MODES = [
    {
        mode: "PERCEPTION_FX",
        kind: "panic",
        a: 500,
        b: 548,
        k0: 0.45,
        k1: 1
    },
    {
        mode: "HIGHLIGHT",
        a: 905,
        b: 1000,
        target: "nodule0",
        color: "#37f2ff",
        bgSat: 0.35,
        bgDim: 0.7
    },
    {
        mode: "CUTAWAY",
        a: 1065,
        b: 1440,
        targets: [
            "soilBlock"
        ],
        axis: "z",
        at: dz,
        remove: 1,
        capColor: "#9a6a40",
        sweep: {
            from: dz + 1.7,
            to: dz,
            frames: 28
        }
    },
    {
        mode: "CUTAWAY",
        a: 1104,
        b: 1440,
        targets: [
            "bigNodule"
        ],
        axis: "z",
        at: dz,
        remove: 1,
        capColor: "#ffa6c4",
        sweep: {
            from: dz + 0.6,
            to: dz,
            frames: 22
        }
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 1252,
        b: 1356,
        path: [
            [
                dx + 2.4,
                3.0,
                dz + 0.5
            ],
            [
                dx + 2.0,
                0.6,
                dz + 0.4
            ],
            [
                dx + 1.6,
                -0.5,
                dz + 0.35
            ],
            [
                dx + 1.0,
                -1.05,
                dz + 0.3
            ]
        ],
        lines: 14,
        width: 0.025,
        color: "#bfe6ff",
        arc: 0.25,
        speed: 0.9
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 1358,
        b: 1440,
        from: [
            dx + 0.8,
            -1.0,
            dz + 0.3
        ],
        dir: [
            -0.15,
            1,
            0
        ],
        color: "#8dff7a",
        count: 90,
        spread: 0.45,
        size: 0.06
    },
    {
        mode: "CUTAWAY",
        a: 1545,
        b: 1632,
        targets: [
            "soilBlock"
        ],
        axis: "z",
        at: dz,
        remove: 1,
        capColor: "#9a6a40",
        sweep: {
            from: dz + 1.7,
            to: dz,
            frames: 10
        }
    },
    {
        mode: "CUTAWAY",
        a: 1545,
        b: 1632,
        targets: [
            "bigNodule"
        ],
        axis: "z",
        at: dz,
        remove: 1,
        capColor: "#ffa6c4",
        sweep: {
            from: dz + 0.6,
            to: dz,
            frames: 8
        }
    },
    {
        mode: "PERCEPTION_FX",
        kind: "dizzy",
        a: 1522,
        b: 1545,
        k0: 0.3,
        k1: 0.7
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 1580,
        b: 1632,
        from: [
            dx + 0.75,
            -0.8,
            dz + 0.0
        ],
        dir: [
            0,
            1,
            0
        ],
        color: "#f3eee6",
        count: 50,
        spread: 0.18,
        size: 0.09
    }
];
