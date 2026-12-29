import * as T from './vendor/three.module.min.js';
import { loadEnvironment, loadMaterials, copperTray, bowl, bread, chunk } from './food.js';
import { filmLook, restaurant, brazier, backdrop } from './world.js';

/* 3D sahna: uch qahramon dasturxon ortida turadi, sahifa surilganda kamera ulardan biriga uchib boradi. */
const KEYS = ['zamin', 'istanbul', 'mashriq'];
const css = n => new T.Color(getComputedStyle(document.documentElement).getPropertyValue(n).trim());
// har bir dunyoning chirog'i: [asosiy rang, kuch, muhit burilishi]
const MOOD = [['#ffd0a0', 3.3, 2.2], ['#ffc07a', 3.4, 2.7], ['#ffa066', 3.6, 1.6], ['#ffd58c', 3.3, 3.2]].map(([c, i, a]) => ({ c: new T.Color(c), i, a }));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const V = (x, y, z) => new T.Vector3(x, y, z);

const loadTex = (svg, w, h) => new Promise((ok, no) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    ok(t);
  };
  img.onerror = no;
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});

const mat = (color, roughness = .55, extra = {}) => new T.MeshPhysicalMaterial({ color, roughness, ...extra });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 32, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const tube = (pts, r, m, seg = 24) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, 14), m);
// uchlari ingichkalashadigan "loy" chiziq: mo'ylov va qosh uchun
const taper = (pts, r, m, n = 40) => {
  const c = new T.CatmullRomCurve3(pts);
  return scatter(new T.SphereGeometry(1, 14, 10), m, n + 1, (d, i) => { const t = i / n; d.position.copy(c.getPoint(t)); d.scale.setScalar(r * (.28 + .72 * Math.sin(Math.PI * (.12 + t * .84)))); });
};
const scatter = (geo, m, n, place) => {
  const o = new T.InstancedMesh(geo, m, n), d = new T.Object3D(); o.castShadow = o.receiveShadow = true;
  for (let i = 0; i < n; i++) { d.scale.set(1, 1, 1); place(d, i); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }
  return o;
};
let M; // realistik materiallar (food.js)
const lump = (r, seed, color) => mesh(chunk(r, seed), color[1] > '9' ? mat(color, .5, { clearcoat: .35, clearcoatRoughness: .3 }) : M.meat);
const herbs = (r, n, R, y) => scatter(new T.BoxGeometry(.045, .008, .018), mat('#4f9a2c', .7), n, d => { const a = r() * 6.28, s = Math.sqrt(r()) * R; d.position.set(Math.cos(a) * s, y(s), Math.sin(a) * s); d.rotation.set(r(), r() * 6, r()); });

