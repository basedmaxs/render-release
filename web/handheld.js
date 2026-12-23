export const HAND = {
    maxFrac: 0.003,
    minPeriod: 1.5,
    rollDeg: 0.08,
    periods: [
        1.9,
        2.9,
        4.6
    ],
    weights: [
        0.5,
        0.3,
        0.2
    ]
};
export const STILL_JOBS = [
    "PAYOFF",
    "REACTION",
    "REACT"
];
export const handAmount = (shot)=>shot.hand === false || STILL_JOBS.includes((shot.job ?? "").toUpperCase()) ? 0 : Math.max(0, Math.min(1, shot.hand ?? 1));
const hash = (n)=>{
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
};
export const hfov = (vfovDeg, aspect = 9 / 16)=>2 * Math.atan(Math.tan(vfovDeg * Math.PI / 360) * aspect) * 180 / Math.PI;
export const handheld = (f, seed, vfovDeg, fps = 30, amount = 1)=>{
    if (amount <= 0) return {
        yaw: 0,
        pitch: 0,
        roll: 0
    };
    const t = f / fps, amp = HAND.maxFrac * hfov(vfovDeg) * Math.PI / 180 * Math.min(1, amount), rollAmp = HAND.rollDeg * Math.PI / 180 * Math.min(1, amount);
    const axis = (a)=>HAND.periods.reduce((s, p, k)=>{
            const per = Math.max(HAND.minPeriod, p * (0.85 + 0.3 * hash(seed * 7 + a * 13 + k)));
            return s + HAND.weights[k] * Math.sin(2 * Math.PI * t / per + 6.2832 * hash(seed * 3 + a * 17 + k * 5));
        }, 0);
    return {
        yaw: amp * axis(0),
        pitch: amp * axis(1),
        roll: rollAmp * axis(2)
    };
};
