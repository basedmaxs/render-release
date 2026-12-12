export const STEP = 0.44;
export const RUN_STRIDE = 1.7;
export const DEFAULT = {
    point: [
        "jab",
        1.3,
        0.55,
        1
    ],
    reach: [
        "outback",
        0,
        0,
        1
    ],
    hold: [
        "static",
        0,
        1,
        1
    ],
    type: [
        "cycle",
        3,
        0,
        1
    ],
    cross: [
        "static",
        0,
        1,
        1
    ],
    handsUp: [
        "pulse",
        2.2,
        0.5,
        1
    ],
    shrug: [
        "pulse",
        1.1,
        0.1,
        1
    ],
    toFace: [
        "outback",
        0,
        0,
        1
    ],
    lean: [
        "static",
        0,
        1,
        1
    ],
    clap: [
        "ping",
        3.2,
        0,
        1
    ],
    carry: [
        "static",
        0,
        1,
        1
    ],
    swing: [
        "ping",
        1.3,
        0,
        1
    ]
};
const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const smooth = (x)=>{
    const t = clamp01(x);
    return t * t * (3 - 2 * t);
};
const hh = (i, s = 0)=>{
    const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return v - Math.floor(v);
};
const q = (v, n)=>Math.round(v * n) / n;
const dist = (a, b)=>Math.hypot(b[0] - a[0], b[1] - a[1]);
const TRAP = 0.14;
const trap = (u)=>{
    const x = clamp01(u), v = 1 / (1 - TRAP);
    if (x < TRAP) return v * x * x / (2 * TRAP);
    if (x > 1 - TRAP) {
        const y = 1 - x;
        return 1 - v * y * y / (2 * TRAP);
    }
    return v * TRAP / 2 + v * (x - TRAP);
};
export const animK = (shape, t, dur, rate, lo, hi)=>{
    const ph = t * rate, fr = ph - Math.floor(ph);
    switch(shape){
        case "static":
            return hi;
        case "pulse":
            return lo + (hi - lo) * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph));
        case "jab":
            return lo + (hi - lo) * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 0.6);
        case "outback":
            {
                const e = Math.min(0.3 * dur, 0.5), k = smooth(t / e) * smooth((dur - t) / e);
                return lo + (hi - lo) * k;
            }
        case "cycle":
            return fr;
        case "ping":
            return lo + (hi - lo) * smooth(1 - Math.abs(2 * fr - 1));
    }
};
export class Track {
    beats = [];
    span = null;
    pos;
    seated;
    seat;
    face;
    expr;
    cum = 0;
    dirV = [
        0,
        -1
    ];
    scale;
    name;
    dir0 = [
        0,
        -1
    ];
    constructor(name, start, o = {}){
        this.name = name;
        this.pos = start;
        this.seated = o.seated !== undefined;
        this.seat = o.seated ?? 0.45;
        this.scale = o.scale ?? 1;
        this.face = o.face;
        this.expr = o.expr;
        this.span = o.span ?? null;
        if (o.dir) {
            this.dirV = o.dir;
            this.dir0 = o.dir;
        }
        this.start = start;
    }
    start;
    get end() {
        return this.beats.length ? this.beats[this.beats.length - 1].b : this.span?.[0] ?? 0;
    }
    get where() {
        return this.pos;
    }
    offset = 0;
    shift(a) {
        const c = Object.create(this);
        c.offset = this.offset + a;
        return c;
    }
    p3(f, h = 1.0) {
        const p = this.at(f);
        return [
            p.x,
            p.y + h * this.scale,
            p.z
        ];
    }
    push(kind, a, b, to, path, run, speed, o, tag, seatedDuring, gesture, item) {
        if (a < this.end) console.warn(`action: "${this.name}" beat "${tag}" starts at ${a} before the previous one ends (${this.end})`);
        if (a > this.end && this.beats.length) this.filler(this.end, a);
        else if (a > this.end && !this.beats.length && a > (this.span?.[0] ?? 0)) this.filler(this.span?.[0] ?? 0, a);
        const from = this.pos, len = path.slice(1).reduce((s, p, i)=>s + dist(path[i], p), 0);
        if (o.face !== undefined) this.face = o.face;
        if (o.expr !== undefined) this.expr = o.expr;
        const moving = kind === "walk";
        if (moving) this.face = undefined;
        this.beats.push({
            a,
            b,
            kind,
            from,
            to,
            path,
            len,
            phase0: this.cum / (2 * STEP * (run ? RUN_STRIDE : 1)),
            run,
            speed,
            seated: seatedDuring,
            seat: this.seat,
            face: this.face,
            expr: this.expr,
            o,
            gesture,
            item,
            tag
        });
        if (moving) {
            this.cum += len;
            const d = [
                to[0] - path[path.length - 2][0],
                to[1] - path[path.length - 2][1]
            ];
            const l = Math.hypot(d[0], d[1]) || 1;
            this.dirV = [
                d[0] / l,
                d[1] / l
            ];
        }
        this.pos = to;
    }
    filler(a, b) {
        this.beats.push({
            a,
            b,
            kind: "act",
            from: this.pos,
            to: this.pos,
            path: [
                this.pos
            ],
            len: 0,
            phase0: 0,
            run: false,
            speed: 0,
            seated: this.seated,
            seat: this.seat,
            face: this.face,
            expr: this.expr,
            o: {
                idle: "wait"
            },
            tag: "idle (gap)",
            gesture: undefined
        });
    }
    act(gesture, dur, o = {}) {
        const a = o.at ?? this.end;
        this.push("act", a, a + Math.max(1, dur), this.pos, [
            this.pos
        ], false, 0, o, o.tag ?? gesture ?? "wait", this.seated, gesture ?? undefined, o.item);
        return this;
    }
    idle(dur, o = {}) {
        return this.act(null, dur, {
            idle: "listen",
            ...o
        });
    }
    walk(to, o = {}) {
        return this.go(to, false, o);
    }
    run(to, o = {}) {
        return this.go(to, true, o);
    }
    go(to, run, o) {
        if (this.seated) {
            console.warn(`action: "${this.name}" walks while seated: call .rise() first`);
            this.seated = false;
        }
        const path = [
            this.pos,
            ...o.via ?? [],
            to
        ], len = path.slice(1).reduce((s, p, i)=>s + dist(path[i], p), 0);
        const v = o.speed ?? (run ? 2.6 : 1.1), dur = o.dur ?? Math.max(6, Math.ceil(len / ((1 - TRAP) * v) * FPS_DEFAULT));
        const a = o.at ?? this.end;
        this.push("walk", a, a + dur, to, path, run, len / (dur / FPS_DEFAULT), o, o.tag ?? (run ? "run" : "walk"), false, o.gesture, o.item);
        return this;
    }
    sit(seat, o = {}) {
        if (seat !== undefined) this.seat = seat;
        const a = o.at ?? this.end;
        this.push("sit", a, a + (o.dur ?? 12), this.pos, [
            this.pos
        ], false, 0, o, "sit down", false);
        this.seated = true;
        return this;
    }
    rise(o = {}) {
        const a = o.at ?? this.end;
        this.push("rise", a, a + (o.dur ?? 12), this.pos, [
            this.pos
        ], false, 0, o, "stand up", true);
        this.seated = false;
        return this;
    }
    until(f) {
        if (f > this.end) this.filler(this.end, f);
        return this;
    }
    at(f, fps = FPS_DEFAULT) {
        f -= this.offset;
        const B = this.beats;
        const base = (b, i)=>({
                x: this.start[0],
                z: this.start[1],
                y: 0,
                scale: this.scale,
                mode: this.beats[0]?.seated || !this.beats.length && this.seated ? "sit" : "stand",
                speed: 0,
                dir: this.dirV,
                phase: 0,
                seat: this.beats[0]?.seated ? this.beats[0].seat : undefined,
                face: b?.face,
                gesture: undefined,
                gk: 0,
                armUp: 0,
                expr: b?.expr,
                talk: 0,
                look: 0,
                pitch: 0,
                headTilt: 0,
                idle: "stand",
                temper: "calm",
                tag: "idle",
                beat: i
            });
        if (!B.length) return base(undefined, -1);
        if (f < B[0].a) {
            const p = base(B[0], -1);
            p.face = B[0].face;
            return p;
        }
        let i = B.length - 1;
        for(let k = 0; k < B.length; k++)if (f < B[k].b) {
            i = k;
            break;
        }
        const b = B[i], past = f >= b.b, ff = past ? b.b : f;
        const dur = Math.max(1, b.b - b.a), u = clamp01((ff - b.a) / dur), t = (ff - b.a) / fps, tl = dur / fps, o = b.o;
        const p = {
            x: b.to[0],
            z: b.to[1],
            y: 0,
            scale: this.scale,
            mode: b.seated ? "sit" : "stand",
            speed: 0,
            dir: this.dirAt(i),
            phase: 0,
            face: b.face,
            expr: b.expr,
            gk: 0,
            armUp: 0,
            talk: 0,
            look: 0,
            pitch: 0,
            headTilt: 0,
            idle: o.idle ?? "stand",
            temper: o.temper ?? "calm",
            tag: b.tag,
            beat: past ? -1 : i
        };
        if (b.seated) p.seat = b.seat;
        if (b.face && b.face !== "cam" && b.kind !== "walk") {
            const dx = b.face[0] - b.to[0], dz = b.face[1] - b.to[1], l = Math.hypot(dx, dz);
            if (l > 0.05) p.dir = [
                dx / l,
                dz / l
            ];
        }
        if (past && i === B.length - 1) {
            p.tag = "idle (end)";
            p.idle = "wait";
            p.gesture = undefined;
            p.beat = -1;
            if (b.kind === "sit") {
                p.mode = "sit";
                p.seat = b.seat;
            }
            if (b.kind === "rise") {
                p.mode = "stand";
                p.seat = undefined;
            }
            return p;
        }
        switch(b.kind){
            case "walk":
                {
                    const d = b.len * trap(u), at = along(b.path, d);
                    p.x = at.p[0];
                    p.z = at.p[1];
                    p.dir = at.dir;
                    p.mode = b.run ? "run" : "walk";
                    p.speed = b.speed;
                    p.face = undefined;
                    p.phase = (b.phase0 + d / (2 * STEP * (b.run ? RUN_STRIDE : 1))) % 1;
                    p.carry = o.carry;
                    p.gesture = b.gesture;
                    p.item = b.item;
                    if (o.carry) {
                        const [g, it] = carryGesture(o.carry);
                        if (!p.gesture) {
                            p.gesture = g;
                            p.item = it;
                            p.gk = 1;
                        }
                    }
                    if (o.cheer) p.armUp = 0.7 + 0.3 * Math.sin(2 * Math.PI * 2.5 * t);
                    if (b.gesture) {
                        const [sh, rate, lo, hi] = DEFAULT[b.gesture];
                        p.gk = q(animK(sh, t, tl, rate, lo, hi), 10);
                    }
                    p.seat = undefined;
                    p.idle = "stand";
                    break;
                }
            case "sit":
            case "rise":
                {
                    const e = smooth(u), standing = 0.62 * this.scale;
                    p.mode = "sit";
                    p.seat = b.kind === "sit" ? standing + (b.seat - standing) * e : b.seat + (standing - b.seat) * e;
                    if (u >= 1 && b.kind === "rise") {
                        p.mode = "stand";
                        p.seat = undefined;
                    }
                    p.y = 0;
                    p.pitch = 0.3 * Math.sin(Math.PI * u);
                    p.gesture = undefined;
                    break;
                }
            default:
                {
                    if (b.gesture) {
                        const [sh0, rate0, lo0, hi0] = DEFAULT[b.gesture], sh = o.shape ?? sh0, rate = o.rate ?? rate0, lo = o.lo ?? lo0, hi = o.hi ?? hi0;
                        p.gesture = b.gesture;
                        p.item = b.item;
                        p.gk = q(animK(sh, t, tl, rate, lo, hi), 10);
                    }
                    if (o.wave && !b.gesture) p.wave = q(Math.sin(2 * Math.PI * (o.rate ?? 2.6) * t), 8);
                    if (o.hammer) p.hammer = q(animK("ping", t, tl, o.rate ?? 2.2, 0, 1), 10);
                    if (o.hops) {
                        const n = o.hops, s = u * n % 1;
                        p.y = q((o.hopH ?? 0.12) * this.scale * 4 * s * (1 - s), 100);
                        if (!o.temper) p.temper = "lively";
                    }
                    break;
                }
        }
        if (o.talk) p.talk = Math.floor(t * 7.5 + hh(i, 3) * 4) % 3 === 0 ? 0 : 1;
        if (o.nod) p.pitch = q(0.8 * Math.max(0, Math.sin(2 * Math.PI * 1.4 * t)), 4);
        if (o.shake) p.headTilt = q(7 * Math.sin(2 * Math.PI * 2.2 * t), 2);
        if (o.glance) p.look = Math.floor(t / 0.9 + hh(i, 5)) % 2 ? 1 : -1;
        return p;
    }
    dirAt(i) {
        for(let k = i; k >= 0; k--){
            const b = this.beats[k];
            if (b.kind === "walk") {
                const n = b.path.length;
                const d = [
                    b.to[0] - b.path[n - 2][0],
                    b.to[1] - b.path[n - 2][1]
                ];
                const l = Math.hypot(d[0], d[1]) || 1;
                return [
                    d[0] / l,
                    d[1] / l
                ];
            }
        }
        return this.dirV0();
    }
    dirV0() {
        return this.dir0;
    }
}
const FPS_DEFAULT = 30;
export const actor = (name, start, o = {})=>new Track(name, start, o);
const carryGesture = (c)=>c === "box" || c === "paper" ? [
        "carry",
        c
    ] : c === "bag" || c === "broom" ? [
        "lean",
        c
    ] : [
        "hold",
        c
    ];