function buildDish(kind, tex) {
  const g = new T.Group(), r = rng(kind.length * 77 + 5), glaze = M.ceramic('#f3e6d0');
  const top = M.ceramic('#ffffff', tex);
  g.add(mesh(new T.CylinderGeometry(1, .74, .12, 72), [glaze, top, glaze]));
  const rim = mesh(new T.TorusGeometry(.985, .032, 14, 90), glaze, 0, .055, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  if (kind === 'palov') {
    const h = s => .058 + .288 * Math.sqrt(Math.max(0, 1 - (s / .725) ** 2));
    const base = ball(.72, mat('#d98f22', .7), 0, .05, 0, 1, .4, 1); g.add(base);
    const cols = ['#ffd978', '#f3b541', '#ffe9b0', '#eaa52e'];
    cols.forEach(c => g.add(scatter(new T.CapsuleGeometry(.0135, .058, 3, 6), mat(c, .45), 430, d => {
      const a = r() * 6.28, s = Math.sqrt(r()) * .73; d.position.set(Math.cos(a) * s, h(s) - .005 + r() * .02, Math.sin(a) * s); d.rotation.set(1.57 + (r() - .5) * .9, r() * 6.28, r() * 6.28);
    })));
    ['#ee640d', '#ff9a1f'].forEach(c => g.add(scatter(new T.BoxGeometry(.17, .026, .03), mat(c, .4), 46, d => { const a = r() * 6.28, s = Math.sqrt(r()) * .68; d.position.set(Math.cos(a) * s, h(s) + .025, Math.sin(a) * s); d.rotation.set((r() - .5) * .6, r() * 6.28, (r() - .5) * .6); })));
    g.add(scatter(new T.SphereGeometry(.034, 10, 8), mat('#f6dc93', .5), 24, d => { const a = r() * 6.28, s = Math.sqrt(r()) * .66; d.position.set(Math.cos(a) * s, h(s) + .025, Math.sin(a) * s); }));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, s = i ? .1 + i * .032 : 0, o = lump(.115 + r() * .03, i * 31 + 3, i % 2 ? '#7a3216' : '#5f2410'); o.position.set(Math.cos(a) * s - .06, h(s) + .06, Math.sin(a) * s + .03); o.rotation.y = r() * 6; g.add(o); }
    const gar = new T.Group(); for (let i = 0; i < 8; i++) gar.add(ball(.07, mat('#fff3dc', .4), Math.cos(i * .785) * .065, 0, Math.sin(i * .785) * .065, .8, 1.15, .8));
    gar.add(mesh(new T.ConeGeometry(.035, .1, 10), mat('#d9b27d'), 0, .1, 0)); gar.position.set(.42, h(.46) + .05, -.28); g.add(gar);
  } else if (kind === 'kabob') {
    g.add(ball(.64, mat('#f2cf92', .85), 0, .06, .04, 1, .1, .82));
    const G = new T.Group(); G.rotation.y = .42; g.add(G);
    [-.3, 0, .3].forEach((z, k) => {
      const s = mesh(new T.CylinderGeometry(.014, .014, 2.04, 8), mat('#cfd4d8', .25, { metalness: .8 }), 0, .2, z); s.rotation.z = Math.PI / 2; G.add(s);
      for (let i = 0; i < 9; i++) { const o = ball(.118, M.meat, -.56 + i * .14, .2, z, .86, 1, 1.02); G.add(o); if (i < 8) { const c = mesh(new T.TorusGeometry(.104, .014, 8, 20), mat('#3b1307', .6), -.49 + i * .14, .2, z); c.rotation.y = Math.PI / 2; G.add(c); } }
    });
    [[-.5, .5], [.55, -.46], [.68, -.2]].forEach(([x, z]) => { g.add(mesh(new T.CylinderGeometry(.13, .13, .06, 28), mat('#dd2a1c', .3), x, .12, z)); g.add(mesh(new T.CylinderGeometry(.1, .1, .062, 28), mat('#f4674b', .35), x, .122, z)); });
    for (let i = 0; i < 6; i++) { const o = mesh(new T.TorusGeometry(.1 + i * .008, .012, 8, 28), mat('#9a4058', .35), .34 + r() * .2, .13 + i * .01, .5 + r() * .08); o.rotation.x = 1.4 + r() * .3; g.add(o); }
    g.add(herbs(r, 60, .62, () => .13));
  } else {
    g.add(mesh(new T.CylinderGeometry(.74, .7, .06, 60), mat('#d47c17', .14, { clearcoat: 1, clearcoatRoughness: .04 }), 0, .07, 0));
    g.add(scatter(new T.CylinderGeometry(1, 1, .006, 20), mat('#ffc94d', .08, { transparent: true, opacity: .75 }), 44, d => { const a = r() * 6.28, s = Math.sqrt(r()) * .66; d.position.set(Math.cos(a) * s, .102, Math.sin(a) * s); const k = .018 + r() * .05; d.scale.set(k, 1, k); }));
    [[-.34, -.24], [.28, .34], [-.34, .3], [.05, -.42]].forEach(([x, z], i) => { const o = lump(.15, i * 17 + 9, '#f7dd8c'); o.position.set(x, .13, z); g.add(o); });
    [[.36, -.2], [-.02, .5], [.5, .1], [-.56, .04]].forEach(([x, z]) => { const o = mesh(new T.CylinderGeometry(.1, .1, .07, 26), mat('#f06f13', .35), x, .13, z), q = mesh(new T.CylinderGeometry(.05, .05, .074, 20), mat('#ffa13f', .4), x, .131, z); o.rotation.z = q.rotation.z = .12; g.add(o, q); });
    [[0, 0, .2], [.18, .08, .15], [-.14, .1, .14]].forEach(([x, z, s], i) => { const o = lump(s, i * 13 + 4, '#6d2c14'); o.position.set(x, .17, z); g.add(o); });
    g.add(herbs(r, 90, .66, () => .112));
  }
  return g;
}

