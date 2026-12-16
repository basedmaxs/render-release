// Credits for the visual assets a story uses.   node credits.mjs [projectDir]      (writes credits.txt in the project; exit 1 = something to fix)
// Policy: CC0 and CC BY are allowed for VISUAL assets (3D models, textures, images); CC BY must be credited. AUDIO is never third-party (docs/audio.md).
// Used props = the GLBs in web/props/ + every name in src/*.ts that is a key of web/props/manifest.json (kit.sh props get copies the manifest with the GLBs).
// Each manifest entry has license, credit_required and, for CC BY, `credit` (the exact text the author asks for). Props with no CC BY entry are simply used: no licence checks, no warnings.
// Anything else visual under CC BY that is not a kit prop (a texture set, an image): one credit line per line in work/credits_extra.txt (lines starting with # are ignored).
// The lines are copied into the video description; stitch.sh / finish.sh append them to qa_report.txt so they travel with the video.
import fs from 'fs'; import path from 'path';
const P = path.resolve(process.argv[2] || '.'), rd = (f) => { try { return fs.readFileSync(path.join(P, f), 'utf8'); } catch { return null; } };
let bad = 0; const say = (...a) => console.log(...a);
const propsDir = path.join(P, 'web', 'props');
const glbs = fs.existsSync(propsDir) ? fs.readdirSync(propsDir).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)) : [];
const mtxt = rd('web/props/manifest.json'); let manifest = {};
if (mtxt) { try { manifest = JSON.parse(mtxt); } catch (e) { say(`FAIL: web/props/manifest.json is not valid JSON (${e.message})`); bad++; } }
const srcNames = new Set();
for (const f of fs.existsSync(path.join(P, 'src')) ? fs.readdirSync(path.join(P, 'src')).filter((f) => f.endsWith('.ts')) : []) {
  for (const m of (rd('src/' + f) ?? '').matchAll(/["'`]([A-Za-z0-9_]+)["'`]/g)) if (manifest[m[1]]) srcNames.add(m[1]);
}
const used = [...new Set([...glbs, ...srcNames])].sort();
const credits = new Map(), missingText = [];
for (const n of used) {
  const e = manifest[n];
  if (!e) continue;   // not in the manifest (own prop, Forma, scene tool): nothing to credit
  const lic = String(e.license ?? '');
  if (e.credit_required || /^CC[- ]?BY/i.test(lic)) {
    if (e.credit) (credits.get(e.credit) ?? credits.set(e.credit, []).get(e.credit)).push(n); else missingText.push(n);
  }
}
const extra = (rd('work/credits_extra.txt') ?? '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
for (const l of extra) if (!credits.has(l)) credits.set(l, ['work/credits_extra.txt']);
if (missingText.length) { say(`FAIL: CC BY props without a credit text in the manifest: ${missingText.join(', ')} (add "credit" to props/manifest.json, or do not use them)`); bad++; }
const out = credits.size
  ? 'Credits (visual assets, CC BY):\n' + [...credits.keys()].map((c) => '- ' + c).join('\n') + '\n'
  : 'No credits required.\n';
fs.writeFileSync(path.join(P, 'credits.txt'), out);
say(credits.size ? `CREDITS: ${credits.size} credit line(s) for ${[...credits.values()].flat().length} asset(s): ${[...credits.values()].flat().join(', ')} -> credits.txt (paste into the video description)` : `CREDITS: none required (${used.length} kit prop(s) checked) -> credits.txt`);
process.exit(bad ? 1 : 0);
