import { withIdle, withIdleSide } from "./idle.js";
import { turnToward } from "./staging.js";
const yawToward = (cam, from, to)=>{
    const cx = cam.x - from[0], cz = cam.z - from[1], dx = to[0] - from[0], dz = to[1] - from[1], cl = Math.hypot(cx, cz) || 1, dl = Math.hypot(dx, dz) || 1;
    const rx = cz / cl, rz = -cx / cl;
    return Math.round(Math.atan2((dx * rx + dz * rz) / dl, (cx * dx + cz * dz) / (cl * dl)) * 16) / 16;
};
const limbYaw = (view, yaw)=>view === "back" ? Math.PI : view === "threeQuarter" ? Math.sign(yaw || 1) * Math.min(1.05, Math.max(0.4, Math.abs(yaw))) : Math.max(-0.3, Math.min(0.3, yaw));
import { RUN_STRIDE } from "./action.js";
export const VIEW_FRONT = 0.82, VIEW_3Q = 0.45, VIEW_BACK = 0.45;
export const figure = (p, cam, t, i, o = {})=>{
    const expr = p.expr ?? o.expr ?? "neutral";
    const mouth = p.talk && (expr === "neutral" || expr === "smile_closed" || expr === "smile" || expr === "stern") ? "grin" : expr;
    const common = {
        expr: mouth,
        blink: o.blink ?? false,
        look: p.look || undefined
    };
    const cx = cam.x - p.x, cz = cam.z - p.z, cl = Math.hypot(cx, cz) || 1, rx = cz / cl, rz = -cx / cl;
    const head = {
        pitch: p.pitch || undefined,
        headTilt: p.headTilt || undefined
    };
    if (p.mode === "walk" || p.mode === "run") {
        const run = p.mode === "run", c = (cx * p.dir[0] + cz * p.dir[1]) / cl, lat = p.dir[0] * rx + p.dir[1] * rz;
        const mirror = lat < 0, facing = mirror ? -1 : 1, fs = Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20;
        const lightKey = o.light !== undefined ? {
            light: mirror ? Math.PI - o.light : o.light
        } : {};
        if (c > -VIEW_BACK && c < VIEW_3Q) {
            const so = {
                ...common,
                ...lightKey,
                mode: "march",
                phase: p.phase,
                stomp: run ? 1.5 : 1,
                stride: Math.max(0.3, fs * (run ? RUN_STRIDE : 1)),
                carry: p.carry,
                armUp: p.armUp || undefined,
                pitch: head.pitch
            };
            return {
                side: true,
                mirror,
                fo: {
                    mode: "march"
                },
                so
            };
        }
        const view = c >= VIEW_FRONT ? "front" : c >= VIEW_3Q ? "threeQuarter" : "back";
        const fo = {
            ...common,
            ...lightKey,
            ...head,
            mode: "march",
            phase: p.phase,
            lift: run ? 100 : 60,
            view,
            ...view === "threeQuarter" ? {
                facing
            } : {},
            gesture: p.gesture,
            gk: p.gesture ? p.gk : undefined,
            item: p.item,
            ...p.armUp && !p.gesture ? {
                wave: p.armUp
            } : {},
            tilt: run ? 5 : 0,
            reaction: view === "front",
            rig: true,
            yaw: limbYaw(view, yawToward(cam, [
                p.x,
                p.z
            ], [
                p.x + p.dir[0],
                p.z + p.dir[1]
            ]))
        };
        return {
            side: false,
            mirror: false,
            fo,
            so: {}
        };
    }
    let view = "front", facing = 0, reaction = false;
    if (p.face === "cam") {
        reaction = true;
    } else {
        const from = [
            p.x,
            p.z
        ], to = p.face ? p.face : [
            p.x + p.dir[0] * 2,
            p.z + p.dir[1] * 2
        ];
        const tn = turnToward(cam, from, to);
        view = tn.view;
        facing = tn.facing;
    }
    const yawT = limbYaw(view, yawToward(cam, [
        p.x,
        p.z
    ], p.face && p.face !== "cam" ? p.face : [
        p.x + p.dir[0] * 2,
        p.z + p.dir[1] * 2
    ]));
    const fo0 = {
        ...common,
        ...head,
        mode: p.mode === "sit" ? "sit" : "stand",
        view,
        ...view === "front" ? {} : {
            facing
        },
        reaction,
        rig: true,
        yaw: p.face === "cam" ? 0 : yawT,
        ...o.light !== undefined ? {
            light: o.light
        } : {},
        gesture: p.gesture,
        gk: p.gesture ? p.gk : undefined,
        item: p.item,
        wave: p.gesture ? undefined : p.wave,
        prop: p.hammer !== undefined ? [
            "hammer",
            p.hammer
        ] : undefined,
        seat: p.mode === "sit" ? p.seat : undefined
    };
    const fo = withIdle(fo0, t, i, {
        temper: p.temper,
        act: p.idle,
        toward: facing || 1
    });
    return {
        side: false,
        mirror: false,
        fo,
        so: {}
    };
};
export const sideIdle = withIdleSide;
