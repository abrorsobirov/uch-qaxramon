import * as T from './vendor/three.module.min.js';
import { EXRLoader } from './vendor/EXRLoader.js';

/* Realistik dasturxon: hamma narsa MeshPhysicalMaterial. Teksturalar tools/bake.py bilan yasalgan. */
export const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const P = o => new T.MeshPhysicalMaterial(o);
export const wave = (x, y, z) => Math.sin(x * 1.9 + z * 1.3) * .5 + Math.sin(y * 2.7 - x * 1.1 + 1.7) * .3 + Math.sin(z * 4.1 + y * 2.2 + .6) * .2;

export async function loadEnvironment(renderer) {
  const { default: uri } = await import('./hdri/apartment.exr.js');
  const raw = atob(uri.slice(uri.indexOf(',') + 1)), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const d = new EXRLoader().parse(bytes.buffer);
  // xona yorug'ligini iliqlashtirish: ko'k tus qolmasin
  if (d.type === T.HalfFloatType) { const { fromHalfFloat: f, toHalfFloat: h } = T.DataUtils, a = d.data, s = d.format === T.RGBAFormat ? 4 : 3; for (let i = 0; i < a.length; i += s) { const l = (f(a[i]) + f(a[i + 1]) + f(a[i + 2])) / 3; a[i] = h((f(a[i]) * .5 + l * .5) * 1.12); a[i + 1] = h((f(a[i + 1]) * .5 + l * .5) * .95); a[i + 2] = h((f(a[i + 2]) * .5 + l * .5) * .72); } }
  const t = new T.DataTexture(d.data, d.width, d.height, d.format, d.type);
  t.colorSpace = d.colorSpace || T.LinearSRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.flipY = false; t.needsUpdate = true;
  const pm = new T.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose();
  return env;
}

export async function loadMaterials(small, aniso) {
  const dir = new URL(`./tex/${small ? 512 : 1024}/`, import.meta.url), L = new T.TextureLoader();
  const tex = async (n, srgb) => { const t = await L.loadAsync(new URL(n + '.webp', dir).href); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const set = async n => { const [map, normalMap, roughnessMap] = await Promise.all([tex(n + '_c', true), tex(n + '_n'), tex(n + '_r')]); return { map, normalMap, roughnessMap }; };
  const [mis, wood, meat, sauce, bread, glaze] = await Promise.all([...['mis', 'yogoch', 'gosht', 'sous', 'non'].map(set), tex('sir_n')]);
  const N = v => new T.Vector2(v, v);
  for (const k of ['map', 'normalMap']) wood[k].repeat.set(.12, .24);
  wood.roughnessMap.repeat.set(.085, .13); // yog' dog'lari tola bilan bir xil takrorlanmasin
  return {
    copper: P({ ...mis, metalness: 1, roughness: 1, normalScale: N(.85), side: T.DoubleSide, envMapIntensity: 1.25 }),
    wood: P({ ...wood, roughness: 1, normalScale: N(1.1), envMapIntensity: .8 }),
    meat: P({ ...meat, roughness: 1, normalScale: N(1.1), clearcoat: .5, clearcoatRoughness: .3, sheen: .25, sheenColor: '#ff7a4a', sheenRoughness: .5 }),
    sauce: P({ ...sauce, roughness: 1, normalScale: N(.7), clearcoat: .9, clearcoatRoughness: .12 }),
    bread: P({ ...bread, roughness: 1, normalScale: N(1.2) }),
    ceramic: (color, map) => P({ color, map: map || null, roughness: .42, normalMap: glaze, normalScale: N(.35), clearcoat: 1, clearcoatRoughness: .05, clearcoatNormalMap: glaze, clearcoatNormalScale: N(.16), side: T.DoubleSide }),
    seed: P({ color: '#14100e', roughness: .5 })
  };
}

export const planar = (g, k) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * k + .5, p.getZ(i) * k + .5); return g; };
export const warp = (g, fn) => { const p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const lathe = (pts, seg = 96, n = 60) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(n), seg);
export const many = (g, m, n, put) => { const o = new T.InstancedMesh(g, m, n), d = new T.Object3D(); o.castShadow = o.receiveShadow = true; for (let i = 0; i < n; i++) { d.scale.setScalar(1); d.rotation.set(0, 0, 0); put(d, i); d.updateMatrix(); o.setMatrixAt(i, d.matrix); } return o; };
// lathe tikuvida normal uzilmasin
export const seam = (g, seg) => { const n = g.attributes.normal, rows = n.count / (seg + 1); for (let j = 0; j < rows; j++) { const x = (n.getX(j) + n.getX(seg * rows + j)) / 2, y = (n.getY(j) + n.getY(seg * rows + j)) / 2, z = (n.getZ(j) + n.getZ(seg * rows + j)) / 2, l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(seg * rows + j, x / l, y / l, z / l); } return g; };