function buildTool(kind) {
  const g = new T.Group(), steel = mat('#dfe4e7', .22, { metalness: .75 });
  if (kind === 'six') {
    g.add(mesh(new T.CylinderGeometry(.025, .025, 2.1, 10), steel, 0, .75, 0), mesh(new T.ConeGeometry(.05, .18, 12), steel, 0, 1.88, 0));
    for (let i = 0; i < 5; i++) { if (i % 2) g.add(ball(.16, mat('#e2351f', .25), 0, .55 + i * .27, 0, 1, .82, 1)); else { const o = lump(.19, i * 7 + 2, '#6d2a12'); o.position.y = .55 + i * .27; g.add(o); } }
  } else {
    g.add(mesh(new T.CylinderGeometry(.045, .045, 1.35, 14), steel, 0, .5, 0));
    if (kind === 'kapgir') {
      const d = mesh(new T.CylinderGeometry(.4, .4, .05, 48), steel, 0, 1.5, 0); d.rotation.x = Math.PI / 2; g.add(d);
      const e = mesh(new T.TorusGeometry(.4, .035, 12, 48), steel, 0, 1.5, 0); g.add(e);
      const hole = mat('#5a636a', .8); for (let i = 0; i < 19; i++) { const [a, s] = i ? (i < 7 ? [i * 1.047, .13] : [i * .5236, .27]) : [0, 0]; const h = mesh(new T.CylinderGeometry(.033, .033, .056, 14), hole, Math.cos(a) * s, 1.5 + Math.sin(a) * s, 0); h.rotation.x = Math.PI / 2; g.add(h); }
    } else {
      const b = mesh(new T.SphereGeometry(.4, 36, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2), mat('#dfe4e7', .22, { metalness: .75, side: T.DoubleSide }), 0, 1.55, 0); g.add(b);
      g.add(mesh(new T.CylinderGeometry(.385, .385, .03, 40), mat('#d9851c', .12), 0, 1.53, 0), ball(.08, mat('#ff8f2b', .3), -.1, 1.57, .1), ball(.1, mat('#f7dd8c', .4), .14, 1.57, .08));
    }
  }
  return g;
}

