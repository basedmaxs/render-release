import { facingAt } from "./character.js";
import { actAt, riseAt } from "./actions.js";
const { sin, cos, atan2, PI, hypot, min, max } = Math;
const clamp01 = (x)=>max(0, min(1, x));
const wrap = (a)=>atan2(sin(a), cos(a));
const dir = (az)=>[
        sin(az),
        0,
        cos(az)
    ];
const rad = (d)=>d * PI / 180;
export const figureAt = (s, lf)=>{
    const p = s.position, w = s.walk;
    let x = p[0], z = p[2], moving = false, heading = facingAt(s, lf), speed = 0;
    if (!w && s.look) heading = atan2(s.look[0] - x, s.look[1] - z);
    if (w) {
        const t = clamp01((lf - w.start) / Math.max(1, w.end - w.start)), dx = w.to[0] - w.from[0], dz = w.to[1] - w.from[1];
        x = w.from[0] + dx * t;
        z = w.from[1] + dz * t;
        moving = lf > w.start && lf < w.end;
        const walkHeading = atan2(dx, dz);
        if (lf <= w.end) heading = walkHeading;
        else if (s.look) heading = atan2(s.look[0] - x, s.look[1] - z);
        else if (s.facing !== undefined || s.turns?.length) heading = facingAt(s, lf);
        else heading = walkHeading;
        speed = moving ? hypot(dx, dz) / Math.max(1, w.end - w.start) : 0;
    }
    return {
        pos: [
            x,
            p[1] + riseAt(s.acts, lf),
            z
        ],
        face: heading,
        heading,
        moving,
        speed
    };
};
export const figure = (s, a)=>(f)=>figureAt(s, f - a);
const smoothAngle = (get, f, n = 36, k = 0.16)=>{
    let a = get(f - n);
    for(let g = f - n + 1; g <= f; g++)a += wrap(get(g) - a) * k;
    return a;
};
export const follow = (fig, o = {})=>(f)=>{
        const rel = rad(o.rel ?? 90), dist = o.dist ?? 3.2, h = o.h ?? 1.4, lag = o.lag ?? 0, lookH = o.lookH ?? 1.15, lead = o.lead ?? 0;
        const me = fig(f - lag), az0 = smoothAngle((g)=>o.by === "face" ? fig(g).face : fig(g).heading, f);
        const az = az0 + rel, d = dir(az0);
        const look = [
            me.pos[0] + d[0] * lead,
            me.pos[1] + lookH,
            me.pos[2] + d[2] * lead
        ], c = dir(az);
        return {
            pos: [
                me.pos[0] + c[0] * dist,
                me.pos[1] + h,
                me.pos[2] + c[2] * dist
            ],
            look,
            fov: o.fov ?? 40
        };
    };
export const front = (fig, o = {})=>follow(fig, {
        rel: o.spread ?? 18,
        dist: o.dist ?? 2.2,
        h: o.h ?? 1.55,
        fov: o.fov ?? 34,
        lookH: o.lookH ?? 1.5,
        by: "face"
    });
export const profile = (fig, o = {})=>follow(fig, {
        ...o,
        rel: 90 * (o.side ?? 1),
        by: "face"
    });
export const behind = (fig, o = {})=>follow(fig, {
        by: "face",
        ...o,
        rel: 180 + (o.rel ?? 0)
    });
