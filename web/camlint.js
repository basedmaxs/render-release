export const REF_MIX = {
    WS: 35,
    MS: 30,
    INSERT: 16,
    MCU: 8,
    EWS: 6,
    CU: 3
};
export const LEVEL = {
    EWS: 0,
    WS: 1,
    MS: 2,
    MCU: 3,
    CU: 4,
    INSERT: 99
};
export const SIZE_EDGES = [
    0.1,
    0.45,
    1.1,
    2.0
];
const rad = (d)=>d * Math.PI / 180, deg = (r)=>r * 180 / Math.PI;
const sub = (a, b)=>[
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
const len = (a)=>Math.hypot(a[0], a[1], a[2]);
export const wrapDeg = (d)=>((d + 180) % 360 + 360) % 360 - 180;
export const frameHeight = (c, pt)=>2 * len(sub(c.pos, pt)) * Math.tan(rad(c.fov) / 2);
export const sizeOf = (c, s)=>{
    if (s) {
        const r = s.height / frameHeight(c, s.center);
        return r < SIZE_EDGES[0] ? "EWS" : r < SIZE_EDGES[1] ? "WS" : r < SIZE_EDGES[2] ? "MS" : r < SIZE_EDGES[3] ? "MCU" : "CU";
    }
    const h = frameHeight(c, c.look);
    return h < 3.2 ? "INSERT" : h > 30 ? "EWS" : "WS";
};
export const figureRatio = (c, s)=>s.height / frameHeight(c, s.center);
export const azimuth = (c, s)=>{
    const p = s ? s.center : c.look;
    return deg(Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]));
};
export const ndc = (c, p, aspect = 9 / 16)=>{
    const f = sub(c.look, c.pos), fl = len(f) || 1, fw = [
        f[0] / fl,
        f[1] / fl,
        f[2] / fl
    ];
    const rt = [
        -fw[2],
        0,
        fw[0]
    ], rl = Math.hypot(rt[0], rt[2]) || 1, r = [
        rt[0] / rl,
        0,
        rt[2] / rl
    ];
    const up = [
        r[1] * fw[2] - r[2] * fw[1],
        r[2] * fw[0] - r[0] * fw[2],
        r[0] * fw[1] - r[1] * fw[0]
    ];
    const v = sub(p, c.pos), z = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2];
    if (z < 0.05) return null;
    const t = Math.tan(rad(c.fov) / 2);
    return {
        x: (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / (z * t * aspect),
        y: (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / (z * t),
        z
    };
};
export const inFrame = (c, p, margin = 1, aspect = 9 / 16)=>{
    const q = ndc(c, p, aspect);
    return !!q && Math.abs(q.x) <= margin && Math.abs(q.y) <= margin;
};
export const axisSide = (c, a, b, eps = 0.5)=>{
    const cr = (b[0] - a[0]) * (c.pos[2] - a[2]) - (b[2] - a[2]) * (c.pos[0] - a[0]);
    return Math.abs(cr) < eps ? 0 : Math.sign(cr);
};
export const isCut = (c0, c1)=>len(sub(c1.pos, c0.pos)) + len(sub(c1.look, c0.look)) > 1.2;
export const moveOf = (at, _subject, a, b, fps = 30)=>{
    const W = 15;
    let best = {
        move: "HOLD",
        mag: 0
    }, pk = 0, zk = 0, nd = 0, na = 0, np = 0;
    for(let f = a; f + W < b; f += W){
        const f1 = f + W, c0 = at(f), c1 = at(f1);
        let cut = false;
        for(let g = f; g < f1; g += 1)if (isCut(at(g), at(g + 1))) {
            cut = true;
            break;
        }
        if (cut) continue;
        if (len(sub(c0.look, c0.pos)) < 1.2 || len(sub(c1.look, c1.pos)) < 1.2) continue;
        const s0 = null, s1 = null, p0 = c0.look, p1 = c1.look;
        const d0 = len(sub(c0.pos, p0)), d1 = len(sub(c1.pos, p1)), dolly = d1 / d0 - 1, az = wrapDeg(azimuth(c1, s1) - azimuth(c0, s0));
        const v0 = sub(c0.look, c0.pos), right = [
            v0[2],
            0,
            -v0[0]
        ], rl = len(right) || 1, dl = sub(c1.look, c0.look), fw = 2 * len(v0) * Math.tan(rad(c0.fov) / 2) * 9 / 16;
        const pan = (dl[0] * right[0] + dl[2] * right[2]) / rl / (fw || 1);
        nd += Math.log(d1 / d0);
        na += az;
        np += pan;
        const cand = [
            [
                dolly < 0 ? "PUSH" : "PULL",
                Math.abs(dolly) / 0.06
            ],
            [
                "ORBIT",
                Math.abs(az) / 8
            ],
            [
                "PAN",
                Math.abs(pan) / 0.1
            ]
        ];
        for (const [m, v] of cand)if (v >= 1 && v > best.mag) best = {
            move: m,
            mag: v
        };
        pk = Math.max(pk, Math.abs(pan) * fps / W);
        zk = Math.max(zk, Math.abs(dolly) * 100 * fps / W);
    }
    const net = [
        [
            nd < 0 ? "PUSH" : "PULL",
            Math.abs(Math.exp(nd) - 1) / 0.12
        ],
        [
            "ORBIT",
            Math.abs(na) / 15
        ],
        [
            "PAN",
            Math.abs(np) / 0.25
        ]
    ];
    for (const [m, v] of net)if (v >= 1 && v > best.mag) best = {
        move: m,
        mag: v
    };
    return {
        move: best.move,
        peakPan: pk,
        peakZoom: zk
    };
};
export const mixOf = (rows)=>{
    const tot = rows.reduce((s, r)=>s + r.frames, 0) || 1, out = {
        EWS: 0,
        WS: 0,
        MS: 0,
        MCU: 0,
        CU: 0,
        INSERT: 0
    };
    for (const r of rows)out[r.size] += 100 * r.frames / tot;
    return out;
};
export const cutChange = (a, b)=>{
    const dl = a.size === "INSERT" || b.size === "INSERT" ? a.size === b.size ? 0 : 99 : Math.abs(LEVEL[a.size] - LEVEL[b.size]), da = Math.abs(wrapDeg(a.az - b.az));
    return {
        steps: dl,
        angle: da,
        ok: dl >= 1 || da >= 30
    };
};
export const rhythm = (moves)=>{
    const repeats = [], pushes = [];
    let run = 0;
    moves.forEach((m, i)=>{
        if (i && m === moves[i - 1]) repeats.push(i);
        run = m === "PUSH" ? run + 1 : 0;
        if (run > 3) pushes.push(i);
    });
    return {
        repeats,
        pushes
    };
};
