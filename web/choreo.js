import { actor, Track } from "./action.js";
import { SAUNG, FLOOR_Y } from "./story.js";
const CORN = [
    3.2,
    6.0
], KAKEK_AT = [
    SAUNG[0] - 0.4,
    SAUNG[1] + 1.75
];
const D = (x, z)=>actor("dimas", [
        x,
        z
    ], {
        scale: 0.85,
        expr: "smile"
    });
const K = (face = [
    11,
    0.6
])=>actor("kakek", KAKEK_AT, {
        seated: FLOOR_Y,
        scale: 0.8,
        face,
        expr: "smile"
    });
const NONE = [];
export const SCENES = {
    "1": [
        D(-7.0, 0.5).walk([
            -4.6,
            0.5
        ], {
            carry: "bag",
            speed: 1.15,
            expr: "smile"
        })
    ],
    "2": NONE,
    "3": NONE,
    "4": [
        D(1.5, 0.5).walk([
            3.2,
            0.5
        ], {
            carry: "bag",
            speed: 1.15,
            expr: "grin"
        }).act("handsUp", 30, {
            face: CORN,
            expr: "smile_closed",
            shape: "pulse",
            rate: 1.3
        }).act("reach", 24, {
            face: CORN,
            expr: "smile_closed",
            shape: "jab",
            rate: 1.6
        })
    ],
    "5": [
        D(3.2, 0.5).act("reach", 26, {
            face: CORN,
            expr: "grin",
            shape: "jab",
            rate: 1.8,
            talk: true
        }).act("handsUp", 26, {
            face: CORN,
            expr: "grin",
            shape: "pulse",
            rate: 1.6,
            talk: true
        })
    ],
    "6": [
        D(3.2, 0.5).act("reach", 56, {
            item: "bag",
            face: "cam",
            expr: "smile_closed",
            shape: "pulse",
            rate: 1.5
        })
    ],
    "7": [
        D(9.6, 0.6).walk([
            12.6,
            -0.9
        ], {
            carry: "bag",
            speed: 1.15,
            expr: "smile"
        }),
        K().act("shrug", 87, {
            face: [
                12.6,
                -0.9
            ],
            expr: "laugh",
            shape: "pulse",
            rate: 1.6,
            talk: true
        })
    ],
    "8": [
        D(12.6, -0.9).act("handsUp", 40, {
            face: KAKEK_AT,
            expr: "shock",
            rate: 2.2
        }).act("shrug", 92, {
            face: KAKEK_AT,
            expr: "nervous",
            shape: "pulse",
            rate: 1.2
        }),
        K().act("point", 70, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "jab",
            rate: 1.2,
            talk: true
        }).act("shrug", 62, {
            face: [
                12.6,
                -0.9
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.0,
            talk: true
        })
    ],
    "9": NONE,
    "10": NONE,
    "11": NONE,
    "12": NONE,
    "13": NONE,
    "14": NONE,
    "15": NONE,
    "16": NONE,
    "17": NONE,
    "18": [
        D(12.6, -0.9).act("reach", 50, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "jab",
            rate: 1.2
        }).act("handsUp", 51, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.2
        }),
        K().act("shrug", 101, {
            face: [
                12.6,
                -0.9
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.0
        })
    ],
    "19": [
        D(12.6, -0.9).act("reach", 50, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "jab",
            rate: 1.2
        }).act("handsUp", 50, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.2
        }).act("shrug", 52, {
            face: [
                10,
                6.5
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.2
        }),
        K().act("shrug", 76, {
            face: [
                12.6,
                -0.9
            ],
            expr: "laugh",
            shape: "pulse",
            rate: 1.2
        }).act("handsUp", 76, {
            face: [
                12.6,
                -0.9
            ],
            expr: "smile",
            shape: "pulse",
            rate: 0.8
        })
    ]
};
export const sceneOfShot = (s)=>String(s.id);
export const ROLES = [
    "dimas",
    "kakek"
];
