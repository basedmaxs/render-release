import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {chromium} from 'playwright';

const file = process.argv[2] ?? 'scenes/example.json';
const data = JSON.parse(await readFile(file, 'utf8'));
const [width, height] = data.size ?? [720, 1280];
const fps = data.fps ?? 30;
const local = path => readFile(new URL(path, import.meta.url));

const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport: {width, height}});
  page.on('pageerror', e => console.error(e.message));
  await page.route('http://app/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/three.js"}}</script><script type="module" src="/engine.js"></script>'});
    const source = {
      '/three.js': './node_modules/three/build/three.module.js',
      '/GLTFExporter.js': './node_modules/three/examples/jsm/exporters/GLTFExporter.js',
    }[path] ?? './engine.js';
    return route.fulfill({contentType: 'text/javascript', body: await local(source)});
  });
  await page.goto('http://app/');
  await page.waitForFunction(() => window.ready);
  const seconds = await page.evaluate(d => window.setup(d), data);

  await mkdir('output/props', {recursive: true});
  const save = (path, url) => writeFile(path, Buffer.from(url.split(',')[1], 'base64'));
  let start = 0;
  for (const [i, shot] of data.shots.entries()) {
    await save(`output/world_${i + 1}.png`, await page.evaluate(t => window.frame(t, 'image/png'), start + shot.seconds / 2));
    start += shot.seconds;
  }
  const custom = Object.keys(data.objects ?? {}).filter(n => /^[\w-]+$/.test(n));
  for (const type of ['tree', 'house', 'tower', 'mesa', 'rock', ...custom]) {
    await save(`output/props/${type}.png`, await page.evaluate(t => window.prop(t), type));
    await writeFile(`output/props/${type}.glb`, Buffer.from(await page.evaluate(t => window.glb(t), type), 'base64'));
  }
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', 'output/video.mp4'], {stdio: ['pipe', 'inherit', 'inherit']});
  const done = once(ffmpeg, 'close');
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    const url = await page.evaluate(t => window.frame(t), i / fps);
    if (!ffmpeg.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await once(ffmpeg.stdin, 'drain');
  }
  ffmpeg.stdin.end();
  const [code] = await done;
  if (code) throw new Error(`ffmpeg exited with ${code}`);
  console.log('output/: video.mp4, world_*.png, props/*.png, props/*.glb');
} finally {
  await browser.close();
}
