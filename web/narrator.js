import { dolly, pushK, rolled, establish, insert, closeup, low, mechanism, payoff } from "./camera.js";
import { LEAD } from "./landhold.js";
export const JOBS = {
    ESTABLISH: {
        see: "where we are and who is there",
        move: "wide, 3/4 angle, slow push-in",
        still: false
    },
    POINT: {
        see: "the thing the voice names",
        move: "a glide to a close shot; the focus racks onto it before the word",
        still: false
    },
    FOLLOW: {
        see: "the thing being done, and what it is done to",
        move: "the lens stays with the doer (follow() / track() / a side medium)",
        still: false
    },
    COMPARE: {
        see: "two things set against each other",
        move: "one lens position; the look point swings from A to B on the contrast word (two beats)",
        still: false
    },
    REVEAL: {
        see: "the turn: what was held back, now seen whole",
        move: "a held tight or partial frame, then ONE long glide out to the whole picture on the pivot word",
        still: false
    },
    REACT: {
        see: "what the person feels",
        move: "close-up a few degrees off axis, no hand-held",
        still: true
    },
    EXPLAIN: {
        see: "why it happens: the inside, the flow, the culprit",
        move: "a slow arc round the mechanism (pair it with a visual mode)",
        still: false
    },
    ESCALATE: {
        see: "pressure rising",
        move: "each beat tighter, lower and a little more tilted than the one before",
        still: false
    },
    PAYOFF: {
        see: "the consequence, the last word",
        move: "lands on the last word, pulls back slowly with a small roll; nothing floats",
        still: true
    }
};
export const JOB_NAMES = Object.keys(JOBS);
const ring = (c, az, d, y)=>[
        c[0] + Math.sin(az * Math.PI / 180) * d,
        y,
        c[2] + Math.cos(az * Math.PI / 180) * d
    ];
const toneH = (subj, tone, h)=>tone === "awe" ? 0.35 : tone === "small" ? subj[1] + 3 : h;
const toneFov = (tone, fov)=>tone === "awe" ? fov + 6 : fov;
export const say = (job, o)=>{
    if (!JOBS[job]) throw new Error(`say: unknown job "${job}" (${JOB_NAMES.join(", ")})`);
    const land = o.word - LEAD, span = o.span ?? 75, subj = o.subject ?? o.object ?? o.face ?? o.center ?? o.look;
    let s = o.s, focus = o.focus, dur = o.dur;
    if (!s) {
        if (!subj) throw new Error(`say(${job}, word ${o.word}): give a target (subject / object / face / center / look) or your own camera function s`);
        const h = toneH(subj, o.tone, o.h);
        switch(job){
            case "ESTABLISH":
                s = establish({
                    subject: subj,
                    az: o.az ?? 40,
                    dist: o.dist ?? 9,
                    h,
                    fov: toneFov(o.tone, o.fov ?? 50),
                    f0: land
                });
                break;
            case "POINT":
                s = insert({
                    object: subj,
                    az: o.az,
                    dist: o.dist,
                    h,
                    fov: o.fov,
                    f0: land
                });
                focus = focus ?? subj;
                break;
            case "FOLLOW":
                {
                    const pos = ring(subj, o.az ?? 70, o.dist ?? 3.2, h ?? subj[1] + 0.1), fov = toneFov(o.tone, o.fov ?? 40);
                    s = (f)=>dolly(pos, subj, pushK(f, land, 0.002), {
                            fov,
                            roll: o.roll ?? 0
                        });
                    break;
                }
            case "COMPARE":
                {
                    const pos = o.pos ?? ring(subj, o.az ?? 0, o.dist ?? 8, h ?? subj[1] + 1.2), fov = o.fov ?? 46;
                    s = ()=>({
                            pos,
                            look: subj,
                            fov
                        });
                    break;
                }
            case "REVEAL":
                {
                    const pos = o.pos ?? ring(subj, o.az ?? 25, o.dist ?? 12, h ?? subj[1] + 1.6), fov = o.fov ?? 58;
                    s = ()=>({
                            pos,
                            look: subj,
                            fov
                        });
                    dur = dur ?? 45;
                    break;
                }
            case "REACT":
                s = closeup({
                    face: subj,
                    az: o.az,
                    dist: o.dist,
                    fov: o.fov,
                    f0: land
                });
                break;
            case "EXPLAIN":
                s = mechanism({
                    center: subj,
                    radius: o.radius ?? 4,
                    h: h ?? subj[1] + 1.8,
                    f0: land,
                    f1: land + span,
                    a0: o.az ?? -15,
                    sweep: o.sweep ?? 30,
                    fov: o.fov
                });
                break;
            case "ESCALATE":
                s = rolled(low({
                    subject: subj,
                    az: o.az,
                    dist: o.dist ?? 3,
                    h: h ?? 0.8,
                    fov: o.fov ?? 46,
                    f0: land
                }), o.roll ?? 0.05);
                break;
            case "PAYOFF":
                s = payoff({
                    subject: subj,
                    az: o.az,
                    dist: o.dist ?? 4,
                    h,
                    f0: land,
                    f1: land + span,
                    pull: o.pull ?? 1.3,
                    roll: o.roll ?? 0.06,
                    fov: o.fov
                });
                break;
        }
    }
    return {
        word: o.word,
        s: s,
        dur,
        cut: o.cut,
        focus,
        rack: o.rack,
        job,
        why: o.why
    };
};
export const compare = (pos, a, b, wordA, wordB, why, o = {})=>[
        say("COMPARE", {
            word: wordA,
            why,
            pos,
            look: a,
            fov: o.fov
        }),
        say("COMPARE", {
            word: wordB,
            why,
            pos,
            look: b,
            fov: o.fov,
            dur: o.dur ?? 24
        })
    ];