const along = (path, d)=>{
    let rest = d;
    for(let i = 1; i < path.length; i++){
        const L = dist(path[i - 1], path[i]) || 1e-6;
        if (rest <= L || i === path.length - 1) {
            const k = clamp01(rest / L);
            return {
                p: [
                    path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k,
                    path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k
                ],
                dir: [
                    (path[i][0] - path[i - 1][0]) / L,
                    (path[i][1] - path[i - 1][1]) / L
                ]
            };
        }
        rest -= L;
    }
    return {
        p: path[path.length - 1],
        dir: [
            0,
            -1
        ]
    };
};
export const heading = (t, f)=>{
    const a = t.at(f - 8), b = t.at(f + 8), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
    if (l > 0.02) return [
        dx / l,
        dz / l
    ];
    return t.at(f).dir;
};
export const OBJECT_GESTURES = new Set([
    "reach",
    "point",
    "type",
    "swing"
]);
export const interactions = (tracks, a, b)=>{
    const touch = new Set(), body = new Set();
    for (const t of tracks)for (const bt of t.beats){
        if (bt.b <= a || bt.a >= b || bt.tag.startsWith("idle")) continue;
        const item = bt.item ?? bt.o.item, carry = bt.o.carry, g = bt.gesture;
        if (item) touch.add(`${g ?? "hold"} + ${item}`);
        if (carry) touch.add(`carry ${carry}`);
        if (g && OBJECT_GESTURES.has(g)) touch.add(g);
        if (bt.o.hammer) touch.add("hammer");
        if (bt.kind === "walk") body.add(bt.run ? "run" : "walk");
        if (bt.kind === "sit" || bt.kind === "rise") body.add(bt.kind);
        if (bt.o.hops) body.add(`hop x${bt.o.hops}`);
    }
    return {
        touch: [
            ...touch
        ],
        body: [
            ...body
        ]
    };
};
const sig = (p)=>`${p.mode}|${p.gesture ?? ""}|${p.gk}|${p.item ?? ""}|${p.wave ?? ""}|${p.hammer ?? ""}|${q(p.armUp, 10)}|${q(p.y, 100)}|${p.seat === undefined ? "" : q(p.seat, 100)}|${p.face === "cam" ? "cam" : p.face ? q(p.face[0], 10) + "," + q(p.face[1], 10) : ""}`;
export const audit = (tracks, ranges, total, o = {})=>{
    const fps = o.fps ?? 30, maxStill = o.maxStill ?? 1.0, minActive = o.minActive ?? 80, rows = [], problems = [];
    for (const tr of tracks){
        const [s0, s1] = tr.span ?? [
            0,
            total
        ];
        const act = [], tags = [];
        let prev = null, travel = 0;
        for(let f = s0; f < s1; f++){
            const p = tr.at(f, fps);
            let ch = false;
            if (prev) {
                const d = Math.hypot(p.x - prev.x, p.z - prev.z);
                travel += d;
                ch = d > 0.003 || sig(p) !== sig(prev);
            }
            act.push(ch);
            tags.push(p.tag);
            prev = p;
        }
        for (const r of ranges){
            const a = Math.max(r.a, s0), b = Math.min(r.b, s1);
            if (b - a < 2) continue;
            let last = a, longest = 0, at = a, n = 0;
            for(let f = a; f < b; f++){
                if (act[f - s0]) {
                    if (f - last > longest) {
                        longest = f - last;
                        at = last;
                    }
                    last = f;
                }
                if (f - last <= 8) n++;
            }
            if (b - last > longest) {
                longest = b - last;
                at = last;
            }
            const pct = Math.round(100 * n / (b - a)), sec = longest / fps;
            const trv = (()=>{
                let d = 0;
                for(let f = a + 1; f < b; f++){
                    const p0 = tr.at(f - 1, fps), p1 = tr.at(f, fps);
                    d += Math.hypot(p1.x - p0.x, p1.z - p0.z);
                }
                return d;
            })();
            rows.push({
                name: tr.name,
                shot: String(r.id),
                frames: b - a,
                activePct: pct,
                longestStill: sec,
                stillAt: at,
                stillTag: tags[at - s0] ?? "",
                travel: trv,
                beats: tr.beats.filter((x)=>x.b > a && x.a < b && !x.tag.startsWith("idle")).length
            });
            if (sec > maxStill) problems.push(`STILL  ${tr.name} in shot ${r.id}: no body movement for ${sec.toFixed(1)} s from frame ${at} (beat "${tags[at - s0]}"). Give it a walk / a gesture that moves / a hop, or cut it from the frame.`);
            else if (pct < minActive) problems.push(`LOW    ${tr.name} in shot ${r.id}: only ${pct} % of the frames move the body (target >= ${minActive} %).`);
        }
        for (const bt of tr.beats){
            if (bt.kind === "walk") {
                const v = bt.len / ((bt.b - bt.a) / fps);
                if (v > (bt.run ? 4.2 : 1.9)) problems.push(`SPEED  ${tr.name} "${bt.tag}" at frame ${bt.a}: ${v.toFixed(1)} m/s average is too fast for ${bt.run ? "a run" : "a walk"}; the feet would skate (give it more frames).`);
                if (v < 0.35 && bt.len > 0.3) problems.push(`SPEED  ${tr.name} "${bt.tag}" at frame ${bt.a}: only ${v.toFixed(2)} m/s: a crawl; give it fewer frames.`);
            }
        }
    }
    return {
        rows,
        problems
    };
};