function buildHead(key, L) {
  const g = new T.Group(), skin = mat(L.skin, .55), shade = mat(L.shade, .55), dark = mat('#22110c', .5), white = mat('#f0e2ca', .5);
  g.add(ball(.62, skin, 0, 0, 0, .98, 1.06, .93));
  if (key !== 'mashriq') g.add(ball(.13, shade, -.62, -.02, 0, .7, 1, .8), ball(.13, shade, .62, -.02, 0, .7, 1, .8));
  g.add(ball(.115, shade, 0, -.08, .6, 1, key === 'mashriq' ? .75 : 1.1, .9));
  const pupils = new T.Group();
  [-.22, .22].forEach(x => {
    g.add(ball(.125, mat('#ffffff', .15), x, .1, .5, 1, 1.08, .6));
    pupils.add(ball(.068, mat('#25120c', .1), x, .1, .565, 1, 1, .5), ball(.02, mat('#ffffff', .1, { emissive: '#ffffff' }), x + .025, .13, .605));
  });
  g.add(pupils); g.userData.pupils = pupils;
  const brow = (m, r, y = .3) => { const a = new T.Group(); [-1, 1].forEach(s => a.add(taper([V(s * .38, y - .05, .47), V(s * .24, y + .055, .55), V(s * .1, y + .02, .59)], r, m))); g.add(a); g.userData.brows = a; };
  const smile = (y, z, w = .15) => { const o = mesh(new T.TorusGeometry(w, .032, 12, 30, Math.PI), mat('#a3322a', .4), 0, y, z); o.rotation.z = Math.PI; o.rotation.order = 'YXZ'; o.scale.y = .7; g.add(o); };
  if (key === 'zamin') {
    const fur = mat('#f6f2ea', .9); brow(fur, .06);
    g.add(ball(.56, fur, 0, -.52, .14, .98, 1.02, .82));
    for (let i = 0; i < 13; i++) { const a = Math.PI + i * Math.PI / 12; g.add(ball(.135, fur, Math.cos(a) * .54, -.4 + Math.sin(a) * .7, .2, 1, 1.05, 1)); }
    for (let i = 0; i < 5; i++) g.add(taper([V((i - 2) * .16, -.5, .58 - Math.abs(i - 2) * .05), V((i - 2) * .15 + .03, -.72, .53 - Math.abs(i - 2) * .05), V((i - 2) * .09, -.95, .4)], .06, mat('#ffffff', .85)));
    [-1, 1].forEach(s => g.add(taper([V(0, -.2, .66), V(s * .18, -.24, .68), V(s * .4, -.36, .56)], .1, mat('#ffffff', .85))));
    smile(-.36, .63, .11);
    const cap = mesh(new T.CylinderGeometry(.5, .63, .42, 4, 1), mat('#1d1410', .75), 0, .6, 0); cap.scale.set(1.12, 1, 1.12); cap.rotation.y = Math.PI / 4;
    const round = mesh(new T.CylinderGeometry(.55, .6, .4, 40), mat('#1d1410', .75), 0, .56, 0), top = ball(.55, mat('#1d1410', .75), 0, .74, 0, 1, .28, 1); g.add(round, top);
    const band = mesh(new T.TorusGeometry(.6, .045, 12, 60), white, 0, .38, 0); band.rotation.x = Math.PI / 2; g.add(band);
    for (let i = 0; i < 8; i++) { const a = i * .785, p = new T.Group(); p.add(taper([V(0, -.12, 0), V(.09, .0, .01), V(.05, .12, .01), V(-.04, .1, .01), V(-.02, .03, .01)], .034, white, 30)); p.position.set(Math.sin(a) * .575, .56, Math.cos(a) * .575); p.rotation.y = a; g.add(p); }
  } else if (key === 'istanbul') {
    brow(dark, .075);
    [-1, 1].forEach(s => g.add(taper([V(0, -.24, .63), V(s * .2, -.23, .64), V(s * .42, -.34, .54), V(s * .6, -.24, .42), V(s * .62, -.1, .38)], .125, dark, 60)));
    smile(-.36, .555, .13);
    g.add(mesh(new T.CylinderGeometry(.6, .57, .3, 44), white, 0, .52, 0));
    [[0, .98, 0, .42], [-.36, .84, .1, .32], [.36, .84, .1, .32], [0, .86, .34, .32], [0, .86, -.3, .34], [-.24, .98, .24, .3], [.24, .98, .24, .3]].forEach(([x, y, z, r]) => g.add(ball(r, white, x, y, z)));
  } else {
    const scarf = mat('#8f2a20', .7, { side: T.DoubleSide }), hair = mat('#22110c', .35);
    g.add(ball(.58, hair, 0, .2, -.09, 1.04, 1, .98));
    const hood = mesh(new T.SphereGeometry(.75, 44, 30, 0, 6.2832, 0, 1.9), scarf, 0, .06, -.14); hood.rotation.x = -.52; g.add(hood);
    g.add(ball(.62, scarf, 0, -.5, -.2, 1.15, .95, .8)); 
    const roll = mesh(new T.TorusGeometry(.655, .06, 14, 60, Math.PI), scarf, 0, .08, .14); roll.rotation.x = -.25; g.add(roll);
    for (let i = 0; i < 7; i++) { const a = .42 + i * .383, f = new T.Group(); for (let k = 0; k < 5; k++) f.add(ball(.042, white, Math.cos(k * 1.257) * .056, Math.sin(k * 1.257) * .056, 0, 1, 1, .6)); f.add(ball(.034, mat('#ffb31f', .4), 0, 0, .025)); f.position.set(Math.cos(a) * .67, .07 + Math.sin(a) * .65, .18 - Math.sin(a) * .1); g.add(f); }
    brow(dark, .03, .32);
    [-1, 1].forEach(s => { g.add(taper([V(s * .1, .17, .6), V(s * .22, .24, .585), V(s * .37, .18, .5)], .02, dark)); g.add(ball(.1, mat('#f08a72', .8), s * .37, -.17, .44, 1, .75, .3)); g.add(ball(.06, mat('#ffb31f', .2, { metalness: .5 }), s * .6, -.3, .16)); });
    smile(-.26, .555, .15);
  }
  return g;
}

