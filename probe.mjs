import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve('.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const nm = path.join(tmp, 'node_modules', 'three'); fs.mkdirSync(nm, { recursive: true });
for (const f of ['three.module.js', 'three.core.js']) if (fs.existsSync(path.join(web, 'lib', f))) fs.copyFileSync(path.join(web, 'lib', f), path.join(nm, f));
fs.writeFileSync(path.join(nm, 'package.json'), '{"name":"three","type":"module","main":"three.module.js","exports":{".":"./three.module.js","./examples/jsm/*":"./examples/jsm/*"}}');
const S = await import(pathToFileURL(path.join(tmp, 'story.js')).href);
for (const f of process.argv.slice(2).map(Number)) { const s = S.shotAt(f), c = S.camAt(s.id, f); const r = (v) => v.map((x) => +x.toFixed(2)); console.log(f, s.place, 'at', s.at[0], 'pos', r(c.pos), 'look', r(c.look), 'fov', +c.fov.toFixed(1)); }
