const App = (() => {
  const menu = document.getElementById('menu');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEYS = Object.keys(PLACES);
  const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const stage = $('.stage');

  // mayda gren naqshi
  { const c = document.createElement('canvas'), n = c.width = c.height = 180, x = c.getContext('2d'), d = x.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); stage.style.setProperty('--grain', `url(${c.toDataURL()})`); }
  $('.names').innerHTML = KEYS.map(k => `<a href="#${k}" data-k="${k}" style="--c:var(--copper)"><b>${PLACES[k].name}</b>${PLACES[k].dish}</a>`).join('');
  stage.insertAdjacentHTML('beforeend', KEYS.map(k => {
    const p = PLACES[k];
    return `<section class="panel world" id="${k}" style="--c:var(--copper)"><div class="card">
      <h2>${p.name}</h2><p class="line">${p.line}</p><p class="about">${p.about}</p>
      <dl class="facts"><div><dt>Yandex bahosi</dt><dd><big>${p.rate}</big>${p.count} ta baho</dd></div>
      <div><dt>Ochilishi</dt><dd><big>${clock(p.open)}</big>${p.closeGuess ? 'Yandex bo‘yicha' : clock(p.close) + ' gacha'}</dd></div>
      <div><dt>Manzil</dt><dd><a href="${p.map}" target="_blank" rel="noopener">${p.address}</a><span>${p.area}</span></dd></div></dl>
      <div class="acts"><a class="btn" href="#menyu-${k}">Menyuni ochish</a><button class="btn quiet" data-book="${k}">Stol bron qilish</button></div>
    </div></section>`;
  }).join(''));

  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('at-open', menu.hidden && scrollY < innerHeight * .5), { passive: true });
  addEventListener('scroll', () => top.classList.toggle('solid', !menu.hidden || stage.getBoundingClientRect().bottom < 80), { passive: true });

  const go = k => document.getElementById(k).scrollIntoView({ block: 'center' });
  let world;
  async function scene(start) {
    try {
      world = await start({
        canvas: $('.sticky canvas'), stage, panels: $$('.panel', stage), onPick: go, onLost: poster,
        onHover: k => $$('.names a').forEach(a => a.classList.toggle('on', a.dataset.k === k))
      });
      stage.classList.add('ready');
    } catch (e) { console.warn('3D sahna ochilmadi, oddiy rasm chiqdi', e); poster(); }
  }
  // 3D ishlamasa, shu sahnaning tayyor surati chiqadi
  function poster() {
    if (stage.classList.contains('nogl')) return; stage.classList.remove('ready'); stage.classList.add('nogl');
    $('.sticky').insertAdjacentHTML('afterbegin', '<picture><source media="(max-aspect-ratio:17/20)" srcset="img/sahna-tik.webp"><img class="poster" src="img/sahna.webp" alt=""></picture>');
  }
  $$('.names a').forEach(a => {
    a.onclick = e => { e.preventDefault(); go(a.dataset.k); };
    a.onpointerenter = a.onfocus = () => world?.focus(a.dataset.k);
    a.onpointerleave = a.onblur = () => world?.focus(null);
  });

  /* ---------- Qahramoningni top ---------- */
  const quiz = $('.quiz'), trio = $('.trio'), q = $('.q');
  trio.innerHTML = KEYS.map(k => `<div data-k="${k}">${Art.hero(k).replaceAll(`ik-${k}`, `iq-${k}`)}</div>`).join('');
  let answers = [];
  const score = () => KEYS.map((_, i) => answers.reduce((s, a, n) => s + QUIZ[n][1][a][1][i], 0));
  function drawQuiz(focus) {
    const sc = score(), best = Math.max(...sc), lead = answers.length ? sc.indexOf(best) : -1, end = answers.length === QUIZ.length;
    [...trio.children].forEach((d, i) => { d.style.setProperty('--s', answers.length ? .72 + .34 * (sc[i] / best) : .9); d.classList.toggle('lead', i === lead); d.classList.toggle('gone', end && i !== lead); });
    if (end) {
      const k = KEYS[lead], p = PLACES[k], why = answers.map((a, n) => [QUIZ[n][1][a][1][lead], QUIZ[n][1][a][2]]).filter(x => x[0] > 1).map(x => x[1]);
      q.innerHTML = `<h3 tabindex="-1">Sizning qahramoningiz: ${p.name}</h3><p>Chunki ${why.length > 1 ? why.slice(0, -1).join(', ') + ' va ' + why.at(-1) : why[0]}. ${p.about}</p><div class="acts"><a class="btn" href="#menyu-${k}">Menyuni ochish</a><button class="btn quiet" data-book="${k}">Stol bron qilish</button><button class="link" data-again>Boshidan boshlash</button></div>`;
    } else {
      const [t, opts] = QUIZ[answers.length];
      q.innerHTML = `<h3 tabindex="-1">${t}</h3><div class="opts">${opts.map((o, i) => `<button data-a="${i}">${o[0]}</button>`).join('')}</div><p class="step">${QUIZ.length} savoldan ${answers.length + 1}-si${answers.length ? ' <button class="link" data-back>Oldingisiga qaytish</button>' : ''}</p>`;
    }
    if (focus) $('h3', q).focus({ preventScroll: true });
  }
  q.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) answers.push(+b.dataset.a); else if ('back' in b.dataset) answers.pop(); else if ('again' in b.dataset) answers = []; else return;
    drawQuiz(true);
  });
  drawQuiz();

  /* ---------- Dasturxon ---------- */
  const som = n => n.toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0so‘m';
  const dish = (d, small) => `<img src="img/taom/${small ? 'k/' : ''}${d}.webp" alt="" loading="lazy" decoding="async">`;
  const leaf = (f, w, pos, turn) => `<img class="leaf" src="img/taom/${f}.webp" alt="" loading="lazy" style="width:${w}px;${pos};rotate:${turn}deg">`;
  const tell = (k, list) => { const p = PLACES[k], items = `<ul class="offer">${list.map(i => { const [n, d, about, cost] = p.menu[i]; return `<li><a href="#menyu-${k}">${dish(d, 1)}<b>${n}</b><span class="cost">${som(cost)}</span><small>${about}</small></a></li>`; }).join('')}</ul>`;
    return { head: `<h2 class="script">${p.name} dasturxoni</h2><p>${p.about}</p>`, items, act: `<p class="note">Menyu va narxlar hozircha namuna.</p><div class="acts"><a class="btn" href="#menyu-${k}">Menyuni ochish</a></div>` }; };
  { const z = tell('zamin', [0, 2, 3, 4]), i = tell('istanbul', [0, 1, 2, 3, 4, 5]), m = tell('mashriq', [0, 1, 3, 4]);
    const big = d => dish(d).replace('<img', '<img class="big-dish"');
    $('.feast').innerHTML = `<div class="band">${big('palov')}${leaf('barg1', 360, 'left:33%;top:-46px', 24)}${leaf('barg2', 270, 'left:37%;bottom:-3%', -70)}<div class="tell">${z.head}${z.items}${z.act}</div></div>
      <div class="band duo b2">${leaf('ziravor', 460, 'left:-90px;top:-30px', 20)}${leaf('barg2', 330, 'right:-40px;top:40px', 160)}<div class="tell">${i.head}</div><div class="pair">${dish('kabob')}${dish('iskandar')}</div>${i.items}${i.act}</div>
      <div class="band right">${big('shorva')}${leaf('ziravor', 420, 'left:min(36%,520px);bottom:-60px', -30)}${leaf('barg1', 330, 'left:41%;top:-70px', 100)}<div class="tell">${m.head}${m.items}${m.act}</div></div>`; }

  /* ---------- Taqqoslash va fikrlar ---------- */
  const span = p => p.closeGuess ? `${clock(p.open)} dan` : `${clock(p.open)}–${clock(p.close)}`;
  const rows = [['Taomi', 'food'], ['Muhiti', 'mood'], ['Xodimlari', 'staff']];
  $('.cmp').innerHTML = `<table><thead><tr><td></td>${KEYS.map(k => `<th scope="col" style="--c:var(--copper)">${Art.face(k)}<span>${PLACES[k].name}</span></th>`).join('')}</tr></thead><tbody>
    <tr><th scope="row">Oshxonasi</th>${KEYS.map(k => `<td>${PLACES[k].kitchen}</td>`).join('')}</tr>
    <tr><th scope="row">Yandex bahosi</th>${KEYS.map(k => `<td><b>${PLACES[k].rate}</b> ${PLACES[k].count} ta baho</td>`).join('')}</tr>
    ${rows.map(([t, f]) => `<tr><th scope="row">${t}</th>${KEYS.map(k => `<td><b>${PLACES[k][f]}%</b><i class="bar" style="--v:${PLACES[k][f]}%;--c:var(--copper);--w:var(--bg-2)"></i></td>`).join('')}</tr>`).join('')}
    <tr><th scope="row">Ish vaqti</th>${KEYS.map(k => `<td>${span(PLACES[k])}</td>`).join('')}</tr>
    <tr><th scope="row">Bilib boring</th>${KEYS.map(k => `<td>${PLACES[k].know}</td>`).join('')}</tr>
    <tr><th scope="row">Telefon</th>${KEYS.map(k => `<td>${PLACES[k].phones.map(([t, n]) => `<a href="tel:${t}">${n}</a>`).join('<br>') || 'Hali topilmadi'}</td>`).join('')}</tr></tbody></table>`;
  $('.voices').innerHTML = KEYS.map(k => { const p = PLACES[k]; return `<div style="--w:var(--bg-2);--c:var(--copper)"><h3>${p.name}</h3>${p.reviews.map(([t, who]) => `<blockquote><p>${t}</p><footer>${who || 'Yandex Xarita mehmoni'}</footer></blockquote>`).join('')}<a href="${p.map}reviews/" target="_blank" rel="noopener">Yandex’da hammasini o‘qish</a></div>`; }).join('');

  /* ---------- Lokatsiya ---------- */
  const km = (a, b) => { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
  const west = [...KEYS].sort((a, b) => PLACES[a].lon - PLACES[b].lon), lons = west.map(k => PLACES[k].lon);
  const X = p => 16 + 70 * (p.lon - lons[0]) / (lons[2] - lons[0]), Y = p => 78 - 34 * (p.lat - 40.9965) / (41.0077 - 40.9965);
  const num = n => n.toFixed(1).replace('.', ',');
  $('.mapbox').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${west.map(k => `${X(PLACES[k])} ${Y(PLACES[k])}`).join('L')}" vector-effect="non-scaling-stroke"/></svg>` +
    west.map(k => { const p = PLACES[k]; return `<a href="${p.map}" target="_blank" rel="noopener" style="left:${X(p)}%;top:${Y(p)}%;--c:var(--copper);--w:var(--bg-2)">${Art.face(k)}<b>${p.name}</b></a>`; }).join('') +
    [0, 1].map(i => { const a = PLACES[west[i]], b = PLACES[west[i + 1]]; return `<span style="left:${(X(a) + X(b)) / 2}%;top:${(Y(a) + Y(b)) / 2}%">${num(km(a, b))} km</span>`; }).join('');
  $('.spots').innerHTML = west.map(k => { const p = PLACES[k]; return `<div style="--c:var(--copper)"><h3>${p.name}</h3><p>${p.address}<br>${p.area}, Namangan</p><p><a href="${p.map}" target="_blank" rel="noopener">Xaritada ochish</a> <a href="https://yandex.com/maps/?rtext=~${p.lat},${p.lon}&rtt=auto" target="_blank" rel="noopener">Yo‘l ko‘rsatish</a></p></div>`; }).join('');
  function time() {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format().split(':').map(Number), t = h * 60 + m;
    const pc = v => Math.max(0, Math.min(100, (v - 360) / 1080 * 100));
    const on = KEYS.filter(k => t >= PLACES[k].open && t < PLACES[k].close), names = on.map(k => PLACES[k].name);
    const next = [...KEYS].sort((a, b) => PLACES[a].open - PLACES[b].open)[0];
    $('#now').textContent = `Namanganda soat ${clock(t)}. ` + (on.length === 3 ? 'Jadval bo‘yicha uchalasi ham ochiq.' : on.length ? `Jadval bo‘yicha ochiq: ${names.join(' va ')}.` : `Hozir uchalasi ham yopiq. Birinchi bo‘lib ${PLACES[next].name} ochiladi, soat ${clock(PLACES[next].open)} da.`);
    $('.hours').innerHTML = KEYS.map(k => { const p = PLACES[k]; return `<div style="--c:var(--copper)"><b>${p.name}</b><div class="track"><i style="left:${pc(p.open)}%;right:${100 - pc(p.close)}%" class="${p.closeGuess ? 'guess' : ''}"><span>${clock(p.open)}</span><span>${p.closeGuess ? '~' : ''}${clock(p.close)}</span></i>${t >= 360 ? `<em style="left:${pc(t)}%"></em>` : ''}</div></div>`; }).join('');
  }
  time(); setInterval(time, 30000);

  /* ---------- Saqlash, matn, nusxa ---------- */
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('uq-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('uq-' + k, JSON.stringify(v)); } catch {} } };
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const phoneOk = v => /^(998)?\d{9}$/.test(v.replace(/\D/g, ''));
  const fail = (form, msg, el) => { const p = $('.err', form); p.textContent = msg; p.hidden = !msg; $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid')); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return false; };
  function finish(box, title, text, k) {
    const p = PLACES[k], live = SITE.telegram;
    box.innerHTML = `<h3>${title}</h3><pre>${esc(text)}</pre><p>${live ? 'Telegram ochiladi, xabarni o‘sha yerda o‘zingiz yuborasiz.' : 'Bu namuna: restoranga hech narsa yuborilmadi.' + (p.phones.length ? ` Haqiqiy bron yoki buyurtma uchun qo‘ng‘iroq qiling: <a href="tel:${p.phones[0][0]}">${p.phones[0][1]}</a>.` : ' Bu restoranning telefoni hali topilmadi.')}</p><div class="acts">${live ? `<a class="btn" target="_blank" rel="noopener" href="https://t.me/${encodeURIComponent(live)}?text=${encodeURIComponent(text)}">Telegramda ochish</a>` : ''}<button type="button" class="btn quiet" data-copy>Matndan nusxa olish</button></div>`;
    $('[data-copy]', box).onclick = async e => { try { await navigator.clipboard.writeText(text); e.target.textContent = 'Nusxa olindi'; } catch { getSelection().selectAllChildren($('pre', box)); e.target.textContent = 'Matn belgilandi, nusxa oling'; } };
    box.hidden = false; box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' });
  }
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format();

  /* ---------- Bron ---------- */
  const bf = $('#book-form'), guests = $('#b-guests');
  $('#book-places').innerHTML = KEYS.map((k, i) => `<label style="--c:var(--copper);--w:var(--bg-2)"><input type="radio" name="place" id="b-${k}" value="${k}" ${i ? '' : 'checked'}><span>${PLACES[k].name}</span></label>`).join('');
  $('#b-date').min = $('#b-date').value = today();
  function drawTables() {
    const n = +guests.value, k = bf.place.value, count = Math.ceil(n / 10); $('#b-out').textContent = n;
    const box = $('.tables'); box.style.setProperty('--c', `var(--copper)`); box.dataset.n = count;
    box.innerHTML = Array.from({ length: count }, (_, t) => { const seats = Math.floor(n / count) + (t < n % count ? 1 : 0); return `<svg viewBox="0 0 200 200">${Array.from({ length: seats }, (_, i) => `<g transform="rotate(${i * 360 / seats} 100 100)"><rect x="82" y="7" width="36" height="30" rx="13" fill="var(--c)"/></g>`).join('')}<circle cx="100" cy="100" r="68" fill="#4a2f1d"/><circle cx="100" cy="100" r="62" fill="none" stroke="var(--c)" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>${Array.from({ length: seats }, (_, i) => `<g transform="rotate(${i * 360 / seats} 100 100)"><circle cx="100" cy="51" r="9" fill="#f3e7d3" stroke="#7d3f1b" stroke-width="2"/></g>`).join('')}<image x="58" y="58" width="84" height="84" href="img/taom/k/${PLACES[k].menu[t % 2 ? 1 : 0][1]}.webp"/></svg>`; }).join('');
  }
  bf.addEventListener('input', drawTables); drawTables();
  bf.addEventListener('submit', e => {
    e.preventDefault(); $('.done', bf).hidden = true;
    const k = bf.place.value, p = PLACES[k], d = $('#b-date'), t = $('#b-time'), n = $('#b-name'), ph = $('#b-phone'), [h, m] = t.value.split(':').map(Number), at = h * 60 + m;
    if (!d.value || d.value < today()) return fail(bf, 'Kunni bugundan boshlab tanlang.', d);
    if (!t.value || at < p.open || at > p.close - 30) return fail(bf, `${p.name} uchun ${clock(p.open)} dan ${clock(p.close - 30)} gacha bo‘lgan soatni tanlang.`, t);
    if (!n.value.trim()) return fail(bf, 'Ismingizni yozing.', n);
    if (!phoneOk(ph.value)) return fail(bf, 'Telefon raqamini to‘liq yozing, masalan +998 90 123 45 67.', ph);
    fail(bf, '');
    finish($('.done', bf), 'Bron matni tayyor', `Stol bron qilish: ${p.name}\nKun: ${d.value.split('-').reverse().join('.')}, soat ${t.value}\nMehmonlar: ${guests.value} kishi\nIsm: ${n.value.trim()}\nTelefon: ${ph.value.trim()}`, k);
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (!b) return; $('#b-' + b.dataset.book).checked = true; drawTables(); if (location.hash === '#bron') $('#bron').scrollIntoView(); else location.hash = 'bron'; });

  /* ---------- Menyu va savat ---------- */
  const home = $('#home'), carts = store.get('cart', {});
  const cart = k => carts[k] ||= {}, sum = k => PLACES[k].menu.reduce((s, d, i) => s + d[3] * (cart(k)[i] || 0), 0), qty = k => Object.values(cart(k)).reduce((a, b) => a + b, 0);
  const slots = n => n < 2 ? [[50, 50, 60]] : n < 3 ? [[28, 50, 42], [72, 50, 42]] : n < 5 ? [[27, 28, 38], [73, 28, 38], [27, 73, 38], [73, 73, 38]] : [[19, 27, 30], [50, 27, 30], [81, 27, 30], [19, 73, 30], [50, 73, 30], [81, 73, 30]];
  let cur = null;
  function openMenu(k) {
    const p = PLACES[k]; cur = k; menu.style.cssText = `--c:var(--copper);--w:var(--bg-2)`;
    menu.innerHTML = `<div class="m-top"><div><a class="back" href="#${k}">Bosh sahifaga qaytish</a><h1 tabindex="-1">${p.name} menyusi</h1><p class="lead">Taomni bosing, u dasturxonga tushadi. Menyu va narxlar hozircha namuna.</p><nav class="seg" aria-label="Boshqa menyular">${KEYS.map(x => `<a href="#menyu-${x}" ${x === k ? 'aria-current="page"' : ''} style="--c:var(--copper);--w:var(--bg-2)">${PLACES[x].name}</a>`).join('')}</nav></div>${Art.hero(k).replaceAll(`ik-${k}`, `im-${k}`)}</div>
      <div class="m-body"><ul class="dishes">${p.menu.map(([n, d, about, cost], i) => `<li><button class="plate" data-add="${i}" aria-label="${n} qo‘shish">${dish(d)}</button><h2>${n}</h2><p>${about}</p><div class="buy"><b>${som(cost)}</b><span class="count" data-i="${i}"></span></div></li>`).join('')}</ul>
      <aside class="cart" id="savat"><h2>Dasturxoningiz</h2><div class="cloth" aria-hidden="true"></div><ul class="lines"></ul><p class="sum" aria-live="polite"></p>
        <form id="order-form" novalidate><fieldset><legend>Qanday olasiz?</legend><div class="seg"><label><input type="radio" name="way" id="o-take" value="Olib ketaman" checked><span>Olib ketaman</span></label><label><input type="radio" name="way" id="o-bring" value="Yetkazib bering"><span>Yetkazib bering</span></label></div></fieldset>
        <label id="o-addr-l" hidden>Manzil<input id="o-addr" autocomplete="street-address"></label><label>Ismingiz<input id="o-name" autocomplete="name"></label><label>Telefon<input id="o-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 90 123 45 67"></label>
        <p class="err" role="alert" hidden></p><button class="btn">Buyurtma matnini tayyorlash</button><div class="done" tabindex="-1" hidden></div></form></aside></div><a class="mini btn" href="#savat"></a>`;
    const f = $('#order-form');
    f.addEventListener('change', () => { $('#o-addr-l').hidden = !$('#o-bring').checked; });
    f.addEventListener('submit', e => {
      e.preventDefault(); $('.done', f).hidden = true; const n = $('#o-name'), ph = $('#o-phone'), ad = $('#o-addr'), bring = $('#o-bring').checked;
      if (!qty(k)) return fail(f, 'Avval kamida bitta taom tanlang.');
      if (bring && !ad.value.trim()) return fail(f, 'Yetkazish uchun manzilni yozing.', ad);
      if (!n.value.trim()) return fail(f, 'Ismingizni yozing.', n);
      if (!phoneOk(ph.value)) return fail(f, 'Telefon raqamini to‘liq yozing, masalan +998 90 123 45 67.', ph);
      fail(f, '');
      finish($('.done', f), 'Buyurtma matni tayyor', `Buyurtma: ${p.name}\n${p.menu.map((d, i) => cart(k)[i] ? `${d[0]} × ${cart(k)[i]} = ${som(d[3] * cart(k)[i])}\n` : '').join('')}Jami: ${som(sum(k))} (namuna narx)\n${bring ? 'Yetkazish: ' + ad.value.trim() : 'Olib ketaman'}\nIsm: ${n.value.trim()}\nTelefon: ${ph.value.trim()}`, k);
    });
    $('.mini').onclick = e => { e.preventDefault(); $('#savat').scrollIntoView(); };
    new IntersectionObserver(([e]) => $('.mini')?.classList.toggle('off', e.isIntersecting), { rootMargin: '0px 0px -20% 0px' }).observe($('#savat'));
    drawCart();
  }
  function drawCart(pop) {
    const k = cur, p = PLACES[k], c = cart(k), on = p.menu.map((_, i) => i).filter(i => c[i]), sl = slots(on.length);
    $$('.count', menu).forEach(s => { const i = s.dataset.i, n = p.menu[i][0]; s.innerHTML = c[i] ? `<button data-sub="${i}" aria-label="${n}, bitta kamaytirish"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg></button><span>${c[i]}</span><button data-add="${i}" aria-label="${n}, yana bitta"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg></button>` : `<button class="add" data-add="${i}">Qo‘shish</button>`; });
    $('.cloth').innerHTML = on.length ? on.map((i, n) => `<div class="${i === pop ? 'pop' : ''}" style="left:${sl[n][0]}%;top:${sl[n][1]}%;width:${sl[n][2]}%">${dish(p.menu[i][1], 1).replace('loading="lazy" ', '')}${c[i] > 1 ? `<b>${c[i]}</b>` : ''}</div>`).join('') : '<p>Hali bo‘sh. Biror taomni bosing.</p>';
    $('.lines').innerHTML = on.map(i => `<li><span>${p.menu[i][0]} × ${c[i]}</span><span>${som(p.menu[i][3] * c[i])}</span></li>`).join('');
    $('.sum').innerHTML = on.length ? `<span>Jami</span><b>${som(sum(k))}</b>` : ''; $('#order-form').hidden = !on.length;
    $('.mini').hidden = !on.length; $('.mini').textContent = `${qty(k)} ta taom, ${som(sum(k))}`;
    $('.done', menu).hidden = true;
  }
  menu.addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-sub]'); if (!b) return; const add = 'add' in b.dataset, i = +(add ? b.dataset.add : b.dataset.sub), c = cart(cur);
    c[i] = Math.min(20, Math.max(0, (c[i] || 0) + (add ? 1 : -1))); if (!c[i]) delete c[i]; store.set('cart', carts);
    const inCount = b.closest('.count'); drawCart(add ? i : null);
    if (inCount) ($(`.count[data-i="${i}"] [data-${add ? 'add' : 'sub'}]`, menu) || $(`.count[data-i="${i}"] button`, menu)).focus({ preventScroll: true });
  });

  /* ---------- Sahifalar orasida yurish ---------- */
  $('footer nav').innerHTML = KEYS.map(k => `<a href="#menyu-${k}">${PLACES[k].name} menyusi</a>`).join('');
  function route() {
    const id = location.hash.slice(1), k = id.startsWith('menyu-') && id.slice(6), was = !menu.hidden;
    if (PLACES[k]) { openMenu(k); home.hidden = true; menu.hidden = false; top.classList.remove('at-open'); top.classList.add('solid'); scrollTo({ top: 0, behavior: 'instant' }); $('h1', menu).focus({ preventScroll: true }); document.title = `${PLACES[k].name} menyusi | Uch Qahramon`; return; }
    menu.hidden = true; home.hidden = false; document.title = 'Uch Qahramon';
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ block: PLACES[id] ? 'center' : 'start', behavior: was ? 'instant' : 'auto' }); else if (was) scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('scroll'));
  }
  addEventListener('hashchange', route); if (location.hash) route();
  return { scene, poster };
})();