export const chunk = (r, seed) => {
  const q = rng(seed * 137 + 11), k = q() * 20, g = new T.SphereGeometry(r, 40, 28);
  warp(g, v => {
    // qo'lda to'g'ralgan bo'lak: yumaloq emas, yonlari tekisroq
    const l = v.length(), f = Math.pow(Math.abs(v.x / l) ** 3.4 + Math.abs(v.y / l) ** 3.4 + Math.abs(v.z / l) ** 3.4, -1 / 3.4);
    v.multiplyScalar(f * .82 * (1 + .15 * wave(v.x / r * 1.6 + k, v.y / r * 1.6, v.z / r * 1.6) + .035 * wave(v.x / r * 6, v.y / r * 6 + k, v.z / r * 6))); v.x *= 1.22; v.y *= .84;
  });
  return seam(g, 0 + 40);
};

export function copperTray(M) {
  const g = new T.Group(), seg = 160;
  const body = lathe([[0, .05], [.9, .05], [1.12, .08], [1.27, .22], [1.36, .3], [1.52, .34], [1.6, .36], [1.63, .33], [1.6, .3], [1.5, .29], [1.36, .24], [1.26, .12], [1.14, .02], [.9, 0], [0, 0]], seg, 90);
  warp(body, v => { const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x), e = T.MathUtils.smoothstep(r, 1.3, 1.6); const s = 1 + e * .022 * Math.cos(a * 24); v.x *= s; v.z *= s; v.y += e * .012 * Math.sin(a * 3 + 1) + .006 * wave(v.x * 3, 0, v.z * 3); });
  g.add(mesh(seam(planar(body, .3), seg), M.copper));
  g.add(many(new T.SphereGeometry(.026, 14, 10), M.copper, 72, (d, i) => { const a = i / 72 * Math.PI * 2; d.position.set(Math.cos(a) * 1.44, .325, Math.sin(a) * 1.44); d.scale.set(1, .7, 1); }));
  const pool = new T.RingGeometry(0, 1.22, 96, 20); pool.rotateX(-Math.PI / 2);
  warp(pool, v => { const r = Math.hypot(v.x, v.z); v.y = .185 + .016 * wave(v.x * 5, 1, v.z * 5) - (r > 1.17 ? .02 : 0); });
  g.add(mesh(planar(pool, .42), M.sauce));
  const q = rng(41), put = [[0, 0, .3], [.38, .1, .27], [-.36, .14, .28], [.08, .42, .26], [-.05, -.4, .27], [.46, -.32, .25], [-.44, -.28, .26], [.44, .52, .24], [-.42, .55, .25], [.82, .06, .24], [-.82, -.02, .25], [.16, -.8, .24], [-.74, .42, .2], [.78, .44, .2], [-.28, -.78, .2], [.02, .84, .22]];
  put.forEach(([x, z, r], i) => { const o = mesh(chunk(r, i + 2), M.meat, x, .27 + (i < 7 ? .09 : 0), z); o.rotation.set((q() - .5) * .7, q() * 6.28, (q() - .5) * .7); g.add(o); });
  [[.2, .16, .22], [-.16, -.12, .2]].forEach(([x, z, r], i) => { const o = mesh(chunk(r, i + 40), M.meat, x, .58, z); o.rotation.set(.3, i * 2 + 1, .2); g.add(o); });
  const onion = P({ color: '#f6e3ea', roughness: .28, clearcoat: .6, clearcoatRoughness: .2, transmission: 0 }), onionEdge = P({ color: '#93405c', roughness: .3, clearcoat: .6 });
  [[.5, .62, .28, .13], [-.12, .74, .02, .12], [-.58, .52, -.5, .12], [.66, .5, -.12, .1], [-.18, .64, .5, .11], [.24, .7, -.3, .1]].forEach(([x, y, z, r], i) => { [[r, .018, onionEdge], [r * .84, .015, onion]].forEach(([R, t, m]) => { const o = mesh(new T.TorusGeometry(R, t, 10, 44), m, x, y, z); o.rotation.set(Math.PI / 2 + (q() - .5) * .8 * (R === r ? 1 : 1), (i % 3 - 1) * .3, 0); g.add(o); }); });
  const leaf = new T.SphereGeometry(.05, 10, 6); leaf.scale(1.4, .12, .7);
  ['#3f8a24', '#6bb03a'].forEach((c, k) => g.add(many(leaf, P({ color: c, roughness: .5, clearcoat: .25, sheen: .4, sheenColor: '#d8ff9a' }), 34, d => { const a = q() * 6.28, r = Math.sqrt(q()) * 1.05; d.position.set(Math.cos(a) * r, .22 + Math.max(0, .5 - r * .42) + q() * .05, Math.sin(a) * r); d.rotation.set((q() - .5) * .9, q() * 6.28, (q() - .5) * .9); d.scale.setScalar(.55 + q() * .6); })));
  return g;
}