export const escalate = (subject, words, why, o = {})=>words.map((word, i)=>say("ESCALATE", {
            word,
            why,
            subject,
            az: o.az,
            dist: (o.dist ?? 3.2) * Math.pow(0.8, i),
            h: Math.max(0.3, 1.1 - 0.25 * i),
            roll: 0.03 * (i + 1)
        }));
export const jobOf = (beats)=>beats.length && beats.every((b)=>JOBS[b.job]?.still) ? beats[beats.length - 1].job : beats[0]?.job ?? "";
export const describe = (shot, beats, from = 0)=>beats.map((b, i)=>{
        const land = i ? b.word - LEAD : from, dur = Math.max(15, b.dur ?? 30);
        return {
            shot,
            word: b.word,
            land,
            glide: b.cut ? land : land - dur,
            job: b.job,
            why: b.why,
            first: i === 0
        };
    });
export const HOLD_BEFORE_REVEAL = 20, STALE_FRAMES = 135, LATE = 15;
export const lintNarration = (rows, sentences = [])=>{
    const out = [], F = (code, msg, fail = true)=>out.push({
            fail,
            code,
            msg
        });
    const rs = [
        ...rows
    ].sort((p, q)=>p.land - q.land);
    for (const r of rs){
        if (!JOBS[r.job]) F("JOB", `shot ${r.shot}, word ${r.word}: unknown job "${r.job}" (${JOB_NAMES.join(", ")})`);
        if (!r.why || r.why.trim().length < 4) F("WHY", `shot ${r.shot}, word ${r.word} (${r.job}): say why the camera does this (what the viewer learns or feels)`);
    }
    for(let i = 2; i < rs.length; i++){
        const j = rs[i].job;
        if (j === rs[i - 1].job && j === rs[i - 2].job && j !== "ESCALATE" && j !== "COMPARE") F("JOBRUN", `shots ${rs[i - 2].shot}-${rs[i].shot}: ${j} three beats in a row: the camera repeats itself; change the job (docs/narrator.md, the order of a good film)`);
    }
    if (rs.length && rs[0].job !== "ESTABLISH") F("FIRST", `the film opens with ${rs[0].job}: open with ESTABLISH (where we are) unless the hook is a thing or a face`, false);
    if (rs.length && rs[rs.length - 1].job !== "PAYOFF") F("PAYOFF", `the last beat is ${rs[rs.length - 1].job}: the film ends on a PAYOFF that lands on the last word and holds`);
    for (const r of rs){
        if (r.job !== "REVEAL" || r.first) continue;
        const prev = rs.filter((p)=>p.shot === r.shot && p.land < r.land).pop();
        if (prev && r.glide - prev.land < HOLD_BEFORE_REVEAL) F("REVEALHOLD", `shot ${r.shot}, word ${r.word}: the REVEAL glide starts ${r.glide - prev.land} frames after the beat before it landed (need ${HOLD_BEFORE_REVEAL}+): hold the withheld frame longer, or give the REVEAL a longer \`dur\``);
    }
    for (const s of sentences){
        const cover = rs.filter((r)=>r.word >= s.start - 6 && r.word <= s.end);
        if (!cover.length) F("NARRATE", `sentence ${s.id} (frames ${s.start}-${s.end}) "${s.text.slice(0, 48)}": no camera beat: the camera must act on every sentence (say("${s.job ?? "POINT"}", { word: ${s.key}, ... }))`);
        else if (cover.every((r)=>r.word > s.key + LATE)) F("NARRATE", `sentence ${s.id} "${s.text.slice(0, 40)}": the camera arrives ${Math.min(...cover.map((r)=>r.word)) - s.key} frames after the key word (frame ${s.key}): land before it`, false);
    }
    for(let i = 1; i < rs.length; i++){
        if (rs[i].land - rs[i - 1].land > STALE_FRAMES && rs[i].shot === rs[i - 1].shot) F("STALE", `shots ${rs[i - 1].shot}: the camera says nothing between frame ${rs[i - 1].land} and ${rs[i].land} (${((rs[i].land - rs[i - 1].land) / 30).toFixed(1)} s): add a beat or let a cut do it`, false);
    }
    return out;
};
export const summary = (rows)=>{
    const c = {};
    for (const r of rows)c[r.job] = (c[r.job] ?? 0) + 1;
    return `${rows.length} camera beats: ` + Object.entries(c).map(([k, v])=>`${k} ${v}`).join(", ");
};
