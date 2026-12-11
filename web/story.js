
import { runKeys, withKicks, keepInside } from "./camera.js";
export const FPS = 30;
export const TOTAL = 1681;
export const FLASH_AT = 100000;
const NIGHT_SUN = [
    -22,
    38
], DAY_SUN = [
    38,
    26
], GOLD_SUN = [
    -35,
    9
];
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 81,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomA",
        who: [
            0,
            0,
            0
        ],
        wind: 1.4
    },
    {
        id: 2,
        a: 81,
        b: 187,
        light: "night",
        sun: NIGHT_SUN,
        place: "nightField",
        who: [
            0,
            0,
            0
        ],
        wind: 1.6
    },
    {
        id: 3,
        a: 187,
        b: 276,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomA",
        who: [
            0,
            0,
            0
        ],
        wind: 1.2
    },
    {
        id: 4,
        a: 276,
        b: 343,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomA",
        who: [
            0,
            0,
            0
        ],
        wind: 1.4
    },
    {
        id: 5,
        a: 343,
        b: 390,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomA",
        who: [
            0,
            0,
            0
        ],
        wind: 1.4
    },
    {
        id: 6,
        a: 390,
        b: 439,
        light: "night",
        sun: NIGHT_SUN,
        place: "riverNight",
        who: [
            0,
            0,
            0
        ],
        wind: 1.6
    },
    {
        id: 7,
        a: 439,
        b: 486,
        light: "day",
        sun: DAY_SUN,
        place: "porch",
        who: [
            0,
            0,
            0
        ],
        wind: 0.5
    },
    {
        id: 8,
        a: 486,
        b: 549,
        light: "day",
        sun: DAY_SUN,
        place: "dike",
        who: [
            0,
            0,
            0
        ],
        wind: 0.7
    },
    {
        id: 9,
        a: 549,
        b: 627,
        light: "day",
        sun: DAY_SUN,
        place: "dike",
        who: [
            0,
            0,
            0
        ],
        wind: 0.7
    },
    {
        id: 10,
        a: 627,
        b: 680,
        light: "day",
        sun: DAY_SUN,
        place: "tree",
        who: [
            0,
            0,
            0
        ],
        wind: 0.7
    },
    {
        id: 11,
        a: 680,
        b: 814,
        light: "day",
        sun: DAY_SUN,
        place: "tree",
        who: [
            0,
            0,
            0
        ],
        wind: 0.8
    },
    {
        id: 12,
        a: 814,
        b: 865,
        light: "day",
        sun: DAY_SUN,
        place: "treetop",
        who: [
            0,
            0,
            0
        ],
        wind: 0.8
    },
    {
        id: 13,
        a: 865,
        b: 946,
        light: "day",
        sun: DAY_SUN,
        place: "tree",
        who: [
            0,
            0,
            0
        ],
        wind: 0.7
    },
    {
        id: 14,
        a: 946,
        b: 1027,
        light: "day",
        sun: DAY_SUN,
        place: "tree",
        who: [
            0,
            0,
            0
        ],
        wind: 0.7
    },
    {
        id: 15,
        a: 1027,
        b: 1129,
        light: "day",
        sun: DAY_SUN,
        place: "treetop",
        who: [
            0,
            0,
            0
        ],
        wind: 1.5
    },
    {
        id: 16,
        a: 1129,
        b: 1199,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomB",
        who: [
            0,
            0,
            0
        ],
        wind: 1.3
    },
    {
        id: 17,
        a: 1199,
        b: 1320,
        light: "night",
        sun: NIGHT_SUN,
        place: "roomB",
        who: [
            0,
            0,
            0
        ],
        wind: 1.6
    },
    {
        id: 18,
        a: 1320,
        b: 1422,
        light: "day",
        sun: DAY_SUN,
        place: "yard",
        who: [
            0,
            0,
            0
        ],
        wind: 0.5
    },
    {
        id: 19,
        a: 1422,
        b: 1519,
        light: "golden",
        sun: GOLD_SUN,
        place: "treetop",
        who: [
            0,
            0,
            0
        ],
        wind: 3.0
    },
    {
        id: 20,
        a: 1519,
        b: TOTAL,
        light: "golden",
        sun: GOLD_SUN,
        place: "village",
        who: [
            0,
            0,
            0
        ],
        wind: 2.6
    }
];
export const XFADE = {
    2: 8,
    3: 6,
    7: 8,
    16: 8,
    18: 8,
    19: 6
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
export const TREE = [
    -9.3,
    0,
    -24.5
];
export const FLUTE_BASE_Y = 9.0, FLUTE_TOP_Y = 15.4;
export const FLUTE_SLITS = [
    11.2,
    14.4
];
export const ROOM_A = {
    x0: -14,
    x1: -8,
    z0: 2,
    z1: 7,
    floor: 0.55
};
export const ROOM_B = {
    x0: 19,
    x1: 25,
    z0: -8,
    z1: -3,
    floor: 0.55
};
const lerp3 = (a, b, u)=>[
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u
    ];
const keyOf = (a, w)=>{
    const f0 = a + w.t, creep = w.creep ?? 0.035;
    const end = w.to ?? lerp3(w.pos, w.look, creep);
    return {
        f: f0,
        dur: w.dur ?? 24,
        cut: w.cut,
        s: (f)=>{
            const u = clamp01((f - f0) / 100);
            return {
                pos: lerp3(w.pos, end, u),
                look: lerp3(w.look, w.look2 ?? w.look, u),
                fov: (w.fov ?? 50) + ((w.fov2 ?? w.fov ?? 50) - (w.fov ?? 50)) * u,
                roll: w.roll ?? 0
            };
        }
    };
};
const CAMS = {
    1: [
        {
            t: 0,
            pos: [
                -9.6,
                1.6,
                6.0
            ],
            look: [
                -12.9,
                1.35,
                3.8
            ],
            fov: 50,
            creep: 0.05
        }
    ],
    2: [
        {
            t: 0,
            pos: [
                -3.5,
                2.6,
                11
            ],
            look: [
                -9.3,
                8.5,
                -24
            ],
            fov: 64,
            to: [
                -1.0,
                3.0,
                10.5
            ]
        }
    ],
    3: [
        {
            t: 0,
            pos: [
                -9.3,
                1.25,
                6.4
            ],
            look: [
                -12.3,
                1.05,
                3.7
            ],
            fov: 48,
            creep: 0.06
        }
    ],
    4: [
        {
            t: 0,
            pos: [
                -8.5,
                2.15,
                6.8
            ],
            look: [
                -12.5,
                1.35,
                3.5
            ],
            fov: 58,
            creep: 0.05
        }
    ],
    5: [
        {
            t: 0,
            pos: [
                -10.6,
                1.7,
                5.7
            ],
            look: [
                -13.1,
                1.6,
                3.75
            ],
            fov: 32,
            creep: 0.06
        }
    ],
    6: [
        {
            t: 0,
            pos: [
                -1.2,
                1.5,
                -15.5
            ],
            look: [
                -5.6,
                1.7,
                -25.8
            ],
            fov: 46,
            to: [
                -2.4,
                1.5,
                -17.5
            ]
        }
    ],
    7: [
        {
            t: 0,
            pos: [
                -4.6,
                1.5,
                -1.6
            ],
            look: [
                -9.3,
                1.5,
                1.6
            ],
            fov: 52,
            creep: 0.04
        }
    ],
    8: [
        {
            t: 0,
            pos: [
                -5.6,
                1.15,
                -4.2
            ],
            look: [
                -9.3,
                1.25,
                -4.6
            ],
            fov: 52,
            to: [
                -5.6,
                1.15,
                -7.4
            ],
            look2: [
                -9.3,
                1.25,
                -7.8
            ]
        }
    ],
    9: [
        {
            t: 0,
            pos: [
                -9.1,
                1.6,
                -13.4
            ],
            look: [
                -9.3,
                2.8,
                -26
            ],
            fov: 54,
            to: [
                -9.1,
                1.7,
                -16.2
            ],
            look2: [
                -9.3,
                4.4,
                -26
            ]
        }
    ],
    10: [
        {
            t: 0,
            pos: [
                -6.4,
                1.45,
                -19.4
            ],
            look: [
                -9.7,
                1.5,
                -23.4
            ],
            fov: 48,
            creep: 0.05
        }
    ],
    11: [
        {
            t: 0,
            pos: [
                -12.2,
                1.1,
                -20.2
            ],
            look: [
                -9.4,
                2.4,
                -24.5
            ],
            fov: 58
        },
        {
            t: 18,
            dur: 62,
            pos: [
                -12.6,
                8.6,
                -19.2
            ],
            look: [
                -9.3,
                13.4,
                -24.5
            ],
            fov: 56,
            to: [
                -12.2,
                9.4,
                -19.4
            ]
        },
        {
            t: 86,
            dur: 36,
            pos: [
                -11.4,
                12.2,
                -20.4
            ],
            look: [
                -9.3,
                12.9,
                -24.5
            ],
            fov: 40
        }
    ],
    12: [
        {
            t: 0,
            pos: [
                -11.6,
                11.7,
                -21.4
            ],
            look: [
                -9.3,
                10.2,
                -24.2
            ],
            fov: 36,
            creep: 0.05
        }
    ],
    13: [
        {
            t: 0,
            pos: [
                -3.7,
                1.7,
                -17.2
            ],
            look: [
                -8.8,
                1.6,
                -23.2
            ],
            fov: 52,
            creep: 0.05
        }
    ],
    14: [
        {
            t: 0,
            pos: [
                -5.2,
                1.5,
                -20.6
            ],
            look: [
                -7.5,
                1.5,
                -23.4
            ],
            fov: 34,
            creep: 0.06
        }
    ],
    15: [
        {
            t: 0,
            pos: [
                -8.6,
                12.8,
                -17.2
            ],
            look: [
                -9.6,
                13.0,
                -24.5
            ],
            fov: 56,
            to: [
                -8.8,
                13.0,
                -18.4
            ]
        }
    ],
    16: [
        {
            t: 0,
            pos: [
                23.6,
                1.75,
                -7.0
            ],
            look: [
                20.6,
                1.5,
                -4.6
            ],
            fov: 50,
            creep: 0.05
        }
    ],
    17: [
        {
            t: 0,
            pos: [
                22.7,
                1.72,
                -4.7
            ],
            look: [
                21.0,
                1.6,
                -4.2
            ],
            fov: 38,
            look2: [
                -9.3,
                11.0,
                -24.5
            ],
            to: [
                22.9,
                1.72,
                -4.9
            ],
            dur: 24,
            creep: 0.05
        }
    ],
    18: [
        {
            t: 0,
            pos: [
                10.4,
                2.0,
                1.6
            ],
            look: [
                15.2,
                0.9,
                -4.0
            ],
            fov: 56,
            creep: 0.05
        }
    ],
    19: [
        {
            t: 0,
            pos: [
                -11.4,
                12.0,
                -21.0
            ],
            look: [
                -9.3,
                12.8,
                -24.5
            ],
            fov: 34,
            creep: 0.06
        }
    ],
    20: [
        {
            t: 0,
            pos: [
                0.9,
                2.0,
                16.4
            ],
            look: [
                3.6,
                2.0,
                9.0
            ],
            fov: 58,
            to: [
                1.6,
                2.6,
                16.0
            ]
        },
        {
            t: 70,
            dur: 80,
            pos: [
                -2.6,
                4.6,
                19.8
            ],
            look: [
                3.3,
                1.9,
                10.6
            ],
            fov: 58
        }
    ]
};
const BOX = {
    min: [
        -80,
        -1,
        -70
    ],
    max: [
        80,
        40,
        90
    ]
};
export const KICKS = [
    [
        1442,
        0.004
    ],
    [
        1478,
        0.005
    ],
    [
        1636,
        0.012
    ]
];
export const camAt = (id, f)=>{
    const s = SHOTS[id - 1], keys = CAMS[id].map((w)=>keyOf(s.a, w));
    return keepInside(withKicks(runKeys(keys, f), f, KICKS), BOX, `shot ${id}`);
};
export const MODES = [
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 84,
        b: 184,
        path: [
            [
                -9.3,
                13.2,
                -24.5
            ],
            [
                -9.6,
                10.5,
                -17
            ],
            [
                -10.0,
                7.5,
                -9
            ],
            [
                -10.4,
                4.5,
                -1
            ],
            [
                -10.6,
                3.0,
                4.5
            ]
        ],
        lines: 9,
        width: 0.55,
        speed: 1.0,
        color: "#dbe8ff",
        opacity: 2.2,
        spread: 0.5,
        arc: 0.6,
        seed: 2
    },
    {
        mode: "PERCEPTION_FX",
        kind: "panic",
        a: 392,
        b: 437,
        k0: 0.45,
        k1: 0.9
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 1030,
        b: 1126,
        path: [
            [
                -14.5,
                12.0,
                -23.4
            ],
            [
                -12.0,
                12.5,
                -24.0
            ],
            [
                -9.9,
                12.8,
                -24.5
            ]
        ],
        lines: 16,
        width: 0.3,
        speed: 1.2,
        color: "#ffffff",
        opacity: 2.8,
        spread: 0.45,
        arc: 0.35,
        seed: 4
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 1214,
        b: 1318,
        path: [
            [
                -9.3,
                13.0,
                -24.5
            ],
            [
                2.0,
                10.0,
                -19.0
            ],
            [
                11.0,
                6.0,
                -12.0
            ],
            [
                18.2,
                2.3,
                -5.8
            ]
        ],
        lines: 8,
        width: 0.5,
        speed: 1.1,
        color: "#dbe8ff",
        opacity: 2.2,
        spread: 0.5,
        arc: 0.8,
        seed: 7
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: 1426,
        b: 1517,
        path: [
            [
                -16.5,
                13.4,
                -23.0
            ],
            [
                -12.0,
                13.2,
                -24.2
            ],
            [
                -9.9,
                13.3,
                -24.5
            ]
        ],
        lines: 12,
        width: 0.18,
        speed: 2.4,
        color: "#ffffff",
        opacity: 1,
        spread: 0.3,
        arc: 0.25,
        seed: 9
    }
];
