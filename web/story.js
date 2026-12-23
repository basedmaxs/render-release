
import { runKeys } from "./camera.js";
import { landKeys, rackFocus } from "./landhold.js";
import { say, describe } from "./narrator.js";
import { xfadeOf, layersFrom } from "./transitions.js";
import { X } from "./plan.js";
export const FPS = 30;
export const TOTAL = 3114;
export const FLASH_AT = 100000;
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 301,
        light: "day",
        sun: [
            48,
            38
        ],
        scene: "rongsokan",
        place: "rongsokan"
    },
    {
        id: 2,
        a: 301,
        b: 560,
        light: "day",
        sun: [
            48,
            38
        ],
        scene: "halaman",
        place: "halaman",
        via: {
            kind: "dissolve",
            frames: 6
        }
    },
    {
        id: 3,
        a: 560,
        b: 755,
        light: "day",
        sun: [
            48,
            38
        ],
        scene: "rumput",
        place: "rumput",
        via: {
            kind: "dissolve",
            frames: 8
        }
    },
    {
        id: 4,
        a: 755,
        b: 1020,
        light: "golden",
        sun: [
            48,
            38
        ],
        scene: "teras",
        place: "teras",
        via: {
            kind: "follow"
        }
    },
    {
        id: 5,
        a: 1020,
        b: 1312,
        light: "indoor",
        sun: [
            48,
            38
        ],
        scene: "bengkel",
        place: "bengkel",
        via: {
            kind: "dissolve",
            frames: 6
        }
    },
    {
        id: 6,
        a: 1312,
        b: 1590,
        light: "golden",
        sun: [
            48,
            38
        ],
        scene: "lapangan",
        place: "lapangan",
        via: {
            kind: "dissolve",
            frames: 8
        }
    },
    {
        id: 7,
        a: 1590,
        b: 1872,
        light: "indoor",
        sun: [
            48,
            38
        ],
        scene: "dapur",
        place: "dapur",
        via: {
            kind: "follow"
        }
    },
    {
        id: 8,
        a: 1872,
        b: 2212,
        light: "day",
        sun: [
            48,
            38
        ],
        scene: "jalan",
        place: "jalan",
        via: {
            kind: "dissolve",
            frames: 6
        }
    },
    {
        id: 9,
        a: 2212,
        b: 2396,
        light: "golden",
        sun: [
            48,
            38
        ],
        scene: "pesta",
        place: "pesta",
        via: {
            kind: "dissolve",
            frames: 8
        }
    },
    {
        id: 10,
        a: 2396,
        b: 2977,
        light: "night",
        sun: [
            48,
            38
        ],
        scene: "malam",
        place: "malam",
        via: {
            kind: "follow"
        }
    },
    {
        id: 11,
        a: 2977,
        b: 3114,
        light: "indoor",
        sun: [
            48,
            38
        ],
        scene: "gudang",
        place: "gudang",
        via: {
            kind: "dissolve",
            frames: 6
        }
    }
];
export const XFADE = xfadeOf(SHOTS);
export const shotAt = (f)=>SHOTS.find((s)=>f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = layersFrom(SHOTS, XFADE);
export const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const BEATS = [
    [
        1,
        "ESTABLISH",
        0,
        [
            0.1,
            0.95,
            0
        ],
        12,
        5.6,
        1.7,
        "a man, a steel drum, a scrap yard"
    ],
    [
        1,
        "POINT",
        92,
        [
            0,
            0.55,
            0
        ],
        -22,
        4.6,
        1.5,
        "the drum is closed: the steak bounces off"
    ],
    [
        1,
        "FOLLOW",
        217,
        [
            0,
            0.6,
            0
        ],
        28,
        3.6,
        2.2,
        "the cut runs along the drum"
    ],
    [
        1,
        "POINT",
        275,
        [
            0,
            0.7,
            0
        ],
        0,
        3.9,
        1.9,
        "there is the lid"
    ],
    [
        2,
        "FOLLOW",
        306,
        [
            0.1,
            0.8,
            0
        ],
        20,
        4.8,
        1.6,
        "holding the lid, then it falls on the grass"
    ],
    [
        2,
        "POINT",
        475,
        [
            0,
            0.5,
            -0.45
        ],
        152,
        2.6,
        1.5,
        "two folding plates at the back"
    ],
    [
        2,
        "POINT",
        525,
        [
            0,
            0.55,
            -0.4
        ],
        135,
        3.4,
        1.7,
        "the hinges"
    ],
    [
        3,
        "FOLLOW",
        566,
        [
            0,
            0.45,
            0
        ],
        -15,
        4.3,
        1.5,
        "hot coals set the lawn alight"
    ],
    [
        3,
        "POINT",
        676,
        [
            0,
            0.55,
            0
        ],
        25,
        4.6,
        1.2,
        "four steel pipes under the drum"
    ],
    [
        3,
        "POINT",
        735,
        [
            0,
            0.6,
            0
        ],
        0,
        5.0,
        1.3,
        "the legs"
    ],
    [
        4,
        "FOLLOW",
        875,
        [
            0.1,
            1.15,
            0
        ],
        -20,
        4.0,
        1.6,
        "the metal glows and burns the fingers"
    ],
    [
        4,
        "POINT",
        913,
        [
            0,
            1.3,
            0.4
        ],
        18,
        2.3,
        1.5,
        "a piece of wood that stays cool"
    ],
    [
        4,
        "POINT",
        985,
        [
            0,
            1.15,
            0.2
        ],
        0,
        3.4,
        1.6,
        "the handle"
    ],
    [
        5,
        "FOLLOW",
        1031,
        [
            0,
            1.05,
            0
        ],
        20,
        3.6,
        2.1,
        "the coals choke in their ash"
    ],
    [
        5,
        "FOLLOW",
        1118,
        [
            0,
            0.7,
            0
        ],
        -26,
        3.5,
        0.95,
        "grate, holes and a can underneath"
    ],
    [
        5,
        "POINT",
        1271,
        [
            0,
            0.55,
            0
        ],
        0,
        3.0,
        0.85,
        "the ash catcher"
    ],
    [
        6,
        "FOLLOW",
        1389,
        [
            0,
            1.15,
            0
        ],
        -18,
        4.4,
        1.7,
        "lid shut and the fire dies"
    ],
    [
        6,
        "POINT",
        1444,
        [
            0.62,
            1.05,
            0
        ],
        72,
        2.6,
        1.35,
        "holes with turning discs below and above"
    ],
    [
        6,
        "POINT",
        1572,
        [
            0.1,
            1.2,
            0
        ],
        38,
        3.8,
        1.7,
        "the vents"
    ],
    [
        7,
        "FOLLOW",
        1700,
        [
            0,
            1.0,
            0
        ],
        8,
        3.0,
        2.4,
        "steak on bare coals turns black"
    ],
    [
        7,
        "POINT",
        1772,
        [
            0,
            1.0,
            0
        ],
        -20,
        2.9,
        2.3,
        "brackets and steel rods"
    ],
    [
        7,
        "POINT",
        1855,
        [
            0,
            1.0,
            0
        ],
        0,
        3.4,
        2.2,
        "the cooking grate"
    ],
    [
        8,
        "FOLLOW",
        1987,
        [
            0.2,
            1.0,
            0
        ],
        8,
        6.6,
        1.8,
        "so heavy it needs three friends"
    ],
    [
        8,
        "POINT",
        2105,
        [
            0.45,
            0.45,
            0.2
        ],
        34,
        3.6,
        1.15,
        "an axle and a pair of wheels"
    ],
    [
        8,
        "POINT",
        2183,
        [
            0.2,
            0.7,
            0
        ],
        20,
        4.6,
        1.4,
        "the wheels"
    ],
    [
        9,
        "FOLLOW",
        2230,
        [
            0.1,
            1.15,
            0.1
        ],
        -18,
        4.4,
        1.7,
        "one hand for meat, one for the plate"
    ],
    [
        9,
        "POINT",
        2326,
        [
            0,
            0.95,
            0.55
        ],
        24,
        3.0,
        1.8,
        "planks in front"
    ],
    [
        9,
        "POINT",
        2380,
        [
            0,
            1.0,
            0.3
        ],
        0,
        4.0,
        1.8,
        "the shelf"
    ],
    [
        10,
        "FOLLOW",
        2405,
        [
            0.1,
            1.15,
            0
        ],
        -14,
        4.6,
        1.7,
        "lid shut, you see nothing"
    ],
    [
        10,
        "COMPARE",
        2552,
        [
            0.1,
            1.15,
            0
        ],
        16,
        4.2,
        1.6,
        "too dry or still raw"
    ],
    [
        10,
        "POINT",
        2641,
        [
            0.05,
            1.4,
            0.35
        ],
        6,
        2.4,
        1.6,
        "drill the lid, fit a gauge"
    ],
    [
        10,
        "EXPLAIN",
        2728,
        [
            5.02,
            1.3,
            0
        ],
        26,
        3.9,
        1.6,
        "heat turns the coil, the coil turns the needle"
    ],
    [
        10,
        "FOLLOW",
        2830,
        [
            0.5,
            0.95,
            0
        ],
        62,
        2.6,
        1.3,
        "too hot: close the bottom vent"
    ],
    [
        10,
        "FOLLOW",
        2895,
        [
            0.5,
            0.95,
            0
        ],
        58,
        2.5,
        1.3,
        "too cold: open it"
    ],
    [
        10,
        "POINT",
        2939,
        [
            0.05,
            1.35,
            0.3
        ],
        -8,
        3.0,
        1.6,
        "the thermometer"
    ],
    [
        11,
        "PAYOFF",
        3092,
        [
            0,
            0.95,
            0
        ],
        0,
        6.2,
        1.7,
        "never a galvanised or a chemical drum"
    ]
];
const nb = {};
for (const [shot, job, word, t, az, dist, h, why] of BEATS){
    const wide = dist >= 3.4 && shot !== 11, x = X(shot - 1), look = [
        x + t[0] - (wide ? 0.22 : 0),
        t[1],
        t[2]
    ], r = az * Math.PI / 180, land = shot === 11 ? SHOTS[10].a : Math.max(SHOTS[shot - 1].a, word - 10);
    const s = (f)=>{
        const k = Math.max(0, f - land), d = (wide ? Math.max(5, dist * 1.14) : dist * 1.14) * (1 - Math.min(0.09, k * 0.00055)), a = r + Math.min(0.16, k * 0.0009);
        return {
            pos: [
                look[0] + Math.sin(a) * d,
                h,
                look[2] + Math.cos(a) * d
            ],
            look,
            fov: 40,
            roll: 0
        };
    };
    (nb[shot] ??= []).push(say(job, {
        word: shot === 11 ? SHOTS[10].a : word,
        why,
        subject: look,
        s,
        dur: 22,
        ...word === 2728 || word === 2830 ? {
            cut: true
        } : {}
    }));
}
export const NARRATION = SHOTS.flatMap((s)=>describe(s.id, nb[s.id], s.a));
const KEYS = Object.fromEntries(SHOTS.map((s)=>[
        s.id,
        landKeys(nb[s.id], s.a)
    ]));
const FOCUS = Object.fromEntries(SHOTS.map((s)=>[
        s.id,
        rackFocus(nb[s.id], s.a, KEYS[s.id])
    ]));
export const camAt = (id, f)=>{
    const c = runKeys(KEYS[id], f), fo = FOCUS[id](f);
    return fo ? {
        ...c,
        focus: fo
    } : c;
};