function buildHero(key, cloth, plateTex) {
  const L = Art.looks[key], g = new T.Group(), s = L.flip ? -1 : 1;
  const wrap = (u, v) => { const t = cloth.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(u, v); t.needsUpdate = true; return mat('#ffffff', .78, { map: t, sheen: .5, sheenRoughness: .45, sheenColor: '#fff0dc' }); };
  const profile = [[0, -4], [1.26, -4], [1.2, -.7], [1.13, .1], [1.05, .7], [.88, 1.15], [.6, 1.42], [.3, 1.56], [0, 1.6]].map(p => new T.Vector2(...p));
  const body = mesh(new T.LatheGeometry(new T.SplineCurve(profile).getPoints(50), 64), wrap(7, 5)); body.scale.z = .78; g.add(body);
  const trim = mat(L.cloth[2], .7);
  g.add(ball(.3, mat(L.shade), 0, 1.58, .02, 1, 1.1, 1));
  [-1, 1].forEach(k => g.add(tube([V(k * .34, 1.6, -.02), V(k * .36, 1.42, .4), V(k * .2, 1.12, .66), V(0, .7, .82)], .075, trim)));
  const arm = new T.Group(); arm.position.set(-s * .84, 1.02, .05); g.add(arm);
  arm.add(tube([V(s * .12, -.02, 0), V(-s * .3, -.12, .12), V(-s * .52, .2, .2), V(-s * .55, .6, .22)], .285, wrap(2, 1.4), 30));
  const cuff = mesh(new T.TorusGeometry(.235, .075, 14, 36), trim, -s * .55, .62, .22); cuff.rotation.x = Math.PI / 2; arm.add(cuff);
  const skin = mat(L.skin); const hand = new T.Group(); hand.position.set(-s * .55, .86, .24); hand.add(ball(.215, skin, 0, 0, 0)); [-.1, -.01, .08].forEach(y => hand.add(ball(.075, skin, .0, y, .17, 1.9, .85, 1))); arm.add(hand);
  const tool = buildTool(L.tool); tool.position.set(-s * .55, .95, .22); arm.add(tool);
  const shield = new T.Group(); shield.position.set(0, .12, 1.16); g.add(shield);
  const dish = buildDish(L.dish, plateTex); dish.rotation.x = Math.PI / 2 - .2; shield.add(dish); shield.userData.dish = dish;
  g.add(tube([V(s * .86, 1.02, .02), V(s * 1.28, .62, .3), V(s * 1.28, .05, .8), V(s * 1.0, -.3, 1.14)], .27, wrap(2, 1.4), 30));
  const c2 = ball(.29, trim, s * 1.02, -.28, 1.12, 1, 1, 1); g.add(c2);
  [0, .13, .26].forEach((d, i) => { const f = mesh(new T.CapsuleGeometry(.068, .24, 6, 14), skin, s * (.84 - i * .02), -.24 - d, 1.36); f.rotation.z = Math.PI / 2 + s * .25; g.add(f); });
  const head = buildHead(key, L); head.position.set(0, 2.2, .1); g.add(head);
  Object.assign(g.userData, { key, arm, head, shield, dish, s, lift: 0, liftTo: 0, spin: 0 });
  g.traverse(o => { o.userData.hero = g; });
  return g;
}

