const add = (a, b)=>[
        a[0] + b[0],
        a[1] + b[1],
        a[2] + b[2]
    ];
const sub = (a, b)=>[
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
const mul = (a, k)=>[
        a[0] * k,
        a[1] * k,
        a[2] * k
    ];
const dot = (a, b)=>a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a)=>Math.hypot(a[0], a[1], a[2]);
const unit = (a)=>mul(a, 1 / (len(a) || 1));
export const mix = (a, b, t)=>add(a, mul(sub(b, a), t));
export const BODY = {
    adult: {
        head: 115,
        torso: 208,
        hip: 339,
        upper: 105,
        fore: 105,
        thigh: 170,
        shin: 170,
        shoulder: 79,
        hipW: 42,
        width: 190
    },
    stout: {
        head: 115,
        torso: 216,
        hip: 324,
        upper: 105,
        fore: 105,
        thigh: 162,
        shin: 162,
        shoulder: 87,
        hipW: 46,
        width: 222
    },
    kid: {
        head: 110,
        torso: 152,
        hip: 233,
        upper: 83,
        fore: 83,
        thigh: 117,
        shin: 117,
        shoulder: 65,
        hipW: 32,
        width: 160
    }
};
const joint = (start, end, a, b, pole)=>{
    let d = sub(end, start);
    const dist = Math.min(len(d), (a + b) * 0.999);
    d = unit(d);
    const tip = add(start, mul(d, dist));
    const x = (a * a - b * b + dist * dist) / (2 * dist || 1);
    const h = Math.sqrt(Math.max(0, a * a - x * x));
    const side = unit(sub(pole, mul(d, dot(pole, d))));
    return [
        add(add(start, mul(d, x)), mul(side, h)),
        tip
    ];
};
export const handGoal = (size, s, name, sh, head, pelvis)=>{
    const B = BODY[size], A = B.upper + B.fore, R = B.head;
    const rel = (x, y, z = 0, pole = [
        s,
        -0.25,
        -0.5
    ])=>({
            at: add(sh, [
                s * x * A,
                y * A,
                z * A
            ]),
            pole
        });
    const near = (p, x, y, z, pole)=>({
            at: add(p, [
                s * x,
                y,
                z
            ]),
            pole
        });
    switch(name){
        case "point":
            return rel(0.96, 0.14, 0.18, [
                0,
                -1,
                -0.3
            ]);
        case "up":
            return rel(0.52, 0.84, 0.1, [
                s,
                -0.2,
                0
            ]);
        case "wave":
            return rel(0.82, 0.48, 0.15, [
                s,
                -1,
                0
            ]);
        case "hip":
            return near(pelvis, B.width * 0.46, B.torso * 0.22, 14, [
                s,
                0,
                -0.2
            ]);
        case "shrug":
            return rel(0.74, -0.18, 0.4, [
                s,
                -0.8,
                -0.3
            ]);
        case "cheek":
            return near(head, R * 0.42, -R * 0.82, R * 0.8, [
                s,
                -1,
                0.3
            ]);
        case "face":
            return near(head, R * 0.16, -R * 0.16, R * 1.06, [
                s,
                -1,
                0.2
            ]);
        case "present":
            return rel(0.82, -0.12, 0.42, [
                0,
                -1,
                -0.3
            ]);
        case "cover":
            return near(head, R * 0.92, -R * 0.42, R * 0.5, [
                s,
                -1,
                0
            ]);
        case "offer":
            return rel(0.02, -0.34, 0.86, [
                s,
                -0.6,
                -0.4
            ]);
        case "knee":
            return near(pelvis, B.hipW + 16, 14, B.thigh * 0.8, [
                s,
                0,
                -0.5
            ]);
        case "clap":
            return rel(-0.14, -0.16, 0.6, [
                s,
                -0.6,
                -0.2
            ]);
        case "explain":
            return rel(0.42, -0.34, 0.56, [
                s,
                -0.6,
                -0.5
            ]);
        case "low":
            return rel(0.10, -0.62, 0.66, [
                s,
                -0.5,
                -0.5
            ]);
        case "mid":
            return rel(0.14, -0.42, 0.78, [
                s,
                -0.5,
                -0.4
            ]);
        case "aimF":
            return rel(0.03, -0.06, 0.96, [
                s,
                -0.7,
                -0.15
            ]);
        case "aimB":
            return rel(0.13, -0.12, 0.56, [
                s,
                -0.8,
                -0.2
            ]);
        case "reachUp":
            return rel(0.20, 0.66, 0.50, [
                s,
                -0.4,
                -0.2
            ]);
        case "reachMid":
            return rel(0.20, 0.24, 0.60, [
                s,
                -0.6,
                -0.3
            ]);
        case "reachLow":
            return rel(0.20, -0.20, 0.60, [
                s,
                -0.7,
                -0.3
            ]);
        case "carry":
            return rel(0.02, -0.40, 0.92, [
                s,
                -0.8,
                -0.2
            ]);
        case "thrust":
            return rel(0.22, -0.12, 0.92, [
                s,
                -0.7,
                -0.1
            ]);
        case "windup":
            return rel(0.45, 0.50, -0.45, [
                s,
                0.2,
                -0.6
            ]);
        case "swing":
            return rel(0.12, 0.70, 0.10, [
                s,
                0.0,
                -0.8
            ]);
        default:
            return rel(0.14, -0.93, 0.06, [
                s,
                0,
                -0.6
            ]);
    }
};
export const solve = (act)=>{
    const B = BODY[act.size];
    const lean = act.lean ?? 0, tilt = act.tilt ?? 0;
    const walk = act.walking ? act.step ?? 0 : 0;
    const bob = act.walking ? Math.abs(Math.cos(walk)) * 9 : 0;
    const hipY = act.sit ? B.shin + 12 : B.hip - (act.crouch ?? 0) * 200 + bob;
    const pelvis = [
        0,
        hipY,
        0
    ];
    const up = unit([
        Math.sin(tilt),
        Math.cos(lean) * Math.cos(tilt),
        Math.sin(lean)
    ]);
    const chest = add(pelvis, mul(up, B.torso * 0.76));
    const neck = add(pelvis, mul(up, B.torso + (act.breathe ?? 0) * 3));
    const headDir = unit([
        up[0] + Math.sin(act.headZ ?? 0) * 0.6,
        up[1],
        up[2] + Math.sin(act.headX ?? 0) * 0.5
    ]);
    const head = add(neck, mul(headDir, B.head * 0.8));
    const side = (i)=>i ? 1 : -1;
    const shoulders = [
        0,
        1
    ].map((i)=>add(chest, [
            side(i) * B.shoulder,
            -side(i) * Math.sin(tilt) * B.shoulder,
            0
        ]));
    const arms = [
        0,
        1
    ].map((i)=>{
        const s = side(i), h = act.hands[i];
        const a = handGoal(act.size, s, h.from, shoulders[i], head, pelvis), b = handGoal(act.size, s, h.to, shoulders[i], head, pelvis);
        let goal = mix(a.at, b.at, h.t);
        if (act.walking && h.to === "hang") goal = add(goal, [
            0,
            Math.abs(Math.sin(walk)) * 16,
            Math.sin(walk) * -s * B.fore * 0.75
        ]);
        goal = add(goal, [
            0,
            (act.breathe ?? 0) * 3,
            0
        ]);
        if (act.handShift) goal = add(goal, act.handShift[i]);
        return joint(shoulders[i], goal, B.upper, B.fore, mix(a.pole, b.pole, h.t));
    });
    const hips = [
        0,
        1
    ].map((i)=>add(pelvis, [
            side(i) * B.hipW,
            0,
            0
        ]));
    const legs = [
        0,
        1
    ].map((i)=>{
        const s = side(i), ph = walk + (i ? Math.PI : 0);
        let foot = [
            s * (B.hipW + 8),
            0,
            0
        ];
        if (act.sit) foot = [
            s * (B.hipW + 16),
            0,
            B.thigh * 0.98
        ];
        else if (act.walking) foot = [
            s * B.hipW,
            Math.max(0, Math.cos(ph)) * B.shin * 0.34,
            Math.sin(ph) * B.thigh * 0.62
        ];
        if (act.footLift && !act.sit) foot = [
            foot[0],
            foot[1] + act.footLift[i],
            foot[2] + act.footLift[i] * 0.25
        ];
        return joint(hips[i], foot, B.thigh, B.shin, [
            s * 0.28,
            0,
            1
        ]);
    });
    return {
        pelvis,
        chest,
        neck,
        head,
        shoulders,
        elbows: [
            arms[0][0],
            arms[1][0]
        ],
        hands: [
            arms[0][1],
            arms[1][1]
        ],
        hips,
        knees: [
            legs[0][0],
            legs[1][0]
        ],
        feet: [
            legs[0][1],
            legs[1][1]
        ]
    };
};
export const view = (p, yaw)=>[
        p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw),
        p[1],
        -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)
    ];
