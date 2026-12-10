
import { runKeys, move } from "./camera.js";
export const FPS = 30;
export const MACRO = {
    x: 62,
    z: 3
};
export const TOTAL = 1528;
export const FLASH_AT = 100000;
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 48,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 2,
        a: 48,
        b: 120,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 3,
        a: 120,
        b: 231,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 4,
        a: 231,
        b: 327,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 5,
        a: 327,
        b: 368,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 6,
        a: 368,
        b: 492,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 7,
        a: 492,
        b: 592,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 8,
        a: 592,
        b: 678,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 9,
        a: 678,
        b: 783,
        light: "indoor",
        sun: [
            20,
            36
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 10,
        a: 783,
        b: 856,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 11,
        a: 856,
        b: 913,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 12,
        a: 913,
        b: 1017,
        light: "indoor",
        sun: [
            35,
            40
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 13,
        a: 1017,
        b: 1150,
        light: "indoor",
        sun: [
            35,
            40
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 14,
        a: 1150,
        b: 1210,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 15,
        a: 1210,
        b: 1338,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 16,
        a: 1338,
        b: 1374,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 17,
        a: 1374,
        b: 1431,
        light: "golden",
        sun: [
            25,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    },
    {
        id: 18,
        a: 1431,
        b: 1528,
        light: "golden",
        sun: [
            80,
            16
        ],
        who: [
            0,
            0,
            0
        ]
    }
];
export const XFADE = {
    10: 8,
    12: 8,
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
const MX = MACRO.x, MZ = MACRO.z;
const CAMS = {
    1: {
        p0: [
            5.6,
            1.5,
            4.9
        ],
        p1: [
            5.3,
            1.5,
            4.7
        ],
        l0: [
            3.0,
            1.1,
            3.2
        ],
        l1: [
            2.8,
            1.1,
            3.0
        ],
        fov: 56
    },
    2: {
        p0: [
            4.6,
            1.35,
            4.2
        ],
        p1: [
            3.9,
            1.3,
            3.6
        ],
        l0: [
            2.0,
            1.0,
            2.2
        ],
        l1: [
            1.7,
            0.9,
            1.9
        ],
        fov: 50
    },
    3: {
        p0: [
            3.6,
            1.25,
            3.9
        ],
        p1: [
            3.0,
            1.0,
            3.2
        ],
        l0: [
            1.1,
            0.45,
            1.6
        ],
        l1: [
            1.1,
            0.4,
            1.5
        ],
        fov: 42
    },
    4: {
        p0: [
            4.3,
            1.3,
            4.4
        ],
        p1: [
            4.0,
            1.3,
            4.1
        ],
        l0: [
            1.5,
            0.7,
            1.8
        ],
        l1: [
            1.6,
            0.8,
            2.0
        ],
        fov: 52
    },
    5: {
        p0: [
            4.6,
            1.4,
            4.4
        ],
        p1: [
            4.3,
            1.4,
            4.2
        ],
        l0: [
            1.9,
            1.1,
            2.6
        ],
        l1: [
            1.9,
            1.1,
            2.6
        ],
        fov: 40
    },
    6: {
        p0: [
            4.2,
            1.35,
            4.0
        ],
        p1: [
            3.9,
            1.35,
            3.8
        ],
        l0: [
            1.95,
            1.15,
            2.6
        ],
        l1: [
            2.05,
            1.15,
            2.6
        ],
        fov: 36
    },
    7: {
        p0: [
            3.0,
            1.4,
            4.6
        ],
        p1: [
            3.6,
            1.4,
            4.3
        ],
        l0: [
            4.4,
            1.1,
            2.5
        ],
        l1: [
            5.0,
            1.1,
            2.4
        ],
        fov: 52
    },
    8: {
        p0: [
            3.0,
            1.4,
            3.9
        ],
        p1: [
            3.2,
            1.4,
            3.7
        ],
        l0: [
            5.9,
            1.3,
            2.2
        ],
        l1: [
            5.9,
            1.3,
            2.2
        ],
        fov: 42
    },
    9: {
        p0: [
            4.6,
            1.3,
            3.9
        ],
        p1: [
            4.8,
            1.3,
            3.7
        ],
        l0: [
            5.95,
            1.2,
            2.2
        ],
        l1: [
            5.95,
            1.2,
            2.2
        ],
        fov: 42
    },
    10: {
        p0: [
            0.6,
            1.9,
            4.7
        ],
        p1: [
            0.4,
            2.0,
            4.8
        ],
        l0: [
            4.2,
            0.9,
            2.3
        ],
        l1: [
            4.6,
            1.0,
            2.3
        ],
        fov: 62
    },
    11: {
        p0: [
            3.0,
            1.35,
            4.4
        ],
        p1: [
            3.3,
            1.35,
            4.2
        ],
        l0: [
            5.4,
            1.1,
            2.4
        ],
        l1: [
            5.4,
            1.1,
            2.4
        ],
        fov: 48
    },
    12: {
        p0: [
            MX - 5.5,
            1.5,
            MZ + 7.5
        ],
        p1: [
            MX - 4.6,
            1.4,
            MZ + 7.0
        ],
        l0: [
            MX - 0.5,
            0.6,
            MZ - 1.0
        ],
        l1: [
            MX - 0.5,
            0.6,
            MZ - 1.0
        ],
        fov: 50
    },
    13: {
        p0: [
            MX - 3.0,
            0.8,
            MZ + 4.2
        ],
        p1: [
            MX - 2.2,
            0.6,
            MZ + 3.4
        ],
        l0: [
            MX - 1.6,
            0.2,
            MZ + 1.8
        ],
        l1: [
            MX - 0.5,
            0.15,
            MZ + 0.8
        ],
        fov: 36
    },
    14: {
        p0: [
            4.0,
            1.4,
            4.2
        ],
        p1: [
            3.8,
            1.4,
            4.0
        ],
        l0: [
            1.5,
            0.9,
            2.0
        ],
        l1: [
            1.5,
            0.9,
            2.0
        ],
        fov: 50
    },
    15: {
        p0: [
            5.2,
            1.4,
            3.9
        ],
        p1: [
            4.9,
            1.4,
            3.8
        ],
        l0: [
            3.3,
            1.2,
            2.0
        ],
        l1: [
            3.3,
            1.2,
            2.0
        ],
        fov: 44
    },
    16: {
        p0: [
            4.6,
            1.35,
            3.9
        ],
        p1: [
            4.4,
            1.35,
            3.7
        ],
        l0: [
            3.4,
            1.3,
            1.9
        ],
        l1: [
            3.4,
            1.3,
            1.9
        ],
        fov: 34
    },
    17: {
        p0: [
            4.8,
            1.5,
            4.2
        ],
        p1: [
            5.3,
            1.6,
            4.6
        ],
        l0: [
            3.0,
            1.1,
            2.0
        ],
        l1: [
            3.0,
            1.1,
            2.0
        ],
        fov: 52
    },
    18: {
        p0: [
            9.6,
            0.5,
            4.8
        ],
        p1: [
            10.0,
            0.7,
            4.4
        ],
        l0: [
            7.0,
            0.22,
            3.0
        ],
        l1: [
            6.9,
            0.22,
            3.0
        ],
        fov: 50
    }
};
export const camAt = (id, f)=>{
    const s = SHOTS[id - 1], c = CAMS[id];
    return runKeys([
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
                ease: "smooth"
            })
        }
    ], f);
};