export const frontAngle = (fig, cam)=>Math.abs(wrap(atan2(cam[0] - fig.pos[0], cam[2] - fig.pos[2]) - fig.face));
export const ACT_CAM = {
    sweep: {
        rel: 80,
        dist: 3.4,
        h: 1.35,
        fov: 40,
        lookH: 0.95,
        note: "a profile at hip height: the whole stroke of the broom"
    },
    climb: {
        rel: 165,
        dist: 3.6,
        h: 0.9,
        fov: 46,
        lookH: 1.3,
        lead: 0.3,
        note: "from behind and below, rising with the climber"
    },
    drive: {
        rel: 60,
        dist: 6.5,
        h: 1.5,
        fov: 46,
        lookH: 1.0,
        lead: 0.4,
        note: "from the front quarter of the vehicle, ahead of it"
    },
    shoot: {
        rel: 190,
        dist: 3.2,
        h: 1.6,
        fov: 42,
        lookH: 1.45,
        lead: 3.5,
        note: "over the shoulder, from behind and to the right: the gun and what it points at (Ana at the left of the picture)"
    },
    run: {
        rel: 90,
        dist: 4.4,
        h: 1.3,
        fov: 44,
        lookH: 1.0,
        lead: 0.5,
        note: "a tracking profile, the lens a little ahead"
    },
    hammer: {
        rel: 75,
        dist: 3.2,
        h: 1.4,
        fov: 40,
        lookH: 1.15,
        note: "a profile: the arc of the blow and what it hits"
    },
    dig: {
        rel: 70,
        dist: 3.2,
        h: 1.3,
        fov: 40,
        lookH: 0.9,
        note: "a 3/4 profile low enough to see the blade go in"
    },
    push: {
        rel: 95,
        dist: 3.8,
        h: 1.3,
        fov: 42,
        lookH: 1.05,
        lead: 0.4,
        note: "a profile: the arms, the lean, the load"
    },
    carry: {
        rel: 40,
        dist: 3.4,
        h: 1.4,
        fov: 40,
        lookH: 1.1,
        lead: 0.3,
        note: "a front 3/4 that walks back in front of the carrier"
    },
    throw: {
        rel: 90,
        dist: 3.6,
        h: 1.4,
        fov: 42,
        lookH: 1.2,
        lead: 0.6,
        note: "a profile: the windup, the release and where it goes"
    }
};
export const pickSide = (fig, o, f, toward)=>{
    const me = fig(f), rel = rad(o.rel ?? 90), dist = o.dist ?? 3.2, t = toward ?? [
        me.pos[0],
        0,
        me.pos[2] + 1000
    ];
    const at = (sg)=>[
            me.pos[0] + sin(me.face + sg * rel) * dist - t[0],
            me.pos[2] + cos(me.face + sg * rel) * dist - t[2]
        ];
    const d = (v)=>hypot(v[0], v[1]);
    return d(at(1)) <= d(at(-1)) + 1e-9 ? 1 : -1;
};
export const mergeBeats = (...lists)=>lists.flat().sort((p, q)=>p.word - q.word);
export const actBeats = (a, chars, opt = {})=>{
    const out = [];
    for (const c of chars){
        if (opt.only && !opt.only.includes(c.id)) continue;
        for (const k of c.acts ?? []){
            const fig = figure(c, a), word = a + Math.max(k.from, opt.after ?? 0), fo = {
                ...ACT_CAM[k.kind],
                ...opt.frames?.[c.id]?.[k.kind] ?? {}
            }, sg = pickSide(fig, fo, word, opt.toward);
            out.push({
                word,
                s: follow(fig, {
                    ...fo,
                    rel: (fo.rel ?? 90) * sg,
                    by: "face"
                }),
                dur: opt.dur ?? 40
            });
        }
    }
    return out;
};
export const talkBeats = (a, chars, opt = {})=>{
    const minLen = opt.min ?? 12, cutAbove = opt.cutAbove ?? 1.6, speakers = chars.filter((c)=>(c.talk ?? []).length);
    const wins = speakers.flatMap((c)=>(c.talk ?? []).filter(([t0, t1])=>t1 - t0 >= minLen).map(([t0])=>({
                c,
                t0
            }))).sort((p, q)=>p.t0 - q.t0);
    return wins.map(({ c, t0 }, i)=>{
        const other = speakers.find((o)=>o.id !== c.id), sgn = other ? other.position[0] >= c.position[0] ? -1 : 1 : 1;
        const prev = i > 0 && wins[i - 1].c.id !== c.id ? wins[i - 1].c : null;
        const far = prev ? Math.hypot(figureAt(prev, t0).pos[0] - figureAt(c, t0).pos[0], figureAt(prev, t0).pos[2] - figureAt(c, t0).pos[2]) > cutAbove : false;
        return {
            word: a + t0,
            s: front(figure(c, a), {
                dist: opt.dist,
                h: opt.h,
                fov: opt.fov,
                spread: (opt.spread ?? 18) * sgn,
                lookH: opt.lookH
            }),
            dur: opt.dur ?? 18,
            ...far ? {
                cut: true
            } : {}
        };
    });
};
export const actingAt = (chars, lf)=>chars.flatMap((c)=>{
        const h = actAt(c.acts, lf);
        return h ? [
            {
                who: c.id,
                kind: h.key.kind
            }
        ] : [];
    });
