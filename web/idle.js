
export const TEMPER = {
    calm: {
        hz: 0.4,
        depth: 0.018,
        sway: 1.5,
        head: 1.5
    },
    lively: {
        hz: 1.2,
        depth: 0.014,
        sway: 1.0,
        head: 1.0
    }
};
const LAUGH = {
    hz: 3.4,
    depth: 0.02,
    sway: 1.5,
    head: 1.5
};
export const IDLE_STEPS = 20, DEG_STEP = 0.5;
const TAU = Math.PI * 2;
const hh = (i, s = 0)=>{
    const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return v - Math.floor(v);
};
const snap = (v, step)=>Math.round(v / step) * step;
export const idlePose = (t, i, { temper = "calm", act = "stand", toward = 1 } = {})=>{
    const c = act === "laugh" ? LAUGH : TEMPER[temper], T1 = 1 / c.hz;
    const idle = Math.round(((t * c.hz + hh(i, 21)) % 1 + 1) % 1 * IDLE_STEPS) / IDLE_STEPS % 1;
    const swayP = T1 * (Math.floor(8.3 / T1) + 0.3 + 0.15 * hh(i, 31));
    const headP = T1 * (Math.floor(6.3 / T1) + 0.65 + 0.1 * hh(i, 32));
    const wait = act === "wait", listen = act === "listen";
    let sway = c.sway * (wait ? 1.6 : 1) * Math.sin(TAU * (t / swayP + hh(i, 33)));
    let head = c.head * Math.sin(TAU * (t / headP + hh(i, 35)));
    let look = 0, nod = 0, pitch = 0;
    if (listen) {
        head = toward * 1.5 + 0.5 * head;
        const P = 2.4 + 1.4 * hh(i, 41), k = Math.floor(t / P + hh(i, 42)), u = (t / P + hh(i, 42)) % 1 * P;
        if (hh(k, 43) < 0.75 && u < 0.45) nod = Math.sin(Math.PI * u / 0.45);
        look = toward;
        pitch = 0.9 * nod;
    } else if (wait) {
        const P = 3.1, k = Math.floor(t / P + hh(i, 51)), u = (t / P + hh(i, 51)) % 1 * P;
        if (hh(k, 52) < 0.65 && u < 0.8) {
            look = hh(k, 53) < 0.5 ? -1 : 1;
            pitch = -0.5;
        }
    }
    if (act === "laugh") {
        sway = -3 + 0.5 * sway;
        head = -4 + 5 * Math.sin(TAU * (t * 1.7 + hh(i, 61)));
        nod = 0.5 + 0.5 * Math.sin(TAU * (t * c.hz + hh(i, 62)));
        pitch = -0.6 + 0.4 * Math.sin(TAU * (t * c.hz + hh(i, 63)));
    } else if (act === "think") {
        head = toward * 4 + 0.5 * head;
        pitch = hh(i, 64) < 0.5 ? -0.5 : 0.5;
    }
    return {
        idle,
        idleDepth: c.depth,
        tilt: snap(sway, DEG_STEP),
        headTilt: snap(head, DEG_STEP),
        look,
        nod: snap(nod, 0.2),
        pitch: snap(pitch, 0.25)
    };
};
export const withIdle = (fo, t, i, o = {})=>{
    if (fo.still || fo.mode !== "stand" && fo.mode !== "sit" || fo.idle !== undefined) return fo;
    const p = idlePose(t, i, o);
    const think = o.act === "think" && !fo.gesture ? {
        gesture: "toFace",
        gk: 1
    } : {};
    return {
        ...fo,
        ...think,
        idle: p.idle,
        idleDepth: p.idleDepth,
        tilt: (fo.tilt ?? 0) + p.tilt,
        headTilt: (fo.headTilt ?? 0) + p.headTilt,
        look: fo.look ?? p.look,
        nod: p.nod,
        pitch: (fo.pitch ?? 0) + p.pitch,
        act: o.act ?? "stand"
    };
};
export const withIdleSide = (so, t, i, o = {})=>{
    if (so.still || so.mode !== "stand" || so.idle !== undefined) return so;
    const p = idlePose(t, i, o);
    return {
        ...so,
        idle: p.idle,
        idleDepth: p.idleDepth,
        sway: (so.sway ?? 0) + p.tilt,
        nod: p.nod,
        pitch: (so.pitch ?? 0) + p.pitch
    };
};
const warned = new Set();
export const warnIfFrozen = (key, mode, idle, still)=>{
    if ((mode === "stand" || mode === "sit") && idle === undefined && !still && !warned.has(key)) {
        warned.add(key);
        console.warn(`idle: "${key}" is ${mode} without idle (frozen). Wrap its options in withIdle(...) or set still: true on purpose.`);
    }
};
