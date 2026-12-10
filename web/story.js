
import { runKeys, move, withKicks } from "./camera.js";
export const FPS = 30;
export const TOTAL = 1670;
export const FLASH_AT = 100000;
const DAY = [
    42,
    38
], GOLD = [
    128,
    10
];
const CUTS = [
    0,
    65,
    151,
    237,
    336,
    388,
    444,
    531,
    663,
    748,
    838,
    924,
    1024,
    1056,
    1146,
    1271,
    1339,
    1417,
    1518,
    TOTAL
];
export const SHOTS = CUTS.slice(0, -1).map((a, i)=>({
        id: i + 1,
        a,
        b: CUTS[i + 1],
        light: i + 1 >= 18 ? "golden" : "day",
        sun: i + 1 >= 18 ? GOLD : DAY
    }));
export const XFADE = {
    7: 8,
    9: 8,
    11: 8,
    14: 8,
    18: 8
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
export const smooth = (a, b, x)=>{
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
export const LEAF_BASE = [
    2.3,
    0.95,
    6.0
], LEAF_DIR = [
    0.28,
    -0.96
], LEAF_LEN = 2.4;
export const leafPt = (u, side = 0)=>{
    const [dx, dz] = LEAF_DIR, sx = -dz, sz = dx;
    return [
        LEAF_BASE[0] + dx * LEAF_LEN * u + sx * side,
        LEAF_BASE[1] + 0.5 * Math.sin(Math.PI * u * 0.8) - 0.25 * u * u,
        LEAF_BASE[2] + dz * LEAF_LEN * u + sz * side
    ];
};
export const BITE = leafPt(0.58, 0.06);
export const SIREN = [
    1.3,
    0,
    2.5
];
export const SLAB = [
    46,
    1.7,
    8
];
export const SAUNG = [
    14.2,
    -3.6
];
export const FLOOR_Y = 0.9;
const L = BITE;
const CAMS = {
    1: {
        p0: [
            -4.5,
            1.5,
            4.0
        ],
        p1: [
            -4.0,
            1.55,
            3.6
        ],
        l0: [
            -6.2,
            1.2,
            0.5
        ],
        l1: [
            -5.0,
            1.25,
            0.5
        ],
        fov: 46
    },
    2: {
        p0: [
            5.8,
            1.75,
            3.6
        ],
        p1: [
            5.0,
            1.65,
            4.0
        ],
        l0: [
            2.8,
            1.3,
            4.7
        ],
        l1: [
            2.7,
            1.35,
            4.65
        ],
        fov: 38
    },
    3: {
        p0: [
            4.7,
            1.6,
            3.7
        ],
        p1: [
            4.1,
            1.55,
            4.0
        ],
        l0: [
            2.8,
            1.4,
            4.7
        ],
        l1: [
            L[0],
            L[1],
            L[2]
        ],
        fov: 34
    },
    4: {
        p0: [
            -3.0,
            1.6,
            4.6
        ],
        p1: [
            -1.2,
            1.7,
            4.3
        ],
        l0: [
            2.0,
            1.1,
            0.5
        ],
        l1: [
            3.2,
            1.2,
            0.5
        ],
        fov: 52
    },
    5: {
        p0: [
            0.2,
            1.45,
            3.6
        ],
        p1: [
            0.7,
            1.45,
            3.3
        ],
        l0: [
            3.0,
            1.35,
            0.5
        ],
        l1: [
            3.2,
            1.4,
            0.5
        ],
        fov: 40
    },
    6: {
        p0: [
            3.4,
            1.5,
            2.7
        ],
        p1: [
            3.3,
            1.5,
            2.35
        ],
        l0: [
            3.2,
            1.5,
            0.5
        ],
        l1: [
            3.2,
            1.5,
            0.5
        ],
        fov: 30
    },
    7: {
        p0: [
            6.5,
            1.7,
            4.4
        ],
        p1: [
            8.5,
            1.75,
            4.2
        ],
        l0: [
            12.5,
            1.3,
            -2.5
        ],
        l1: [
            12.8,
            1.3,
            -2.5
        ],
        fov: 50
    },
    8: {
        p0: [
            16.4,
            1.5,
            2.4
        ],
        p1: [
            15.6,
            1.5,
            2.0
        ],
        l0: [
            13.2,
            1.2,
            -1.4
        ],
        l1: [
            13.2,
            1.25,
            -1.4
        ],
        fov: 50
    },
    9: {
        p0: [
            SLAB[0] + 0.5,
            1.7,
            SLAB[2] + 3.4
        ],
        p1: [
            SLAB[0] + 0.2,
            1.7,
            SLAB[2] + 2.6
        ],
        l0: [
            SLAB[0],
            1.75,
            SLAB[2]
        ],
        l1: [
            SLAB[0],
            1.8,
            SLAB[2]
        ],
        fov: 44
    },
    10: {
        p0: [
            SLAB[0] + 1.2,
            2.0,
            SLAB[2] + 4.0
        ],
        p1: [
            SLAB[0] - 0.4,
            2.1,
            SLAB[2] + 3.2
        ],
        l0: [
            SLAB[0],
            2.0,
            SLAB[2]
        ],
        l1: [
            SLAB[0],
            2.1,
            SLAB[2]
        ],
        fov: 44
    },
    11: {
        p0: [
            -4.5,
            2.2,
            0.2
        ],
        p1: [
            -3.2,
            2.3,
            0.5
        ],
        l0: [
            3.0,
            1.7,
            9.0
        ],
        l1: [
            4.0,
            1.7,
            9.0
        ],
        fov: 62
    },
    12: {
        p0: [
            -0.6,
            1.6,
            0.8
        ],
        p1: [
            0.1,
            1.7,
            0.9
        ],
        l0: [
            SIREN[0],
            1.9,
            SIREN[2]
        ],
        l1: [
            SIREN[0] + 0.1,
            1.9,
            SIREN[2]
        ],
        fov: 40
    },
    13: {
        p0: [
            4.4,
            0.95,
            3.3
        ],
        p1: [
            4.0,
            1.0,
            3.6
        ],
        l0: [
            L[0],
            L[1],
            L[2]
        ],
        l1: [
            L[0],
            L[1],
            L[2]
        ],
        fov: 36
    },
    14: {
        p0: [
            -10,
            5.5,
            8
        ],
        p1: [
            -4,
            5.2,
            10
        ],
        l0: [
            18,
            2.0,
            12
        ],
        l1: [
            22,
            2.0,
            12
        ],
        fov: 62
    },
    15: {
        p0: [
            0,
            1.7,
            1.6
        ],
        p1: [
            0.8,
            1.6,
            1.9
        ],
        l0: [
            30,
            4.5,
            6
        ],
        l1: [
            30,
            4.8,
            6
        ],
        fov: 48
    },
    16: {
        p0: [
            5.8,
            2.4,
            4.4
        ],
        p1: [
            4.6,
            2.0,
            3.9
        ],
        l0: [
            L[0] + 0.2,
            1.7,
            L[2]
        ],
        l1: [
            L[0],
            1.5,
            L[2]
        ],
        fov: 36
    },
    17: {
        p0: [
            5.2,
            1.7,
            1.6
        ],
        p1: [
            4.6,
            1.6,
            2.0
        ],
        l0: [
            L[0],
            L[1] + 0.2,
            L[2]
        ],
        l1: [
            L[0],
            L[1] + 0.2,
            L[2]
        ],
        fov: 38
    },
    18: {
        p0: [
            16.6,
            1.6,
            2.8
        ],
        p1: [
            15.6,
            1.7,
            2.4
        ],
        l0: [
            14.0,
            1.6,
            -1.6
        ],
        l1: [
            14.0,
            1.6,
            -1.6
        ],
        fov: 56
    },
    19: {
        p0: [
            15.6,
            1.7,
            2.4
        ],
        p1: [
            22.0,
            3.6,
            6.5
        ],
        l0: [
            13.2,
            1.5,
            -1.4
        ],
        l1: [
            13.2,
            1.5,
            -1.4
        ],
        fov: 56,
        fov1: 60,
        roll: 0,
        roll1: 0.07
    }
};
const KICKS = [
    [
        1410,
        0.012
    ],
    [
        1634,
        0.016
    ]
];
export const camAt = (id, f)=>{
    const s = SHOTS[id - 1], c = CAMS[id];
    const k = runKeys([
        {
            f: s.a,
            s: move({
                from: c.p0,
                to: c.p1,
                look: c.l0,
                look1: c.l1,
                f0: s.a,
                f1: s.b,
                fov: c.fov,
                fov1: c.fov1,
                roll: c.roll,
                roll1: c.roll1,
                ease: "smooth"
            })
        }
    ], f);
    return withKicks(k, f, KICKS);
};
export const MODES = [
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 151,
        b: 237,
        from: [
            BITE[0],
            BITE[1] + 0.05,
            BITE[2]
        ],
        dir: [
            0.3,
            1,
            0.4
        ],
        color: "#c6f2a6",
        count: 60,
        spread: 0.3,
        sink: false
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 748,
        b: 838,
        from: [
            SLAB[0] + 0.1,
            SLAB[1] + 0.3,
            SLAB[2] + 0.4
        ],
        dir: [
            0.1,
            1,
            1.2
        ],
        color: "#b9f08e",
        count: 90,
        spread: 0.5,
        sink: false
    },
    {
        mode: "TIMELAPSE",
        a: 1024,
        b: 1056,
        world: {
            sun: {
                az0: 20,
                az1: 90,
                elMax: 42,
                elMin: 26
            }
        }
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 1056,
        b: 1146,
        path: [
            [
                2,
                2.6,
                3
            ],
            [
                20,
                3.4,
                6
            ],
            [
                45,
                4.2,
                10
            ],
            [
                75,
                5.2,
                14
            ]
        ],
        lines: 10,
        color: "#c6f2a6"
    }
];
