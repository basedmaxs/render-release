import { runKeys, move, dolly, pushK, insert, reaction, low, establish, payoff, withKicks } from "./camera.js";
import { groundY, TREE, BARE, YARD, SLAB, WELL1 } from "./geo.js";
export const FPS = 30;
export const TOTAL = 1506;
export const FLASH_AT = 100000;
const W = [
    0,
    0,
    0
];
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 62,
        light: "day",
        sun: [
            22,
            46
        ],
        who: W
    },
    {
        id: 2,
        a: 62,
        b: 153,
        light: "day",
        sun: [
            18,
            50
        ],
        who: W
    },
    {
        id: 3,
        a: 153,
        b: 218,
        light: "day",
        sun: [
            38,
            44
        ],
        who: W,
        dof: 2.5
    },
    {
        id: 4,
        a: 218,
        b: 286,
        light: "day",
        sun: [
            30,
            42
        ],
        who: W,
        dof: 3.5
    },
    {
        id: 5,
        a: 286,
        b: 352,
        light: "day",
        sun: [
            40,
            48
        ],
        who: W,
        dof: 2.5
    },
    {
        id: 6,
        a: 352,
        b: 440,
        light: "night",
        sun: [
            35,
            30
        ],
        who: W,
        dof: 3
    },
    {
        id: 7,
        a: 440,
        b: 506,
        light: "day",
        sun: [
            10,
            46
        ],
        who: W,
        dof: 2.5
    },
    {
        id: 8,
        a: 506,
        b: 580,
        light: "day",
        sun: [
            14,
            46
        ],
        who: W,
        dof: 3
    },
    {
        id: 9,
        a: 580,
        b: 648,
        light: "day",
        sun: [
            25,
            48
        ],
        who: W,
        dof: 3.5
    },
    {
        id: 10,
        a: 648,
        b: 690,
        light: "day",
        sun: [
            10,
            52
        ],
        who: W,
        dof: 3
    },
    {
        id: 11,
        a: 690,
        b: 728,
        light: "day",
        sun: [
            25,
            56
        ],
        who: W
    },
    {
        id: 12,
        a: 728,
        b: 828,
        light: "day",
        sun: [
            50,
            64
        ],
        who: W,
        dof: 2.5
    },
    {
        id: 13,
        a: 828,
        b: 940,
        light: "day",
        sun: [
            10,
            52
        ],
        who: W
    },
    {
        id: 14,
        a: 940,
        b: 1068,
        light: "day",
        sun: [
            12,
            52
        ],
        who: W
    },
    {
        id: 15,
        a: 1068,
        b: 1130,
        light: "day",
        sun: [
            55,
            44
        ],
        who: W,
        dof: 3
    },
    {
        id: 16,
        a: 1130,
        b: 1250,
        light: "day",
        sun: [
            30,
            50
        ],
        who: W,
        dof: 2.5
    },
    {
        id: 17,
        a: 1250,
        b: 1318,
        light: "golden",
        sun: [
            -30,
            12
        ],
        who: W,
        dof: 3.5
    },
    {
        id: 18,
        a: 1318,
        b: 1400,
        light: "golden",
        sun: [
            -18,
            12
        ],
        who: W,
        dof: 3.5
    },
    {
        id: 19,
        a: 1400,
        b: 1506,
        light: "golden",
        sun: [
            -22,
            14
        ],
        who: W
    }
];
export const XFADE = {
    6: 8,
    11: 8,
    12: 8,
    13: 8,
    15: 8,
    16: 8,
    17: 8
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
export const glide = (u)=>{
    const x = clamp01(u);
    return x * x * x * (x * (6 * x - 15) + 10);
};
export const PHYS = [];
const Y = groundY(0, 0);
const YD = groundY(YARD.x, YARD.z), YB = groundY(BARE.x, BARE.z), YV = groundY(WELL1.x, WELL1.z), YS = groundY(SLAB.x, SLAB.z);
const D8 = [
    1.4,
    Y + 1.4,
    -6.0
];
const BUCKET = [
    -2.4,
    Y + 3.4,
    -6.3
];
const sc = (()=>{
    const hh = 1.75, fr = 0.09, fov = 50, az = 20 * Math.PI / 180, D = hh / (2 * fr * Math.tan(fov * Math.PI / 360)), base = [
        -3.0,
        Y,
        -6.8
    ];
    return {
        pos: [
            base[0] + Math.sin(az) * D,
            base[1] + 0.6,
            base[2] + Math.cos(az) * D
        ],
        look: [
            base[0],
            base[1] + 22 * 0.2,
            base[2]
        ],
        fov
    };
})();
const scaleShot = (f)=>dolly(sc.pos, sc.look, pushK(f, 94, 0.0018), {
        fov: sc.fov
    });
const landed = (c, f1, rate = 0.0015)=>(f)=>{
        const s = c(Math.min(f, f1));
        return f > f1 ? dolly(s.pos, s.look, pushK(f, f1, rate), {
            fov: s.fov,
            roll: s.roll
        }) : s;
    };
const mv = (o)=>landed(move(o), o.f1);
const KEYS = {
    1: [
        {
            f: 0,
            s: establish({
                subject: [
                    -2,
                    Y + 5,
                    -6
                ],
                az: 30,
                dist: 46,
                h: Y + 6,
                fov: 50,
                push: 0.004,
                f0: 0
            })
        }
    ],
    2: [
        {
            f: 62,
            s: move({
                from: [
                    -10,
                    Y + 1.2,
                    12
                ],
                to: [
                    -12,
                    Y + 9,
                    24
                ],
                look: [
                    0,
                    Y + 3,
                    -10
                ],
                look1: [
                    0,
                    Y + 15,
                    -10
                ],
                f0: 62,
                f1: 94,
                fov: 58,
                ease: "smooth"
            })
        },
        {
            f: 94,
            cut: true,
            s: scaleShot
        }
    ],
    3: [
        {
            f: 153,
            s: mv({
                from: [
                    1.2,
                    Y + 1.0,
                    -1.0
                ],
                to: [
                    0.6,
                    Y + 1.1,
                    -1.6
                ],
                look: [
                    -3.0,
                    Y + 2.0,
                    -5.3
                ],
                look1: [
                    -3.0,
                    Y + 2.0,
                    -5.3
                ],
                f0: 153,
                f1: 175,
                fov: 48
            })
        }
    ],
    4: [
        {
            f: 218,
            s: insert({
                object: BUCKET,
                az: 15,
                dist: 5,
                h: Y + 2.2,
                fov: 40,
                f0: 218
            })
        },
        {
            f: 232,
            cut: true,
            s: reaction({
                face: [
                    -3.0,
                    Y + 1.38,
                    -5.2
                ],
                az: 28,
                dist: 1.5,
                fov: 32,
                f0: 232,
                push: 0.003
            })
        }
    ],
    5: [
        {
            f: 286,
            s: mv({
                from: [
                    8.5,
                    Y + 1.3,
                    -0.6
                ],
                to: [
                    7.4,
                    Y + 1.3,
                    -1.4
                ],
                look: [
                    2.2,
                    Y + 1.2,
                    -6.2
                ],
                look1: [
                    2.0,
                    Y + 1.3,
                    -6.3
                ],
                f0: 286,
                f1: 308,
                fov: 44
            })
        }
    ],
    6: [
        {
            f: 352,
            s: mv({
                from: [
                    2.8,
                    Y + 0.9,
                    -0.8
                ],
                to: [
                    1.8,
                    Y + 1.2,
                    -2.2
                ],
                look: [
                    -2.0,
                    Y + 1.5,
                    -8.0
                ],
                look1: [
                    -2.2,
                    Y + 2.0,
                    -8.0
                ],
                f0: 352,
                f1: 395,
                fov: 56,
                roll: 0.03,
                roll1: -0.03
            })
        }
    ],
    7: [
        {
            f: 440,
            s: mv({
                from: [
                    39.5,
                    YD + 1.5,
                    1.8
                ],
                to: [
                    38.6,
                    YD + 1.5,
                    1.2
                ],
                look: [
                    YARD.x,
                    YD + 1.4,
                    YARD.z - 0.5
                ],
                look1: [
                    YARD.x,
                    YD + 1.4,
                    YARD.z - 0.5
                ],
                f0: 440,
                f1: 456,
                fov: 46
            })
        }
    ],
    8: [
        {
            f: 506,
            s: insert({
                object: [
                    YARD.x - 0.2,
                    YD + 1.05,
                    YARD.z - 2.1
                ],
                az: 15,
                dist: 2.6,
                h: YD + 2.6,
                fov: 38,
                f0: 506
            })
        },
        {
            f: 538,
            dur: 24,
            s: mv({
                from: [
                    39.5,
                    YD + 1.5,
                    1.8
                ],
                to: [
                    38.6,
                    YD + 1.5,
                    1.2
                ],
                look: [
                    YARD.x,
                    YD + 1.4,
                    YARD.z - 0.5
                ],
                look1: [
                    YARD.x,
                    YD + 1.4,
                    YARD.z - 0.5
                ],
                f0: 538,
                f1: 560,
                fov: 46
            })
        }
    ],
    9: [
        {
            f: 580,
            s: reaction({
                face: [
                    -1.8,
                    Y + 1.38,
                    -6.0
                ],
                az: 20,
                dist: 1.8,
                fov: 34,
                f0: 580,
                push: 0.002
            })
        }
    ],
    10: [
        {
            f: 648,
            s: establish({
                subject: [
                    -1.8,
                    Y + 1.7,
                    -8.0
                ],
                az: 12,
                dist: 8.5,
                h: Y + 1.3,
                fov: 50,
                push: 0.004,
                f0: 648
            })
        }
    ],
    11: [
        {
            f: 690,
            s: establish({
                subject: [
                    BARE.x,
                    YB + 3,
                    BARE.z
                ],
                az: 25,
                dist: 34,
                h: YB + 3,
                fov: 54,
                push: 0.003,
                f0: 690
            })
        }
    ],
    12: [
        {
            f: 728,
            s: mv({
                from: [
                    19,
                    Y + 8,
                    5
                ],
                to: [
                    18,
                    Y + 1.9,
                    3.5
                ],
                look: [
                    11,
                    Y + 2.2,
                    -4
                ],
                look1: [
                    11.5,
                    Y + 1.4,
                    -4.2
                ],
                f0: 728,
                f1: 750,
                fov: 52
            })
        }
    ],
    13: [
        {
            f: 828,
            s: mv({
                from: [
                    SLAB.x - 5.5,
                    YS + 4.2,
                    SLAB.z + 15.5
                ],
                to: [
                    SLAB.x - 3.5,
                    YS + 4.4,
                    SLAB.z + 13.5
                ],
                look: [
                    SLAB.x - 4.5,
                    YS + 4.0,
                    SLAB.z + 1.6
                ],
                look1: [
                    SLAB.x - 3.5,
                    YS + 4.2,
                    SLAB.z + 1.6
                ],
                f0: 828,
                f1: 876,
                fov: 46
            })
        }
    ],
    14: [
        {
            f: 940,
            s: mv({
                from: [
                    SLAB.x + 0.5,
                    YS + 3.2,
                    SLAB.z + 14
                ],
                to: [
                    SLAB.x + 6.8,
                    YS + 2.4,
                    SLAB.z + 12
                ],
                look: [
                    SLAB.x + 0.5,
                    YS + 3.0,
                    SLAB.z + 1.6
                ],
                look1: [
                    SLAB.x + 8.5,
                    YS + 1.8,
                    SLAB.z + 3.0
                ],
                f0: 940,
                f1: 998,
                fov: 46
            })
        }
    ],
    15: [
        {
            f: 1068,
            s: low({
                subject: [
                    -2.8,
                    Y + 3.5,
                    -6.2
                ],
                az: 50,
                dist: 7,
                h: Y + 0.4,
                fov: 54,
                push: 0.003,
                f0: 1068
            })
        }
    ],
    16: [
        {
            f: 1130,
            s: mv({
                from: [
                    84,
                    YV + 2.6,
                    44
                ],
                to: [
                    82.5,
                    YV + 2.4,
                    42
                ],
                look: [
                    WELL1.x,
                    YV + 1.2,
                    WELL1.z
                ],
                look1: [
                    WELL1.x - 0.4,
                    YV + 0.9,
                    WELL1.z
                ],
                f0: 1130,
                f1: 1160,
                fov: 48
            })
        }
    ],
    17: [
        {
            f: 1250,
            s: reaction({
                face: D8,
                az: 20,
                dist: 2.7,
                fov: 38,
                f0: 1250,
                push: 0.0025
            })
        }
    ],
    18: [
        {
            f: 1318,
            s: reaction({
                face: [
                    D8[0],
                    D8[1] + 0.1,
                    D8[2]
                ],
                az: 28,
                dist: 2.4,
                fov: 36,
                f0: 1318,
                push: 0.003
            })
        }
    ],
    19: [
        {
            f: 1400,
            s: payoff({
                subject: [
                    0,
                    Y + 8,
                    TREE.z + 1
                ],
                az: 25,
                dist: 28,
                h: Y + 3,
                f0: 1400,
                f1: 1506,
                pull: 1.5,
                roll: 0.07,
                fov: 58
            })
        }
    ]
};
const KICKS = {
    15: [
        [
            1100,
            0.8
        ]
    ]
};
export const camAt = (id, f)=>{
    const c = runKeys(KEYS[id], f);
    return KICKS[id] ? withKicks(c, f, KICKS[id]) : c;
};
export const MODES = [
    {
        mode: "SCALE",
        a: 96,
        b: 153,
        shot: 2,
        silhouettes: [
            {
                at: [
                    -3.0,
                    Y,
                    -6.8
                ],
                height: 1.75,
                color: "#262634"
            }
        ]
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 772,
        b: 828,
        shot: 12,
        from: [
            18,
            Y + 0.2,
            -2
        ],
        dir: [
            0,
            1,
            0
        ],
        count: 90,
        size: 0.9,
        speed: 0.55,
        spread: 4,
        color: "#fff4d6",
        opacity: 0.35
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 950,
        b: 1068,
        shot: 14,
        path: [
            [
                SLAB.x - 3.6,
                YS + 3.6,
                SLAB.z + 1.7
            ],
            [
                SLAB.x - 2.0,
                YS + 2.5,
                SLAB.z + 1.7
            ],
            [
                SLAB.x + 1.5,
                YS + 1.8,
                SLAB.z + 1.7
            ],
            [
                SLAB.x + 6,
                YS + 1.3,
                SLAB.z + 1.7
            ],
            [
                SLAB.x + 9.2,
                YS + 1.1,
                SLAB.z + 2.2
            ]
        ],
        width: 0.3,
        lines: 4,
        arc: 0.2,
        color: "#5ac8ff",
        opacity: 1
    },
    {
        mode: "TIMELAPSE",
        a: 1133,
        b: 1246,
        shot: 16,
        world: {
            sun: {
                az0: -55,
                az1: 70,
                elMax: 58,
                elMin: 22
            }
        }
    }
];
