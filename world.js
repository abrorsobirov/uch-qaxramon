import * as T from './vendor/three.module.min.js';

/* Muhit: iliq kino rangi, aylanuvchi restoranlar, cho'g'li mangal va sekin suriladigan orqa fon. */
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const P = o => new T.MeshPhysicalMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);

// ACES ustiga yumshoq S-egri chiziq: soya to'q jigarrang, yorug' joy oltinrang, to'yinganlik oshmaydi
export function filmLook() {
  const c = T.ShaderChunk, was = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
  if (!c.tonemapping_pars_fragment.includes(was)) return T.ACESFilmicToneMapping;
  c.tonemapping_pars_fragment = c.tonemapping_pars_fragment.replace(was, `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = clamp( ACESFilmicToneMapping( color ), 0.0, 1.0 );
    c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.22 );
    float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
    c = mix( vec3( l ), c, 0.96 );
    c += vec3( 0.014, 0.0085, 0.0045 ) * pow( 1.0 - l, 4.0 );
    return c * mix( vec3( 1.0, 0.985, 0.95 ), vec3( 1.03, 0.975, 0.87 ), smoothstep( 0.25, 0.95, l ) );
  }`);
  return T.CustomToneMapping;
}

const glowTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,110,.85)'); g.addColorStop(.25, 'rgba(255,140,50,.32)'); g.addColorStop(1, 'rgba(255,110,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }; })();
const glow = (s, o, x, y, z) => { const p = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, toneMapped: false })); p.scale.set(s, s, 1); p.position.set(x, y, z); p.raycast = () => {}; return p; };

/* ---------- Restoranlar: har biri o'z me'morchiligidagi kichik uycha ---------- */
function sign(name) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 192; const x = c.getContext('2d');
  x.fillStyle = css('--bg-2'); x.fillRect(0, 0, 768, 192); x.strokeStyle = css('--copper'); x.lineWidth = 10; x.strokeRect(12, 12, 744, 168);
  x.fillStyle = css('--text'); x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 112; do x.font = `${s -= 4}px Dela, sans-serif`; while (x.measureText(name).width > 660); x.fillText(name, 384, 102);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const face = P({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .75, roughness: .6 }), side = P({ color: css('--copper'), metalness: 1, roughness: .35 });
  return mesh(new T.BoxGeometry(1.72, .43, .07), [side, side, side, side, face, side]);
}
export function restaurant(key, name, M) {
  const g = new T.Group(), wall = P({ color: '#e2c9a2', roughness: .85, normalMap: M.bread.normalMap, normalScale: new T.Vector2(.4, .4) }), brick = P({ color: '#a8683c', roughness: .8 }), dark = P({ color: '#4a2a17', roughness: .7 }), lit = P({ color: '#2a1406', emissive: '#ff9a3c', emissiveIntensity: 2.6, roughness: .5 }), cu = M.copper;
  const arch = (w, h, x, y, z, m = lit) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * .55); s.quadraticCurveTo(w / 2, h * .82, 0, h); s.quadraticCurveTo(-w / 2, h * .82, -w / 2, h * .55); const o = mesh(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 10 }), m, x, y, z); o.castShadow = false; g.add(o); };
  g.add(mesh(new T.CylinderGeometry(.86, .78, .13, 48), brick, 0, .02, 0)); const rim = mesh(new T.TorusGeometry(.86, .028, 10, 60), cu, 0, .085, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  if (key === 'zamin') { // ustunli ayvon
    g.add(box(1.16, .72, .5, wall, 0, .45, -.2), box(1.42, .09, 1.02, dark, 0, .87, .06), box(1.3, .06, .9, brick, 0, .94, .06), box(1.2, .06, .8, dark, 0, .11, .12));
    [-.56, -.19, .19, .56].forEach(x => { g.add(mesh(new T.CylinderGeometry(.03, .042, .62, 12), dark, x, .5, .46), mesh(new T.SphereGeometry(.062, 14, 10), dark, x, .2, .46), box(.15, .05, .1, dark, x, .81, .46)); });
    arch(.2, .5, 0, .13, .05); arch(.18, .34, -.37, .27, .05); arch(.18, .34, .37, .27, .05);
  } else if (key === 'istanbul') { // mis gumbazli zal
    g.add(box(1.14, .56, .8, wall, 0, .37, 0), box(1.2, .05, .86, brick, 0, .67, 0), mesh(new T.CylinderGeometry(.37, .39, .16, 40), wall, 0, .76, 0), mesh(new T.SphereGeometry(.4, 40, 20, 0, 6.3, 0, 1.57), cu, 0, .83, 0), mesh(new T.SphereGeometry(.035, 12, 10), cu, 0, 1.27, 0));
    [-.44, .44].forEach(x => g.add(mesh(new T.SphereGeometry(.15, 26, 14, 0, 6.3, 0, 1.57), cu, x, .69, .2)));
    arch(.24, .46, 0, .1, .39); [-.39, .39].forEach(x => arch(.19, .34, x, .2, .39)); for (let i = -2; i < 3; i++) { const o = mesh(new T.CircleGeometry(.03, 14), lit, Math.sin(i * .42) * .392, .765, Math.cos(i * .42) * .392); o.rotation.y = i * .42; g.add(o); }
  } else { // peshtoqli karvonsaroy
    g.add(box(1.3, .5, .56, wall, 0, .34, -.12), box(.66, .98, .22, brick, 0, .58, .24), box(.74, .07, .28, cu, 0, 1.09, .24), mesh(new T.CylinderGeometry(.27, .28, .14, 36), wall, 0, .68, -.2), mesh(new T.SphereGeometry(.29, 36, 18, 0, 6.3, 0, 1.57), P({ color: '#c9862f', roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }), 0, .74, -.2));
    [-.65, .65].forEach(x => g.add(mesh(new T.CylinderGeometry(.09, .11, .66, 18), brick, x, .42, .14), mesh(new T.ConeGeometry(.12, .14, 18), cu, x, .82, .14)));
    arch(.42, .78, 0, .1, .345); [-.45, .45].forEach(x => arch(.15, .28, x, .2, .16));
  }
  const b = sign(name); b.position.set(0, -.3, .5); g.add(b, glow(1.9, .5, 0, .4, .7));
  g.traverse(o => { o.userData.place = key; }); g.userData.key = key; g.userData.s = 1;
  return g;
}

