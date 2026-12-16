// Checks of a one-take story that has no characters / choreography yet (the `onetake` scaffold): the same TAKE checks as motion.mjs, without src/choreo.ts.
//   node takecheck.mjs [projectDir]      Exit 1 on a failure.   Run `node build.mjs .` first.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve(process.argv[2] || '.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'take-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
{ const nm = path.join(tmp, 'node_modules', 'three'); fs.mkdirSync(nm, { recursive: true }); for (const f of ['three.module.js', 'three.core.js']) if (fs.existsSync(path.join(web, 'lib', f))) fs.copyFileSync(path.join(web, 'lib', f), path.join(nm, f)); fs.writeFileSync(path.join(nm, 'package.json'), '{"name":"three","type":"module","main":"three.module.js","exports":{".":"./three.module.js"}}'); }
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
const S = await imp('story.js'); if (!S.TAKE) { console.log('takecheck: story.ts does not export TAKE (engine/onetake.ts buildTake)'); process.exit(1); }
const ON = await imp('onetake.js'); let bad = 0;
for (const x of ON.lintTake(S.TAKE, S, S.FPS ?? 30)) { console.log(`${x.fail ? 'FAIL ' : 'WARN '}${x.code}: ${x.msg}`); if (x.fail) bad++; }
const T = S.TAKE; console.log(`${T.legs.length} places, ${T.swaps.length} hidden swaps, ${T.TOTAL} frames: ` + T.swaps.map((w) => `${w.from} -${w.kind}-> ${w.to} @${w.f}`).join(', '));
console.log(bad ? `${bad} failure(s)` : 'take: ok'); process.exit(bad ? 1 : 0);