export function bowl(M, bandTex, kind) {
  const g = new T.Group(), seg = 112;
  const wall = lathe([[0, .03], [.2, .03], [.23, 0], [.27, 0], [.29, .06], [.46, .17], [.6, .36], [.66, .55], [.665, .585], [.64, .58], [.625, .53], [.56, .36], [.42, .2], [.2, .12], [0, .11]], seg, 80);
  warp(wall, v => { const a = Math.atan2(v.z, v.x), h = T.MathUtils.smoothstep(v.y, .1, .58), w = 1 + h * (.012 * Math.sin(a * 2 + 1) + .008 * Math.sin(a * 5) + .004 * Math.sin(a * 11 + 2)); v.x *= w; v.z *= w; v.y += h * (.012 * Math.sin(a * 3 + .5) + .007 * Math.sin(a * 7)); });
  g.add(mesh(seam(wall, seg), M.ceramic('#ffffff', bandTex)));
  const top = new T.CircleGeometry(.6, 72); top.rotateX(-Math.PI / 2);
  const q = rng(kind === 'sous' ? 5 : 17);
  if (kind === 'sous') { warp(top, v => { v.y = .445 + .008 * wave(v.x * 9, 0, v.z * 9); }); g.add(mesh(planar(top, .8), M.sauce)); }
  else {
    warp(top, v => { v.y = .445; }); g.add(mesh(top, P({ color: '#d98a1f', roughness: .14, clearcoat: 1, clearcoatRoughness: .03 })));
    const oil = P({ color: '#ffc64a', roughness: .08, clearcoat: 1, clearcoatRoughness: .03 }); g.add(many(new T.SphereGeometry(1, 18, 10), oil, 30, d => { const a = q() * 6.28, r = Math.sqrt(q()) * .5, s = .012 + q() * .032; d.position.set(Math.cos(a) * r, .446, Math.sin(a) * r); d.scale.set(s, s * .16, s); }));
    [[.12, .1, .15], [-.2, -.1, .13]].forEach(([x, z, r], i) => { const o = mesh(chunk(r, 60 + i), M.meat, x, .45, z); o.rotation.y = i * 2; g.add(o); });
    [[-.12, .26], [.27, -.18], [.02, -.32]].forEach(([x, z], i) => { const o = mesh(new T.CylinderGeometry(.085, .085, .05, 32), P({ color: '#ef6c12', roughness: .32, clearcoat: .6, clearcoatRoughness: .15 }), x, .455, z); o.rotation.set(.12, i, .1); g.add(o); });
  }
  const leaf = new T.SphereGeometry(.03, 8, 6); leaf.scale(1.4, .14, .7);
  g.add(many(leaf, P({ color: '#4d9a2a', roughness: .5, clearcoat: .3 }), 22, d => { const a = q() * 6.28, r = Math.sqrt(q()) * .46; d.position.set(Math.cos(a) * r, .462, Math.sin(a) * r); d.rotation.y = q() * 6; }));
  return g;
}

export function bread(M, seed = 1) {
  const g = new T.Group(), seg = 120, R = .8, q = rng(seed * 71 + 3);
  // yuza balandligi: o'rtasi yupqa, cheti ko'tarilgan
  const top = r => .07 + .2 * Math.exp(-(((r - .74) / .17) ** 2));
  const pts = []; for (let i = 0; i <= 26; i++) { const r = i / 26 * .93; pts.push([r * R, top(r) * R]); } pts.push([R, .12 * R], [.96 * R, .03 * R], [.8 * R, 0], [0, 0]);
  const geo = lathe(pts, seg, 100);
  const bump = (x, z) => 1 + .025 * wave(x * 3 + seed, 0, z * 3) + .012 * wave(x * 11, seed, z * 11);
  warp(geo, v => { const b = bump(v.x, v.z); v.x *= b; v.z *= b; v.y *= 1 + .16 * wave(v.x * 5 + seed * 3, 0, v.z * 5); });
  g.add(mesh(seam(planar(geo, .5 / R * .97), seg), M.bread));
  const seedGeo = new T.SphereGeometry(.0105, 8, 6); seedGeo.scale(1.7, .8, 1);
  g.add(many(seedGeo, M.seed, 210, d => { const a = q() * 6.28, r = q() < .75 ? Math.sqrt(q()) * .56 : .56 + q() * .3; const x = Math.cos(a) * r * R, z = Math.sin(a) * r * R; d.position.set(x, top(r) * R * (1 + .16 * wave(x * 5 + seed * 3, 0, z * 5)) + .006, z); d.rotation.y = q() * 6.28; }));
  return g;
}
