import * as T from 'three';
import {GLTFExporter} from '/GLTFExporter.js';
const W = innerWidth, H = innerHeight;
const gl = new T.WebGLRenderer({antialias: true, alpha: true});
gl.setSize(W, H);
gl.shadowMap.enabled = true;
const out = Object.assign(document.createElement('canvas'), {width: W, height: H});
const ctx = out.getContext('2d');
const ramp = new T.DataTexture(new Uint8Array([110, 180, 255]), 3, 1, T.RedFormat);
ramp.needsUpdate = true;
const toon = color => new T.MeshToonMaterial({color, gradientMap: ramp});
const ink = new T.MeshBasicMaterial({color: '#2a1d33', side: T.BackSide});

function part(group, geo, color, x, y, z, line = true) {
  const m = new T.Mesh(geo, toon(color));
  m.position.set(x, y, z);
  m.castShadow = line; m.receiveShadow = true;
  if (line) { const o = new T.Mesh(geo, ink); o.scale.setScalar(1.04); m.add(o); }
  group.add(m);
  return m;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n);

const props = {
  tree(g, c = '#4f9d5d') { part(g, cyl(.15, .22, 1.2), '#7a4b32', 0, .6, 0); part(g, new T.IcosahedronGeometry(.8, 1), c, 0, 1.7, 0); },
  house(g, c = '#e8c59a') { part(g, box(2, 1.6, 2), c, 0, .8, 0); part(g, new T.ConeGeometry(1.7, 1.1, 4), '#b5473a', 0, 2.15, 0).rotation.y = Math.PI / 4; part(g, box(.5, .9, .05), '#5a3626', 0, .45, 1.02); },
  tower(g, c = '#c9c3d6') { part(g, cyl(.9, 1, 4), c, 0, 2, 0); part(g, new T.ConeGeometry(1.2, 1.6, 12), '#4b5fa8', 0, 4.8, 0); },
  mesa(g, c = '#c9603c') { ['#8f3d3a', c, '#e08a4f'].forEach((k, i) => part(g, cyl(3 - i * .35, 3.3 - i * .35, 1.2, 7), k, 0, .6 + i * 1.2, 0)); },
  rock(g, c = '#8d8794') { part(g, new T.DodecahedronGeometry(.6), c, 0, .35, 0); },
  track(g) { for (let z = -40; z < 12; z += .8) part(g, box(2.2, .1, .3), '#6b432f', 0, .05, z, false); for (const x of [-.7, .7]) part(g, box(.1, .12, 52), '#555b6e', x, .15, -14, false); },
  water(g, c = '#3b8fd0') { part(g, box(30, .04, 30), c, 0, .02, 0, false); },
};

function canvasTexture(w, h, draw) {
  const c = Object.assign(document.createElement('canvas'), {width: w, height: h});
  draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function sign(text) {
  const map = canvasTexture(1024, 256, c => {
    c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 1024, 256);
    c.lineWidth = 20; c.strokeStyle = '#2a1d33'; c.strokeRect(0, 0, 1024, 256);
    c.fillStyle = '#8c2f39'; c.font = 'bold 96px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, 512, 128, 960);
  });
  return new T.Mesh(new T.PlaneGeometry(4, 1), new T.MeshBasicMaterial({map}));
}

