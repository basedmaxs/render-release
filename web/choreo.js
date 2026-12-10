import { actor, Track } from "./action.js";
import { HERO, POST1, BENCH_YARD, BENCH_VER, PLACARD } from "./layout.js";
const HOUSE = [
    0,
    3.0
], D = 0.8, K = 0.74;
const damar = (at, o = {})=>actor("damar", at, {
        scale: D,
        ...o
    });
const kakek = (at, o = {})=>actor("kakek", at, {
        scale: K,
        ...o
    });
export const SCENES = {
    s1: [
        damar([
            2.7,
            3.0
        ], {
            dir: [
                -0.6,
                -0.8
            ],
            expr: "smile"
        }).act("toFace", 24, {
            face: [
                1.4,
                1.3
            ],
            expr: "laugh",
            shape: "pulse",
            rate: 1.8
        }).walk([
            1.45,
            1.35
        ], {
            speed: 1.1,
            carry: "paper",
            expr: "grin"
        }).act("point", 30, {
            face: POST1,
            expr: "smile",
            shape: "jab",
            rate: 1.4
        })
    ],
    s2: [
        damar([
            1.1,
            1.3
        ], {
            face: POST1,
            expr: "smile"
        }).act("reach", 12, {
            item: "paper",
            face: POST1,
            expr: "smile",
            shape: "jab",
            rate: 2.0
        }).act("reach", 22, {
            item: "paper",
            face: "cam",
            expr: "smug",
            shape: "outback",
            rate: 1.2
        }).act("toFace", 18, {
            face: "cam",
            expr: "smug",
            shape: "pulse",
            rate: 1.2
        })
    ],
    s3: [
        damar([
            1.9,
            1.15
        ], {
            face: POST1,
            expr: "deadpan"
        }).act("point", 40, {
            face: POST1,
            expr: "squint",
            shape: "jab",
            rate: 1.5
        }).walk([
            1.55,
            0.7
        ], {
            speed: 0.9,
            expr: "deadpan"
        }).act("reach", 34, {
            face: POST1,
            expr: "smug",
            shape: "outback",
            rate: 1.3
        }).act("shrug", 43, {
            face: POST1,
            expr: "deadpan",
            shape: "pulse",
            rate: 1.4
        })
    ],
    s4: [
        damar([
            2.4,
            4.4
        ], {
            dir: [
                0.2,
                1
            ],
            expr: "smile"
        }).walk([
            2.7,
            5.8
        ], {
            speed: 1.3,
            carry: "paper",
            expr: "smile"
        }).act("handsUp", 17, {
            face: HOUSE,
            expr: "grin",
            shape: "pulse",
            rate: 2.6
        })
    ],
    s5: [
        damar([
            1.2,
            4.7
        ], {
            dir: [
                1,
                -0.3
            ],
            expr: "smug"
        }).walk([
            2.4,
            4.0
        ], {
            speed: 1.0,
            expr: "smug"
        }).act("point", 52, {
            face: HERO,
            expr: "smug",
            shape: "jab",
            rate: 1.5
        })
    ],
    s6: [
        damar([
            0.3,
            6.5
        ], {
            face: HOUSE,
            expr: "squint"
        }).act("point", 30, {
            face: HOUSE,
            expr: "squint",
            shape: "jab",
            rate: 1.6
        }).act("shrug", 26, {
            face: BENCH_YARD,
            expr: "deadpan",
            shape: "pulse",
            rate: 1.6
        }).act("handsUp", 36, {
            face: BENCH_YARD,
            expr: "squint",
            shape: "pulse",
            rate: 1.8
        }),
        kakek(BENCH_YARD, {
            seated: 0.45,
            face: [
                0.3,
                6.5
            ],
            expr: "smile_closed"
        }).act("toFace", 32, {
            item: "pipe",
            face: [
                0.3,
                6.5
            ],
            expr: "smile_closed",
            shape: "pulse",
            rate: 0.8
        }).act("shrug", 26, {
            face: [
                0.3,
                6.5
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.0
        }).act("toFace", 34, {
            item: "pipe",
            face: [
                0.3,
                6.5
            ],
            expr: "smile_closed",
            shape: "pulse",
            rate: 0.8
        })
    ],
    s7: [],
    s8: [],
    s9: [],
    s10: [],
    s11: [
        damar([
            3.5,
            3.5
        ], {
            face: HERO,
            expr: "deadpan"
        }).act("toFace", 40, {
            face: HERO,
            expr: "deadpan",
            shape: "pulse",
            rate: 0.9
        }).act("reach", 30, {
            face: HERO,
            expr: "shock",
            shape: "outback",
            rate: 1.1
        }).act("point", 27, {
            face: HERO,
            expr: "relief",
            shape: "jab",
            rate: 1.2
        })
    ],
    s12: [],
    s13: [],
    s14: [],
    s15: [
        damar([
            3.7,
            5.0
        ], {
            face: PLACARD,
            expr: "smile"
        }).act("reach", 30, {
            item: "paper",
            face: PLACARD,
            expr: "smile",
            shape: "outback",
            rate: 1.3
        }).act("point", 36, {
            face: PLACARD,
            expr: "grin",
            shape: "jab",
            rate: 1.4
        }).act("toFace", 34, {
            face: PLACARD,
            expr: "smug_grin",
            shape: "pulse",
            rate: 1.0
        })
    ],
    s16: [
        kakek(BENCH_VER, {
            seated: 0.45,
            face: [
                0.4,
                5.7
            ],
            expr: "smile_closed"
        }).act("shrug", 135, {
            face: [
                0.4,
                5.7
            ],
            expr: "smile_closed",
            shape: "pulse",
            rate: 1.0,
            lo: 0,
            hi: 0.3
        }),
        damar([
            0.3,
            5.7
        ], {
            seated: 0.45,
            face: BENCH_VER,
            expr: "smile"
        }).act("toFace", 60, {
            face: BENCH_VER,
            expr: "smile",
            shape: "pulse",
            rate: 0.8
        }).act("reach", 40, {
            item: "paper",
            face: BENCH_VER,
            expr: "smile_closed",
            shape: "outback",
            rate: 0.9
        }).act("toFace", 35, {
            face: BENCH_VER,
            expr: "smile",
            shape: "pulse",
            rate: 0.8
        })
    ]
};
export const sceneOfShot = (s)=>`s${s.id}`;
export const ROLES = [
    "damar",
    "kakek"
];
export const ELEV = {
    16: {
        kakek: 2.22,
        damar: 0.72
    }
};
