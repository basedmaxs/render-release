
export const turnToward = (cam, from, to, o = {})=>{
    const cx = cam.x - from[0], cz = cam.z - from[1], dx = to[0] - from[0], dz = to[1] - from[1];
    const cl = Math.hypot(cx, cz) || 1, dl = Math.hypot(dx, dz) || 1;
    const ang = Math.acos(Math.max(-1, Math.min(1, (cx * dx + cz * dz) / (cl * dl)))) * 180 / Math.PI;
    const rx = cz / cl, rz = -cx / cl;
    const facing = dx * rx + dz * rz < 0 ? -1 : 1;
    if (ang < (o.front ?? 22)) return {
        view: "front",
        facing
    };
    if (ang > (o.back ?? 115) && o.allowBack) return {
        view: "back",
        facing
    };
    return {
        view: "threeQuarter",
        facing
    };
};
const warned = new Set();
export const warnStaging = (key, fo)=>{
    if (warned.has(key)) return;
    const idle = fo.mode === "stand" || fo.mode === "sit";
    const front = !fo.view || fo.view === "front";
    const busy = !!(fo.gesture || fo.prop || fo.wave !== undefined || fo.act === "listen" || fo.act === "wait" || fo.act === "laugh" || fo.act === "think");
    if (idle && front && !busy && !fo.reaction) {
        warned.add(key);
        console.warn(`staging: "${key}" stands facing the lens and does nothing. Give it a gesture (point / reach / hold / type / cross / handsUp / shrug), a turn (view "threeQuarter" + facing, or turnToward()), or reaction: true for a deliberate close-up.`);
    }
};