// Seeded clouds and ground cover, so every render is identical.
function decorate(scene, ground, clouds, wet) {
  let n = 7;
  const rand = (a, b) => a + (b - a) * ((n = n * 16807 % 2147483647) / 2147483647);
  const puff = new T.IcosahedronGeometry(1, 2), white = new T.MeshBasicMaterial({color: clouds, fog: false});
  for (let i = 0; i < 9; i++) {
    const g = new T.Group(); g.position.set(rand(-35, 35), rand(10, 28), rand(-75, -55));
    for (let j = 0; j < 6; j++) { const m = new T.Mesh(puff, white); m.position.set(j * 1.4 - 3.5, rand(-.3, .6), rand(-1, 1)); m.scale.set(rand(1.2, 2.2), rand(.7, 1.4), 1); g.add(m); }
    scene.add(g);
  }
  const base = new T.Color(ground), dummy = new T.Object3D();
  for (const [geo, shade, count, size] of [[new T.ConeGeometry(.07, .3, 4), -.12, 1400, 1], [new T.DodecahedronGeometry(.09), .1, 600, .8]]) {
    const mesh = new T.InstancedMesh(geo, toon(base.clone().offsetHSL(0, 0, shade)), count);
    for (let i = 0; i < count; i++) {
      const side = rand(0, 1) < .5 ? -1 : 1;
      dummy.position.set(side * rand(1.4, 18), .08, rand(-30, 10));
      const drowned = wet.some(w => Math.abs(dummy.position.x - w.at[0]) < 15 * (w.scale ?? 1) && Math.abs(dummy.position.z - w.at[2]) < 15 * (w.scale ?? 1)); dummy.rotation.y = rand(0, 6); dummy.scale.setScalar(drowned ? 0 : rand(.5, 1.5) * size); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.receiveShadow = true; scene.add(mesh);
  }
}

function build(shot) {
  const scene = new T.Scene();
  const [top, low] = shot.sky ?? ['#4a90e2', '#cfe8ff'];
  scene.background = canvasTexture(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(.6, low); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  scene.fog = new T.Fog(low, 25, 70);
  const sun = new T.DirectionalLight('#fff0d8', 2.2); sun.position.set(4, 8, 5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -25, right: 25, top: 25, bottom: -25, far: 60});
  scene.add(sun, new T.HemisphereLight('#bcd4ff', '#6b4a3a', 1));
  part(scene, box(200, .2, 200), shot.ground ?? '#d99a5b', 0, -.1, 0, false);
  decorate(scene, shot.ground ?? '#d99a5b', shot.clouds ?? '#ffffff', (shot.props ?? []).filter(p => p.type === 'water'));
  for (const p of shot.props ?? []) {
    if (!props[p.type]) throw new Error(`Unknown prop type: ${p.type}`);
    const g = new T.Group(); props[p.type](g, p.color);
    g.position.set(...p.at); g.scale.setScalar(p.scale ?? 1); scene.add(g);
  }
  for (const d of shot.signs ?? []) { const m = sign(d.text); m.position.set(...d.at); scene.add(m); }
  return {...shot, scene};
}

const shapes = {
  box: s => box(...s), sphere: s => new T.IcosahedronGeometry(s[0], 2), cylinder: s => cyl(...s),
  cone: s => new T.ConeGeometry(...s), torus: s => new T.TorusGeometry(...s),
};

// Custom objects from the scene file become prop types.
function register(name, parts) {
  props[name] = (g, tint) => {
    for (const d of parts) {
      if (!shapes[d.shape]) throw new Error(`Unknown shape: ${d.shape}`);
      const geo = shapes[d.shape](d.size), {count = 1, step = [0, 0, 0]} = d.repeat ?? {};
      for (let i = 0; i < count; i++) {
        const [x, y, z] = (d.at ?? [0, 0, 0]).map((v, k) => v + step[k] * i);
        part(g, geo, d.color ?? tint ?? '#cccccc', x, y, z).rotation.set(...(d.rot ?? [0, 0, 0]).map(T.MathUtils.degToRad));
      }
    }
  };
}

let shots, fade;
window.setup = data => {
  for (const [name, parts] of Object.entries(data.objects ?? {})) register(name, parts);
  shots = data.shots.map(build); fade = data.fade ?? .4;
  let start = 0;
  for (const s of shots) { s.start = start; start += s.seconds; }
  return start;
};

function draw(s, local, alpha) {
  const k = Math.min(1, local / s.seconds), e = k * k * (3 - 2 * k);
  const cam = new T.PerspectiveCamera(s.camera.fov ?? 50, W / H, .1, 200);
  cam.position.fromArray(s.camera.from).lerp(new T.Vector3(...(s.camera.to ?? s.camera.from)), e);
  cam.lookAt(...s.camera.look);
  gl.render(s.scene, cam);
  ctx.globalAlpha = alpha; ctx.drawImage(gl.domElement, 0, 0); ctx.globalAlpha = 1;
}

window.frame = (t, type = 'image/jpeg') => {
  const i = shots.findLastIndex(s => t >= s.start), s = shots[i], local = t - s.start;
  const mix = i > 0 && local < fade ? local / fade : 1;
  if (mix < 1) draw(shots[i - 1], shots[i - 1].seconds, 1);
  draw(s, local, mix);
  return out.toDataURL(type, .94);
};
// One prop alone on a transparent background, framed to fit.
window.prop = type => {
  const scene = new T.Scene(), g = new T.Group();
  const sun = new T.DirectionalLight('#fff0d8', 2.2); sun.position.set(4, 8, 5);
  props[type](g);
  scene.add(g, sun, new T.HemisphereLight('#bcd4ff', '#6b4a3a', 1));
  const ball = new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere());
  const cam = new T.PerspectiveCamera(30, W / H, .1, 200);
  const half = Math.atan(Math.tan(Math.PI / 12) * Math.min(1, W / H));
  cam.position.set(0, .25, 1).normalize().multiplyScalar(ball.radius / Math.sin(half)).add(ball.center);
  cam.lookAt(ball.center);
  gl.render(scene, cam);
  return gl.domElement.toDataURL('image/png');
};
// One prop as a binary glTF. Outlines are a render trick, so they are left out.
window.glb = async type => {
  const g = new T.Group(); g.name = type; props[type](g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.children = [];
    m.material = new T.MeshStandardMaterial({color: m.material.color, roughness: 1, metalness: 0});
  });
  const bytes = new Uint8Array(await new GLTFExporter().parseAsync(g, {binary: true}));
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
};
window.ready = true;
