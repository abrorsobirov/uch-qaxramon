/* Barcha rasmlar kod bilan chiziladi: tashqi rasm yo'q. Taomlar 200x200, qahramonlar 460x600 maydonda. */
const Art = (() => {
  const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const f = n => n.toFixed(1);
  const inDisc = (r, R, cx = 100, cy = 100) => {
    const a = r() * 6.2832, d = Math.sqrt(r()) * R;
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  };
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const el = (x, y, rx, ry, rot, fill, extra = '') =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="${fill}" ${extra}/>`;
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  // Rishton uslubidagi ko'k naqshli lagan
  const plate = (rim = '#7d3f1b') => `<circle cx="100" cy="100" r="98" fill="#f3e7d3"/><circle cx="100" cy="100" r="94" fill="none" stroke="${rim}" stroke-width="2"/>
    ${many(28, i => `<g transform="rotate(${i * 360 / 28} 100 100)"><path d="M100 8q5 6 0 12q-5-6 0-12z" fill="${rim}"/><circle cx="110.500" cy="12" r="1.500" fill="${rim}"/></g>`)}
    <circle cx="100" cy="100" r="77" fill="none" stroke="${rim}" stroke-width="1.500"/><circle cx="100" cy="100" r="75" fill="#f3e9d6"/>`;
  const herbs = (r, n, R) => many(n, () => { const [x, y] = inDisc(r, R); return el(x, y, 2.6, 1.1, r() * 180, pick(r, ['#3f8f2f', '#67b13c'])); });
  const chunk = (r, x, y, s) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 180)}) scale(${s})"><path d="M-13-7Q-4-13 8-10Q16-5 13 5Q6 13-6 10Q-16 5-13-7z" fill="#6b2a13"/><path d="M-9-5Q-2-9 7-7Q11-3 8 1Q0 0-9-5z" fill="#a4522a"/><path d="M-6 5Q1 7 7 4" stroke="#40170a" stroke-width="1.500" fill="none"/></g>`;

  const dishes = {
    palov(r) {
      return plate() + `<circle cx="100" cy="100" r="72" fill="#dc9428"/>` +
        many(330, () => { const [x, y] = inDisc(r, 70); return el(x, y, 4.2, 1.35, r() * 180, pick(r, ['#f7cd6b', '#efb440', '#ffe09a', '#e6a231'])); }) +
        many(46, () => { const [x, y] = inDisc(r, 62); return `<rect x="${f(x)}" y="${f(y)}" width="15" height="2.800" rx="1.200" fill="${pick(r, ['#e8590c', '#f57a1f', '#ffab2e'])}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; }) +
        many(12, () => { const [x, y] = inDisc(r, 58); return `<circle cx="${f(x)}" cy="${f(y)}" r="3.200" fill="#f6dc93" stroke="#c98a25" stroke-width=".7"/>`; }) +
        many(12, () => { const [x, y] = inDisc(r, 58); return el(x, y, 2.8, 2, r() * 180, '#4b1420'); }) +
        many(9, i => { const a = i * 0.7 + r(), d = i ? 20 + r() * 12 : 0; return chunk(r, 97 + Math.cos(a * 1.2) * d, 97 + Math.sin(a * 1.2) * d, 1 + r() * .3); }) +
        `<g transform="translate(131 72)"><circle r="14" fill="#f7ead0"/>${many(8, i => `<path d="M0 0Q4-7 0-14Q-4-7 0 0" fill="#f3e7d3" stroke="#cfae7d" stroke-width=".8" transform="rotate(${i * 45})"/>`)}<circle r="2.500" fill="#b58a55"/></g>`;
    },
    kabob(r, n = 3, meat = ['#7d3014', '#93401c']) {
      return plate() + el(100, 106, 66, 50, -8, '#f0cd8d') + el(100, 104, 60, 44, -8, '#f8dfae') +
        many(10, () => { const [x, y] = inDisc(r, 42); return el(x, y, 5, 3, r() * 90, '#d79b4c'); }) +
        `<g transform="rotate(-24 100 100)">` + many(n, i => {
          const y = 100 + (i - (n - 1) / 2) * 25;
          return `<rect x="6" y="${y - 1.5}" width="188" height="3" rx="1.500" fill="#8d9299"/><rect x="36" y="${y - 10}" width="128" height="20" rx="10" fill="${meat[i % 2]}"/>` +
            many(9, k => `<path d="M${44 + k * 13.5} ${y - 8}q6 8 0 16" stroke="#4c1a09" stroke-width="2.200" fill="none"/>`) +
            `<rect x="44" y="${y - 7}" width="110" height="3" rx="1.500" fill="#c9733d" opacity=".75"/>`;
        }) + '</g>' +
        `<g><circle cx="52" cy="142" r="13" fill="#d62a1e"/><circle cx="52" cy="142" r="9" fill="#ee5a3c"/><circle cx="148" cy="54" r="12" fill="#d62a1e"/><circle cx="148" cy="54" r="8" fill="#ee5a3c"/></g>` +
        many(5, i => `<path d="M${120 + i * 7} 150a11 11 0 0 1 14 10" stroke="#93405c" stroke-width="2.500" fill="none"/>`) + herbs(r, 26, 60);
    },
    shorva(r, broth = '#d9851c', bits = true) {
      return plate('#8c2f1c') + `<circle cx="100" cy="100" r="70" fill="${broth}"/><circle cx="100" cy="100" r="64" fill="#fff" opacity=".1"/>` +
        many(28, () => { const [x, y] = inDisc(r, 60); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 5)}" fill="#ffd257" opacity=".55"/>`; }) +
        (bits ? [[74, 82], [122, 126], [70, 124]].map(([x, y]) => `<path d="M${x - 15} ${y}Q${x - 8} ${y - 16} ${x + 8} ${y - 12}Q${x + 20} ${y + 2} ${x + 8} ${y + 13}Q${x - 10} ${y + 15} ${x - 15} ${y}z" fill="#f6dc8b" stroke="#c99b3b"/>`).join('') +
          [[118, 72], [96, 142], [140, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.500" fill="#ec6a12"/><circle cx="${x}" cy="${y}" r="5" fill="#ff9838"/>`).join('') + chunk(r, 100, 103, 1.7) + chunk(r, 128, 100, 1.1) : '') + herbs(r, 44, 60);
    },
    mercimek(r) { return dishes.shorva(r, '#e08a22', false) + `<path d="M64 108Q82 72 104 100T142 92" stroke="#b32710" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="translate(130 130)"><circle r="17" fill="#ffd21f"/><circle r="13" fill="#ffec85"/>${many(8, i => `<path d="M0 0V-13" stroke="#ffd21f" stroke-width="1.500" transform="rotate(${i * 45})"/>`)}</g>`; },
    mastava(r) { return dishes.shorva(r, '#cf5a21') + many(70, () => { const [x, y] = inDisc(r, 60); return el(x, y, 3.4, 1.2, r() * 180, '#fff0c9'); }) + `<path d="M84 96q18-16 34 0q-4 20-22 14q-14-2-12-14z" fill="#fffdf6"/>`; },
    lagmon(r) {
      return plate('#8c2f1c') + `<circle cx="100" cy="100" r="70" fill="#c44b17"/>` +
        many(26, () => { const [x, y] = inDisc(r, 34); const a = 14 + r() * 20; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(a * .62)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="none" stroke="${pick(r, ['#ffe7ad', '#f7d385', '#fff1c9'])}" stroke-width="4"/>`; }) +
        many(16, () => { const [x, y] = inDisc(r, 40); return `<rect x="${f(x)}" y="${f(y)}" width="12" height="5" rx="2" fill="${pick(r, ['#d3221a', '#3f8f2f', '#f0a21c'])}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; }) +
        many(5, () => { const [x, y] = inDisc(r, 28); return chunk(r, x, y, .8); }) + herbs(r, 26, 58);
    },
    salat(r) {
      return plate() + many(22, () => { const [x, y] = inDisc(r, 52); return `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="#cf2318"/><circle cx="${f(x)}" cy="${f(y)}" r="11.500" fill="#f0573f"/>${many(3, i => el(x + Math.cos(i * 2.1) * 6, y + Math.sin(i * 2.1) * 6, 2.6, 1.5, i * 120, '#ffd38a'))}`; }) +
        many(18, () => { const [x, y] = inDisc(r, 54); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 + r() * 6)}" fill="none" stroke="#fff2f6" stroke-width="2.400"/>`; }) + herbs(r, 40, 62) + many(6, () => { const [x, y] = inDisc(r, 48); return `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="none" stroke="#2f7d25" stroke-width="2.500"/>`; });
    },
    pide(r) {
      return plate('#8c2f1c') + `<g transform="rotate(-32 100 100)">` + [76, 124].map(y => `<path d="M8 ${y}Q50 ${y - 32} 100 ${y - 25}T192 ${y}Q150 ${y + 32} 100 ${y + 25}T8 ${y}z" fill="#d18a35"/><path d="M26 ${y}Q60 ${y - 20} 100 ${y - 16}T174 ${y}Q140 ${y + 20} 100 ${y + 16}T26 ${y}z" fill="#a8371a"/>` +
        many(26, () => { const x = 40 + r() * 120, d = (r() - .5) * 20; return `<circle cx="${f(x)}" cy="${f(y + d)}" r="${f(2 + r() * 3)}" fill="${pick(r, ['#ffd75e', '#7a240f', '#3f8f2f', '#ffe9a6'])}"/>`; })).join('') + '</g>';
    },
    pitsa(r) {
      return plate() + `<circle cx="100" cy="100" r="80" fill="#cf8630"/><circle cx="100" cy="100" r="70" fill="#d43a17"/><circle cx="100" cy="100" r="67" fill="#ffcf52"/>` +
        many(14, () => { const [x, y] = inDisc(r, 58); return el(x, y, 11, 7, r() * 180, '#ffe690'); }) + many(11, i => { const a = i * 2.4, d = 14 + i * 4.1; const x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d; return `<circle cx="${f(x)}" cy="${f(y)}" r="10" fill="#a51d14"/><circle cx="${f(x - 2)}" cy="${f(y - 2)}" r="6" fill="#cf4330"/>`; }) + herbs(r, 34, 60) +
        many(4, i => `<path d="M100 20V180" stroke="#9c4a14" stroke-width="1.600" transform="rotate(${i * 45} 100 100)"/>`);
    },
    baklava(r) {
      return plate('#8c2f1c') + many(9, i => { const x = 100 + (i % 3 - 1) * 36, y = 100 + (Math.floor(i / 3) - 1) * 36; return `<g transform="translate(${x} ${y}) rotate(45)"><rect x="-13" y="-13" width="28" height="28" rx="2" fill="#8d4513"/><rect x="-15" y="-15" width="28" height="28" rx="2" fill="#e09a35"/><path d="M-13-7H11M-13 0H11M-13 6H11" stroke="#b96f1d" stroke-width="1.500"/><circle r="6.500" fill="#69a331"/><circle cx="-2" cy="-2" r="2.500" fill="#a5cf5f"/></g>`; });
    },
    manti(r) {
      const p = [[100, 100], ...Array.from({ length: 6 }, (_, i) => [100 + Math.cos(i * 1.047) * 44, 100 + Math.sin(i * 1.047) * 44])];
      return plate() + p.map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 90)})"><rect x="-20" y="-20" width="40" height="40" rx="13" fill="#e9cf9e"/><rect x="-18" y="-19" width="36" height="36" rx="12" fill="#fff3d9"/><path d="M-14-14L14 14M14-14L-14 14" stroke="#d2ab6c" stroke-width="3" stroke-linecap="round"/><circle r="4.500" fill="#e6c48a"/></g>`).join('') + herbs(r, 30, 62) + many(24, () => { const [x, y] = inDisc(r, 60); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.200" fill="#b3271b"/>`; });
    },
    somsa(r) {
      return plate() + [0, 120, 240].map(a => `<g transform="rotate(${a} 100 100) translate(100 64)"><path d="M0-32Q8-32 34 14Q38 26 26 27H-26Q-38 26-34 14Q-8-32 0-32z" fill="#b9651d"/><path d="M0-26Q6-24 28 14Q30 20 22 20H-22Q-30 20-28 14Q-6-24 0-26z" fill="#e79d3e"/><path d="M0-20L0 4M0 4L-22 17M0 4L22 17" stroke="#b9651d" stroke-width="2.500"/>${many(16, () => el((r() - .5) * 30, 2 + r() * 14, 1.8, 1, r() * 180, '#fff1cf'))}</g>`).join('');
    },
    choy() {
      return `<circle cx="100" cy="100" r="80" fill="#f3e7d3"/><circle cx="100" cy="100" r="76" fill="none" stroke="#7d3f1b" stroke-width="2"/>${many(16, i => `<path d="M100 27q9 7 0 16q-9-9 0-16z" fill="#7d3f1b" transform="rotate(${i * 22.5} 100 100)"/>`)}<circle cx="100" cy="100" r="54" fill="#a8872f"/><circle cx="100" cy="100" r="46" fill="#c9ab4a"/><path d="M68 88a36 36 0 0 1 32-24" stroke="#f3e3a8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M104 118q14-12 24 0q-14 9-24 0z" fill="#557a1e"/>`;
    },
    iskandar(r) {
      return plate('#8c2f1c') + el(100, 100, 68, 60, 0, '#e8c07c') + many(15, i => `<path d="M${44 + (i % 5) * 24} ${64 + Math.floor(i / 5) * 26}q14-11 30 2q-2 14-16 13q-13-2-14-15z" fill="${pick(r, ['#7a3417', '#964822', '#5f2510'])}" stroke="#4a1a0a"/>`) +
        `<path d="M52 78Q82 62 98 88T146 84Q150 108 118 112T62 124Q40 104 52 78z" fill="#d23a16" opacity=".82"/><path d="M118 128q18-20 38-2q0 22-22 20q-20 0-16-18z" fill="#fffdf6"/><path d="M34 122l12 26 10-3-10-27zM150 44l14 20 8-6-14-19z" fill="#3f8f2f"/>` + herbs(r, 24, 55);
    }
  };
  const cache = {};
  const dish = (name, seed = 7) => cache[name + seed] ||= dishes[name](rng(seed * 991 + 13)).replace(/(\.\d*?)0+(?=")/g, '$1').replace(/\.(?=")/g, '');
  const dishSvg = (name, cls = '', label = '') => `<svg class="dish ${cls}" viewBox="0 0 200 200" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${dish(name)}</svg>`;

  // Atlas (adras) naqshi: har qahramonga o'z rangi
  const ikat = (id, a, b, c) => `<pattern id="${id}" width="92" height="150" patternUnits="userSpaceOnUse"><rect width="92" height="150" fill="${a}"/>
    <path d="M46 6L52 24L58 18L62 42L72 40L68 62L78 75L68 88L72 110L62 108L58 132L52 126L46 144L40 126L34 132L30 108L20 110L24 88L14 75L24 62L20 40L30 42L34 18L40 24z" fill="${b}"/>
    <path d="M46 36L51 50L58 48L56 64L62 75L56 86L58 102L51 100L46 114L41 100L34 102L36 86L30 75L36 64L34 48L41 50z" fill="${c}"/><path d="M46 60L52 75L46 90L40 75z" fill="${a}"/>
    <path d="M0 20L5 40L0 60zM92 20L87 40L92 60zM0 90L5 110L0 130zM92 90L87 110L92 130z" fill="${c}"/></pattern>`;
  const tools = {
    kapgir: `<rect x="-6" y="-120" width="12" height="150" rx="6" fill="#d9dde0"/><circle cy="-146" r="44" fill="#eef0f1"/><circle cy="-146" r="36" fill="#d9dde0"/>${many(19, i => { const p = i ? (i < 7 ? [i * 60, 13] : [i * 30, 26]) : [0, 0]; return `<circle cx="${f(Math.cos(p[0] * .01745) * p[1])}" cy="${f(-146 + Math.sin(p[0] * .01745) * p[1])}" r="3.400" fill="#7d868c"/>`; })}`,
    six: `<rect x="-3.500" y="-206" width="7" height="236" fill="#c9ced2"/><path d="M-7-204L0-228L7-204z" fill="#e8ebed"/>${[0, 1, 2, 3, 4].map(i => i % 2 ? `<rect x="-17" y="${-190 + i * 32}" width="34" height="26" rx="9" fill="#e2351f"/><rect x="-11" y="${-186 + i * 32}" width="8" height="18" rx="4" fill="#ff7a5c"/>` : `<rect x="-22" y="${-190 + i * 32}" width="44" height="29" rx="11" fill="#6d2a12"/><path d="M-12 ${-184 + i * 32}v17M0 ${-184 + i * 32}v17M12 ${-184 + i * 32}v17" stroke="#3b1206" stroke-width="4"/>`).join('')}`,
    chomich: `<rect x="-6" y="-130" width="12" height="160" rx="6" fill="#d9dde0"/><path d="M-46-168H46Q44-118 0-118T-46-168z" fill="#eef0f1"/><ellipse cy="-168" rx="46" ry="13" fill="#d9851c" stroke="#d9dde0" stroke-width="5"/><circle cx="-14" cy="-169" r="6" fill="#ff9838"/><ellipse cx="14" cy="-167" rx="9" ry="4" fill="#f6dc8b"/>`
  };
  const looks = {
    zamin: { dish: 'palov', tool: 'kapgir', cloth: ['#74401f', '#e0a043', '#f0dfc2'], skin: '#e3a06b', shade: '#c67f4b' },
    istanbul: { dish: 'kabob', tool: 'six', cloth: ['#c4541c', '#f0dfc2', '#43200f'], skin: '#eab183', shade: '#cf8d5b' },
    mashriq: { dish: 'shorva', tool: 'chomich', cloth: ['#dc9a30', '#7c2119', '#f0dfc2'], skin: '#efb98c', shade: '#d69563', flip: true }
  };
  const eyes = `<g class="eyes"><ellipse cx="172" cy="142" rx="13" ry="14" fill="#fff"/><ellipse cx="228" cy="142" rx="13" ry="14" fill="#fff"/><g class="pupils"><circle cx="172" cy="143" r="7.500" fill="#25120c"/><circle cx="228" cy="143" r="7.500" fill="#25120c"/><circle cx="174.500" cy="140" r="2.300" fill="#fff"/><circle cx="230.500" cy="140" r="2.300" fill="#fff"/></g></g>`;
  const heads = {
    zamin: L => `<path d="M134 150Q130 262 200 268Q270 262 266 150z" fill="#f4f0e8"/><rect x="134" y="82" width="132" height="126" rx="56" fill="${L.skin}"/><circle cx="131" cy="150" r="15" fill="${L.shade}"/><circle cx="269" cy="150" r="15" fill="${L.shade}"/>
      <path d="M134 160Q150 184 200 180Q250 184 266 160Q274 262 200 268Q126 262 134 160z" fill="#f4f0e8"/><path d="M160 214q6 28 20 38M200 216v42M240 214q-6 28-20 38" stroke="#d8d1c2" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${eyes}<g class="brows" fill="#f4f0e8"><path d="M150 122q20-15 40 0l-3 10q-17-9-34 1z"/><path d="M210 122q20-15 40 0l-3 11q-17-10-34-1z"/></g><path d="M190 148q10-6 20 0q8 22-10 24q-18-2-10-24z" fill="${L.shade}"/><path d="M200 176q-20-10-44 14q24 14 44 2q20 12 44-2q-24-24-44-14z" fill="#fff"/><path d="M186 201q14 10 28 0q-3 13-14 13t-14-13z" fill="#a3322a"/>
      <path d="M132 106L142 48Q200 26 258 48L268 106Q200 86 132 106z" fill="#3a2417"/><path d="M132 106Q200 86 268 106L266 92Q200 74 134 92z" fill="#f0dfc2"/>${[158, 200, 242].map(x => `<path d="M${x} ${x === 200 ? 74 : 80}q-14-10-3-28q16 3 13 16q-3 9-10 5" fill="none" stroke="#f0dfc2" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
    istanbul: L => `<rect x="134" y="72" width="132" height="150" rx="58" fill="${L.skin}"/><circle cx="131" cy="150" r="15" fill="${L.shade}"/><circle cx="269" cy="150" r="15" fill="${L.shade}"/><path d="M137 172Q150 224 200 224T263 172Q246 204 200 204T137 172z" fill="${L.shade}" opacity=".5"/>
      ${eyes}<g class="brows" fill="#23120d"><path d="M150 122q20-18 42 0l-2 9q-18-9-38 2z"/><path d="M208 122q22-18 42 0l-2 11q-20-11-38-2z"/></g><path d="M190 146q10-6 20 0q9 24-10 26q-19-2-10-26z" fill="${L.shade}"/>
      <path d="M200 178Q178 168 158 186Q142 196 134 178Q134 206 162 206Q186 206 200 192Q214 206 238 206Q266 206 266 178Q258 196 242 186Q222 168 200 178z" fill="#23120d"/><path d="M184 204q16 10 32 0q-3 11-16 11t-16-11z" fill="#a3322a"/>
      <path d="M134 108Q118 92 128 70Q112 40 144 32Q158 4 192 16Q222-2 246 18Q284 20 276 58Q290 84 266 108Q258 84 200 88Q142 84 134 108z" fill="#f3e7d3"/><path d="M134 110Q200 84 266 110V88Q200 64 134 88z" fill="#e7e0d2"/><path d="M168 66q-6-18 2-30M200 62V32M232 66q6-18-2-30" stroke="#d8d1c2" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    mashriq: L => `<path d="M118 260Q96 60 200 44Q304 60 282 260z" fill="#7c2119"/><path d="M136 150Q132 78 200 76Q268 78 264 150Q262 220 200 226Q138 220 136 150z" fill="${L.skin}"/><path d="M136 146Q138 96 200 92Q262 96 264 146Q272 74 200 66Q128 74 136 146z" fill="#23120d"/>
      <path d="M126 130Q126 60 200 50Q274 60 274 130Q262 82 200 78Q138 82 126 130z" fill="#a03a28"/>${[[142, 92], [170, 68], [200, 62], [230, 68], [258, 92]].map(([x, y]) => `<g transform="translate(${x} ${y})">${many(5, i => `<circle cy="-5.500" r="4" fill="#f0dfc2" transform="rotate(${i * 72})"/>`)}<circle r="3" fill="#ffb31f"/></g>`).join('')}
      ${eyes}<g fill="none" stroke="#23120d" stroke-width="4" stroke-linecap="round"><path d="M157 136q14-14 30-2M243 136q-14-14-30-2M157 136l-6-5M243 136l6-5"/></g><g class="brows" fill="none" stroke="#23120d" stroke-width="6" stroke-linecap="round"><path d="M154 118q18-12 34-3M246 118q-18-12-34-3"/></g><path d="M193 160q7 9 14 0" fill="none" stroke="${L.shade}" stroke-width="5" stroke-linecap="round"/><circle cx="155" cy="172" r="11" fill="#f08a72" opacity=".6"/><circle cx="245" cy="172" r="11" fill="#f08a72" opacity=".6"/><path d="M176 184q24 7 48 0q-5 24-24 24t-24-24z" fill="#a3182f"/><path d="M182 186q18 5 36 0l-2 6q-16 4-32 0z" fill="#fff"/>
      <circle cx="128" cy="188" r="7" fill="#ffb31f"/><circle cx="272" cy="188" r="7" fill="#ffb31f"/>`
  };
  const hero = key => {
    const L = looks[key], id = `ik-${key}`, [a, b, c] = L.cloth;
    const mir = s => L.flip ? `<g transform="translate(400) scale(-1 1)">${s}</g>` : s;
    return `<svg class="figure" viewBox="-60 -90 520 700" aria-hidden="true"><defs>${ikat(id, a, b, c)}</defs>
      ${mir(`<g class="arm"><g transform="translate(10 178)">${tools[L.tool]}</g><path d="M92 300L16 210" stroke="url(#${id})" stroke-width="68" stroke-linecap="round"/><path d="M34 234L12 206" stroke="${c}" stroke-width="70"/><circle cx="6" cy="190" r="30" fill="${L.skin}"/><path d="M-14 182h36M-14 194h36" stroke="${L.shade}" stroke-width="4" stroke-linecap="round"/></g>`)}
      <path d="M34 620Q22 330 84 268Q120 238 200 238T316 268Q378 330 366 620z" fill="url(#${id})"/>
      <path d="M158 240L200 350L242 240z" fill="#f3e7d3"/><path d="M150 240L194 360M250 240L206 360" stroke="${c}" stroke-width="14"/><rect x="172" y="200" width="56" height="58" rx="22" fill="${L.shade}"/>
      <g class="head">${heads[key](L)}</g>
      <g class="shield"><ellipse cx="200" cy="452" rx="140" ry="136" fill="#1c0508" opacity=".28"/><svg x="68" y="306" width="264" height="264" viewBox="0 0 200 200">${dish(L.dish)}</svg>
      ${mir(`<path d="M340 330Q384 420 338 474" stroke="url(#${id})" stroke-width="58" fill="none" stroke-linecap="round"/><path d="M348 462L332 486" stroke="${c}" stroke-width="58"/><g fill="${L.skin}"><rect x="286" y="472" width="58" height="17" rx="8.500"/><rect x="280" y="490" width="62" height="17" rx="8.500"/><rect x="286" y="508" width="54" height="16" rx="8"/></g>`)}</g></svg>`;
  };
  const face = key => `<svg class="face" viewBox="100 0 200 270" aria-hidden="true">${heads[key](looks[key])}</svg>`;
  // 3D sahna uchun teksturalar
  const svgDoc = (w, h, vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
  const textures = {
    cloth: key => svgDoc(368, 600, '0 0 92 150', ikat('t', ...looks[key].cloth).replace(/^<pattern[^>]*>/, '').replace('</pattern>', '')),
    // kosaning sirtidagi ko'k naqsh: aylana bo'ylab u, tubidan labiga v
    band: svgDoc(1024, 1024, '0 0 200 200', `<rect width="200" height="200" fill="#f3e7d3"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<g transform="translate(${i * 20 + 10} 128)" fill="#7d3f1b"><path d="M0-22Q8-8 0 4Q-8-8 0-22z"/><path d="M-10-4Q-3-4-1 7Q-9 6-10-4zM10-4Q3-4 1 7Q9 6 10-4z"/><circle cx="10" cy="-16" r="2.200"/></g>`).join('')}<path d="M0 100H200M0 140H200" stroke="#7d3f1b" stroke-width="2"/><path d="M0 95H200" stroke="#8c2f1c" stroke-width="3.500"/>`),
    plate: rim => svgDoc(1024, 1024, '0 0 200 200', `<rect width="200" height="200" fill="#f3e7d3"/>${plate(rim)}`)
  };
  return { dishSvg, hero, face, textures, looks };
})();