/* ---------- Cho'g'li mangal ---------- */
export function brazier(M, chunk) {
  const g = new T.Group(), iron = P({ color: '#2b211b', metalness: .85, roughness: .55 }), q = (s => () => ((s = (s * 16807) % 2147483647) / 2147483647))(77);
  g.add(box(1.5, .06, .62, iron, 0, .3, 0), box(1.5, .14, .05, iron, 0, .35, .3), box(1.5, .3, .05, iron, 0, .43, -.3), box(.05, .3, .62, iron, .74, .43, 0), box(.05, .3, .62, iron, -.74, .43, 0));
  [[-.65, .22], [.65, .22], [-.65, -.22], [.65, -.22]].forEach(([x, z]) => g.add(mesh(new T.CylinderGeometry(.03, .04, .3, 10), iron, x, .15, z)));
  const hot = [P({ color: '#1a0d07', emissive: '#ff5a14', emissiveIntensity: 2.4, roughness: .9 }), P({ color: '#1a0d07', emissive: '#d93c08', emissiveIntensity: 1.1, roughness: .95 }), P({ color: '#241a15', emissive: '#5a1604', emissiveIntensity: .6, roughness: 1 })];
  for (let i = 0; i < 26; i++) { const o = mesh(chunk(.095 + q() * .035, i + 90), hot[i % 3], -.62 + (i % 9) * .155, .43 + q() * .05, -.19 + Math.floor(i / 9) * .18); o.rotation.set(q() * 6, q() * 6, 0); o.castShadow = false; g.add(o); }
  [-.42, 0, .42].forEach((x, k) => { const s = mesh(new T.CylinderGeometry(.012, .012, 1.25, 8), P({ color: '#cfc4b8', metalness: 1, roughness: .3 }), x, .62, .05); s.rotation.x = Math.PI / 2; g.add(s); for (let i = 0; i < 4; i++) { const o = mesh(chunk(.1, k * 9 + i + 130), M.meat, x, .62, -.24 + i * .17); g.add(o); } });
  const halo = glow(2.5, .55, 0, .55, .25), light = new T.PointLight('#ff7a2a', 5, 5, 1.8); light.position.set(0, .9, .3); g.add(halo, light);
  const n = 34, pos = new Float32Array(n * 3), seed = Array.from({ length: n }, () => [q(), q(), q(), q()]), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const sparks = new T.Points(geo, new T.PointsMaterial({ map: glowTex(), color: '#ffb066', size: .11, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); sparks.frustumCulled = false; sparks.raycast = () => {}; g.add(sparks);
  g.userData.tick = t => {
    seed.forEach(([a, b, c, d], i) => { const k = (t * (.07 + c * .07) + d) % 1; pos[i * 3] = (a - .5) * 1.2 + Math.sin(t * .8 + b * 9) * .25 * k + k * .5; pos[i * 3 + 1] = .5 + k * 3.4; pos[i * 3 + 2] = (b - .5) * .4 - k * .6; if (k > .94) pos[i * 3 + 1] = -9; }); geo.attributes.position.needsUpdate = true;
    const f = .86 + .09 * Math.sin(t * 3.1) + .05 * Math.sin(t * 7.7); light.intensity = 5 * f; halo.material.opacity = .55 * f; hot[0].emissiveIntensity = 2.4 * f; hot[1].emissiveIntensity = 1.1 * (1.9 - f);
  };
  return g;
}

/* ---------- Orqa fon: gumbaz va peshtoqlar silueti, chetlari sayt foniga singadi ---------- */
export function backdrop(small) {
  const W = small ? 1024 : 2048, H = W / 4, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(W / 2048, W / 2048);
  const arch = (cx, w, h, y = 512) => { x.beginPath(); x.moveTo(cx - w / 2, y); x.lineTo(cx - w / 2, y - h * .55); x.quadraticCurveTo(cx - w / 2, y - h * .85, cx, y - h); x.quadraticCurveTo(cx + w / 2, y - h * .85, cx + w / 2, y - h * .55); x.lineTo(cx + w / 2, y); x.closePath(); };
  x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 4; i++) {
    const o = i * 512, k = i % 2; x.fillStyle = '#3d2a1c'; x.fillRect(o, 230 + k * 30, 512, 300); x.fillRect(o + 130, 120 + k * 40, 252, 400);
    x.beginPath(); x.ellipse(o + (k ? 60 : 452), 236 + k * 26, 84, 108, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#150e09'; arch(o + 256, 176, 310 - k * 34); x.fill(); x.strokeStyle = '#6d4526'; x.lineWidth = 5; x.stroke();
    const g = x.createRadialGradient(o + 256, 470, 5, o + 256, 440, 190); g.addColorStop(0, 'rgba(232,121,43,.5)'); g.addColorStop(1, 'rgba(232,121,43,0)'); x.fillStyle = g; arch(o + 256, 170, 300 - k * 34); x.fill();
    [48, 464].forEach(d => { x.fillStyle = '#1a110b'; arch(o + d, 70, 150, 500); x.fill(); x.strokeStyle = '#54351f'; x.lineWidth = 3; x.stroke(); });
  }
  x.globalCompositeOperation = 'multiply'; const f = x.createLinearGradient(0, 0, 0, 512); f.addColorStop(0, '#000'); f.addColorStop(.22, '#000'); f.addColorStop(.5, '#ccc'); f.addColorStop(.75, '#fff'); f.addColorStop(1, '#000'); x.fillStyle = f; x.fillRect(0, 0, 2048, 512);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.repeat.x = 2;
  // qo'shiluvchi qatlam: qora joylar ko'rinmaydi, shuning uchun fon rangi doim CSS'dagidek qoladi
  const o = new T.Mesh(new T.CylinderGeometry(20, 20, 13, 80, 1, true), new T.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: t, emissiveIntensity: .5, toneMapped: false, roughness: 1, specularIntensity: 0, envMapIntensity: 0, side: T.BackSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  o.position.y = 3.2; o.renderOrder = -1; return o;
}
