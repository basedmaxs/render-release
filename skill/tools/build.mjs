// Turns the TypeScript look + story sources into the browser ES modules.   node build.mjs [projectDir]
//   src/*.ts  ->  web/*.js   (types stripped with Node 22 module.stripTypeScriptTypes; relative imports get ".js")
// Run it after every edit of a .ts file, before render.mjs. No bundler, no network.
import fs from 'fs'; import path from 'path'; import mod from 'node:module'; import crypto from 'crypto';
process.removeAllListeners('warning');
const P = path.resolve(process.argv[2] || '.');
const src = path.join(P, 'src'), web = path.join(P, 'web');
fs.mkdirSync(web, { recursive: true });
// v17.4 guard: the kit's example cast must never end up in a video (outfits come from the story, docs/characters.md)
{
  const c = path.join(src, 'outfits.ts'), ref = path.join(P, '.example-cast.sha'), norm = (t) => crypto.createHash('sha1').update(t.replace(/EXAMPLE_CAST\s*=\s*(true|false)/g, 'EXAMPLE_CAST = X')).digest('hex');
  if (fs.existsSync(c)) {
    const t = fs.readFileSync(c, 'utf8'), flagged = /EXAMPLE_CAST\s*=\s*true/.test(t);
    if (flagged && !fs.existsSync(ref)) fs.writeFileSync(ref, norm(t));   // first build of a fresh project (setup.sh): remember the shipped example cast
    if (!process.env.ALLOW_EXAMPLE_CAST) {
      if (flagged) { console.error("STOP: src/outfits.ts is still the kit's EXAMPLE cast (EXAMPLE_CAST = true), so its outfits would end up in the video. Outfits must come from the story: write the cast table in work/PLAN.md, choose and dress every character (docs/characters.md), rewrite src/outfits.ts, then set EXAMPLE_CAST = false. (Kit tests only: ALLOW_EXAMPLE_CAST=1.)"); process.exit(1); }
      if (fs.existsSync(ref) && fs.readFileSync(ref, 'utf8').trim() === norm(t)) { console.error("STOP: src/outfits.ts is unchanged from the kit's EXAMPLE cast (only the EXAMPLE_CAST flag was flipped), so its outfits would end up in the video. Choose and dress the characters from the story (work/PLAN.md cast table, docs/characters.md) and write them into src/outfits.ts. (Kit tests only: ALLOW_EXAMPLE_CAST=1.)"); process.exit(1); }
    }
  }
}
let n = 0;
const files = fs.readdirSync(src).filter((f) => f.endsWith('.ts'));
// type-only exports (export type X / export interface X): the stripper keeps them in import lists, the browser would reject them
const TYPES = new Set();
for (const f of files) for (const m of fs.readFileSync(path.join(src, f), 'utf8').matchAll(/export\s+(?:type|interface)\s+(\w+)/g)) TYPES.add(m[1]);
const dropTypeImports = (code) => code.replace(/import\s*\{([^}]*)\}\s*from\s*(["'][^"']+["']);?/g, (m, list, from) => {
  const keep = list.split(',').map((x) => x.trim()).filter((x) => x && !TYPES.has(x.split(/\s+as\s+/)[0].trim()));
  return keep.length ? `import { ${keep.join(', ')} } from ${from};` : '';
});
for (const f of files) {
  let js = dropTypeImports(mod.stripTypeScriptTypes(fs.readFileSync(path.join(src, f), 'utf8'), { mode: 'transform' }));
  js = js.replace(/(from\s+)(["'])(\.{1,2}\/[^"']+?)\2/g, (m, a, q, p) => (/\.m?js$/.test(p) ? m : `${a}${q}${p}.js${q}`));
  fs.writeFileSync(path.join(web, f.replace(/\.ts$/, '.js')), js); n++;
}
console.log(`built ${n} modules -> ${web}`);