function buildTable(band) {
  const g = new T.Group(), top = -1.1;
  // yumaloq qirrali qalin taxta
  const sh = new T.Shape(), D = 4.9, h = .34, r = .09; sh.moveTo(0, r); sh.quadraticCurveTo(0, 0, r, 0); sh.lineTo(D - r, 0); sh.quadraticCurveTo(D, 0, D, r); sh.lineTo(D, h - r); sh.quadraticCurveTo(D, h, D - r, h); sh.lineTo(r, h); sh.quadraticCurveTo(0, h, 0, h - r);
  const geo = new T.ExtrudeGeometry(sh, { depth: 44, bevelEnabled: false, curveSegments: 8 }); geo.rotateY(-Math.PI / 2); geo.translate(22, top - h, .55);
  const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), Math.abs(n.getZ(i)) > .7 ? p.getY(i) + 5.45 : p.getZ(i));
  g.add(mesh(geo, M.wood));
  const add = (o, x, z, y = 0, ry = 0, k = 1) => { o.position.set(x, top + y, z); o.rotation.y = ry; o.scale.setScalar(k); g.add(o); return o; };
  g.userData.tray = add(copperTray(M), 0, 3.45);
  g.userData.side = [add(bowl(M, band, 'shorva'), -2.45, 3.7, 0, .4, 1.05), add(bowl(M, band, 'sous'), 2.35, 3.95, 0, 2, .92)];
  add(bread(M, 1), -4.15, 3.6, 0, .5, 1.05); const lean = add(bread(M, 2), -3.75, 2.75, .2, 1.4, .95); lean.rotation.x = .16; add(bread(M, 3), 6.5, 3.4, 0, 2.2, 1.08);
  const anor = (r = .3) => { const o = new T.Group(); o.add(ball(r, mat('#b80f28', .36, { clearcoat: .7, clearcoatRoughness: .18 }), 0, r * .92, 0, 1, .92, 1)); for (let i = 0; i < 6; i++) { const c = mesh(new T.ConeGeometry(.04, .14, 8), mat('#c9502c', .6), Math.cos(i * 1.047) * .06, r * 1.86, Math.sin(i * 1.047) * .06); c.rotation.set(Math.sin(i * 1.047) * .45, 0, -Math.cos(i * 1.047) * .45); o.add(c); } return o; };
  add(anor(), -5.7, 3.1); add(anor(.25), -5.25, 3.65); 
  const uzum = new T.Group(), q = rng(23), berry = mat('#4a1626', .3, { clearcoat: .6, clearcoatRoughness: .3, sheen: .5, sheenColor: '#c98a80' }); for (let i = 0; i < 30; i++) uzum.add(ball(.1, berry, (q() - .5) * .8, .09 + q() * .22, (q() - .5) * .46)); add(uzum, 3.35, 4.7, 0, .4);
  const tea = new T.Group(), b = M.ceramic('#8c3a1a'), w = M.ceramic('#f3e6d0'); tea.add(ball(.4, b, 0, .34, 0, 1, .86, 1), ball(.22, w, 0, .63, 0, 1, .4, 1), ball(.06, b, 0, .76, 0), tube([V(.3, .27, 0), V(.53, .33, 0), V(.64, .6, 0)], .066, b), tube([V(-.31, .52, 0), V(-.62, .54, 0), V(-.6, .2, 0), V(-.31, .15, 0)], .046, b)); for (let i = 0; i < 9; i++) { const a = i * .698; tea.add(ball(.055, w, Math.cos(a) * .393, .34, Math.sin(a) * .393, 1, 1.5, 1)); }
  const fire = add(brazier(M, chunk), 4.35, 3.1, 0, -.18); g.userData.fire = fire;
  add(tea, -6.9, 3.2, 0, .5, 1.1);
  return g;
}

export async function start({ canvas, stage, panels, onPick, onHover, onLost }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const small = Math.min(innerWidth, screen.width) < 800;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = filmLook(); renderer.toneMappingExposure = 1.05;
  const clothTex = k => loadTex(Art.textures.cloth(k), 368, 600), px = small ? 512 : 1024;
  const [mats, env, tz, ti, tm, p1, p2, band] = await Promise.all([loadMaterials(small, small ? 4 : 8), loadEnvironment(renderer), ...KEYS.map(clothTex),
    loadTex(Art.textures.plate('#7d3f1b'), px, px), loadTex(Art.textures.plate('#8c2f1c'), px, px), loadTex(Art.textures.band, px, px)]);
  M = mats; await document.fonts.load('60px Dela').catch(() => {});
  const BG = ['--bg', '--bg-2', '--bg', '--bg-2'].map(css);
  const scene = new T.Scene(); scene.background = BG[0].clone();
  scene.environment = env; scene.environmentIntensity = .5; scene.environmentRotation.y = 2.2;

  // iliq asosiy chiroq yondan, yengil kontur orqadan
  const key = new T.DirectionalLight('#ffd3a1', 3.1); key.position.set(-9, 7.5, 6.5); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.radius = small ? 4 : 7; key.shadow.normalBias = .035; key.shadow.bias = -.0004;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -6, near: 1, far: 30 }); scene.add(key);
  const back = new T.DirectionalLight('#ffbe82', 3.2); back.position.set(6, 5, -7); scene.add(back);

  const heroes = [buildHero('zamin', tz, p1), buildHero('istanbul', ti, p1), buildHero('mashriq', tm, p2)];
  const table = buildTable(band); const place = KEYS.map(k => restaurant(k, PLACES[k].name, M)), sky = backdrop(small); scene.add(sky, table, ...heroes, ...place); let turn = 0, pace = 1;

  const cam = new T.PerspectiveCamera(30, 1, .1, 80), look = V(0, 0, 0);
  let W = 1, H = 1, tall = false, home = [], poses = [];
  const layout = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 1.6 : 1.75)); renderer.setSize(W, H, false);
    cam.aspect = W / H; tall = W / H < .85;
    home = tall ? [[-1.4, 1.0, -1.7, .16], [0, -.35, .3, 0], [1.4, 1.0, -1.7, -.16]] : [[-3.15, 0, -.15, .16], [0, .12, .25, 0], [3.15, 0, -.15, -.16]];
    heroes.forEach((h, i) => { h.position.set(home[i][0], home[i][1], home[i][2]); h.rotation.y = home[i][3]; });
    table.position.z = tall ? -.5 : -.35; table.userData.tray.scale.setScalar(tall ? .74 : 1); table.userData.side.forEach((b, i) => { b.position.x = (i ? 1 : -1) * (tall ? 1.55 : 2.4); b.scale.setScalar(tall ? .74 : 1); });
    // [kamera, nishon, ekrandagi siljish x, y]
    const wide = Math.max(1, 1.75 / cam.aspect, cam.aspect / 1.55);
    poses = [tall ? { c: V(0, 6.2, 18.6), t: V(0, .9, .6), o: [0, -.125] } : { c: V(0, 6.3, 17.3 * wide), t: V(0, .75, .8), o: [0, -.128] }];
    heroes.forEach((h, i) => {
      const side = [-1, 1, -1][i], a = home[i][3] + side * .22, d = tall ? 15.5 : 9.6, p = V(home[i][0], home[i][1] + 1.0, home[i][2]);
      poses.push({ c: V(p.x + Math.sin(a) * d, p.y + .5, p.z + Math.cos(a) * d), t: p, o: tall ? [0, .2] : [side * -.23, -.03] });
    });
    dirty = true;
  };

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new T.Raycaster();
  let hover = null, dirty = true, visible = true, intro = still ? 1 : 0, progress = 0, last = 0, focus = null;
  const hit = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const r = ray.intersectObjects([...place, ...heroes], true)[0]; if (!r) return null; const k = r.object.userData.place; return k ? place[KEYS.indexOf(k)] : r.object.userData.hero; };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; dirty = true; }, { passive: true });
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const h = hit(e); if (h !== hover) { hover = h; canvas.style.cursor = h ? 'pointer' : ''; onHover?.(h?.userData.key || null); } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); });
  canvas.addEventListener('pointerleave', () => { hover = null; onHover?.(null); });
  canvas.addEventListener('click', e => { const h = hit(e); if (h) { heroes[KEYS.indexOf(h.userData.key)].userData.spin = still ? 0 : 1; onPick(h.userData.key); } });
  new ResizeObserver(layout).observe(canvas); layout();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }).observe(stage);
  addEventListener('scroll', () => { dirty = true; }, { passive: true });

  const ease = t => t * t * (3 - 2 * t), out = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  const scrollPos = () => {
    // har panel ekran o'rtasiga kelganda uning kadri to'liq ochiladi
    const mid = innerHeight / 2, c = panels.map(p => { const b = p.getBoundingClientRect(); return b.top + b.height / 2 - mid; });
    if (c[0] >= 0) return 0;
    for (let i = 0; i < c.length - 1; i++) if (c[i + 1] > 0) return i - c[i] / (c[i + 1] - c[i]);
    return c.length - 1;
  };
  const A = { c: V(0, 0, 0), t: V(0, 0, 0) };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !poses.length) { last = now; return; }
    if (still && !dirty) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; dirty = false;
    const k = still ? 1 : 1 - Math.exp(-dt * 7);
    intro = Math.min(1, intro + dt / 2.1);
    const goal = scrollPos(); progress += (goal - progress) * (still ? 1 : 1 - Math.exp(-dt * 9));
    const i = Math.min(poses.length - 2, Math.floor(progress)), raw = progress - i;
    const f = ease(Math.min(1, Math.max(0, (raw - .18) / .64))), a = poses[i], b = poses[i + 1];
    mouse.sx += (mouse.x - mouse.sx) * k; mouse.sy += (mouse.y - mouse.sy) * k;
    const calm = still ? 0 : 1, arc = Math.sin(f * Math.PI) * 2.2 * calm;
    A.c.lerpVectors(a.c, b.c, f); A.t.lerpVectors(a.t, b.t, f);
    A.c.z += arc; A.c.y += arc * .15;
    const entry = 1 - ease(Math.min(1, intro * 1.1)); A.c.z += entry * 5 * calm; A.c.y += entry * 2.2 * calm;
    cam.position.set(A.c.x + mouse.sx * .75 * calm, A.c.y - mouse.sy * .35 * calm, A.c.z); look.copy(A.t); cam.lookAt(look);
    const ox = a.o[0] + (b.o[0] - a.o[0]) * f, oy = a.o[1] + (b.o[1] - a.o[1]) * f;
    cam.setViewOffset(W, H, ox * W, oy * H, W, H); cam.updateProjectionMatrix();
    scene.background.lerpColors(BG[i], BG[i + 1], f);
    const ma = MOOD[i], mb = MOOD[i + 1]; key.color.lerpColors(ma.c, mb.c, f); key.intensity = ma.i + (mb.i - ma.i) * f; scene.environmentRotation.y = ma.a + (mb.a - ma.a) * f;
    stage.style.setProperty('--film', Math.max(0, 1 - progress * 1.6).toFixed(3));
    const sec = still ? 0 : now / 1000; sky.rotation.y = sec * .012 + mouse.sx * -.02; table.userData.fire.userData.tick(sec);
    // restoranlar qahramonlar atrofida aylanadi: orqada balandroq, oldinda pastroq
    pace += ((place.includes(hover) ? 0 : 1) - pace) * k; if (!still) turn += dt * .13 * pace;
    const [rx, rz, yb, yf, size] = tall ? [1.6, 3.3, 2.5, .1, .66] : [6.0, 3.6, 1.75, .75, 1.15], ringOut = ease(Math.min(1, Math.max(0, progress * 1.7))), rise = still ? 1 : ease(Math.min(1, Math.max(0, intro * 1.6 - .6)));
    place.forEach((b, n) => {
      const an = turn + n * 2.0944 + (still ? .5236 : .3), zz = Math.sin(an), side = [1, -1, 1][n], own = tall ? 0 : Math.max(0, 1 - Math.abs(progress - n - 1) * 2);
      if (own > 0 || ringOut >= 1) b.position.set(home[n][0] + side * 2.35, home[n][1] + 2.75 + Math.sin(sec * .9) * .06, home[n][2] + .3);
      else b.position.set(Math.cos(an) * rx, yb + (yf - yb) * (zz + 1) / 2 + Math.sin(sec * .9 + n * 2) * .06, zz * rz + .4);
      b.userData.s += ((hover === b ? 1.14 : 1) - b.userData.s) * k;
      b.scale.setScalar(Math.max(.0001, (own > 0 ? ease(own) * .78 : (1 - ringOut) * size * rise) * b.userData.s));
      b.visible = b.scale.x > .01; b.rotation.y = Math.atan2(cam.position.x - b.position.x, cam.position.z - b.position.z) + Math.sin(sec * .5 + n) * .16; b.rotation.x = .12;
    });
    const near = Math.round(progress);
    heroes.forEach((h, n) => {
      const u = h.userData, t = now / 1000 + n * 1.7, inn = still ? 1 : out(Math.min(1, Math.max(0, (intro - .06 - [.16, 0, .32][n]) / .5)));
      // tanlangan qahramon dunyosida qolganlari sahnadan chiqadi
      const solo = Math.min(1, progress), out_ = ease(Math.min(1, Math.max(0, Math.abs(progress - n - 1) * solo * 1.25)));
      const side = n - (progress - 1) >= 0 ? 1 : -1;
      h.position.y = home[n][1] - (1 - inn) * 5.4; h.position.x = home[n][0] + (progress > .02 ? side * out_ * solo * 7 : 0);
      u.liftTo = hover === h || focus === u.key || (near === n + 1) ? 1 : 0; u.lift += (u.liftTo - u.lift) * k;
      u.arm.rotation.z = u.s * (-.02 + Math.sin(t * 1.3) * .025 * calm) - u.s * u.lift * .2 * (1 - .35 * Math.sin(t * 5) * calm);
      u.head.rotation.y = mouse.sx * .42 - h.rotation.y; u.head.rotation.x = mouse.sy * .2 + Math.sin(t * 1.1) * .012 * calm;
      u.head.rotation.z = u.lift * .07 * u.s; u.head.userData.pupils.position.set(mouse.sx * .035, -mouse.sy * .03, 0);
      u.head.userData.brows.position.y = u.lift * .07;
      u.shield.position.z = 1.16 + u.lift * .22; u.shield.scale.setScalar(1 + u.lift * .08);
      u.spin = Math.max(0, u.spin - dt / .9);
      u.dish.rotation.y = Math.sin(t * .5) * .12 * calm + ease(1 - u.spin) * 6.2832;
      if (near !== n + 1) u.dish.rotation.x = Math.PI / 2 - .2; else u.dish.rotation.x = Math.PI / 2 - .2 - .12 * u.lift;
    });
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  window.__info = () => renderer.info.render;
  return { focus: k => { focus = k; dirty = true; } };
}
