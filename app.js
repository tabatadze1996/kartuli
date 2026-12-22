/* Картули: тренажёр грузинского. Без сервера, всё хранится на устройстве. */
'use strict';
const D = window.DATA, AU = window.AUDIO;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KA = /[\u10d0-\u10f0][\u10d0-\u10f0 ,…-]*[\u10d0-\u10f0…]|[\u10d0-\u10f0]/g;
const K = s => esc(s).replace(KA, m => `<span lang="ka"${m.includes(' ') ? '' : ' class="nw"'}>${m}</span>`);
const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c); };
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const now = () => Math.floor(Date.now() / 1000);

/* ---------- иконки ---------- */
const I = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3M9 8h7M9 12h5"/>',
  table: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.7h17M10 4v16"/>',
  rule: '<path d="M5 4h14M5 9h9M5 14h14M5 19h6"/>',
  gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  say: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" fill="currentColor"/><path class="wv" d="M16.3 9a4.2 4.2 0 0 1 0 6M18.9 6.3a8 8 0 0 1 0 11.4"/>',
  find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20.5 20.5-5.2-5.2"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  ear: '<path d="M7 9.5a5.2 5.2 0 1 1 10.4 0c0 4-3.6 4.3-3.6 7.6a3.4 3.4 0 0 1-6.3 1.7M10 9.7a2.3 2.3 0 0 1 4.6 0c0 1.8-2 1.9-2 3.6"/>',
  hard: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4"/>', num: '<path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h15.5M4 15h15.5"/>',
  tiles: '<rect x="3.5" y="5" width="8" height="6" rx="1.6"/><rect x="14" y="5" width="6.5" height="6" rx="1.6"/><rect x="3.5" y="14" width="5" height="6" rx="1.6"/><rect x="11" y="14" width="9.5" height="6" rx="1.6"/>',
  del: '<path d="M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5"/>', bin: '<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 13h8.4L17 7"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const hem = () => {
  let s = ''; for (let i = 0; i < 40; i++) { const x = i * 48 + 24; s += i % 2
    ? `<path class="s" d="M${x} 9v26M${x - 13} 22h26M${x - 8} 14l16 16M${x + 8} 14l-16 16"/><circle class="t" cx="${x}" cy="22" r="3.2"/>`
    : `<path class="s" d="M${x} 6 ${x + 16} 22 ${x} 38 ${x - 16} 22z"/><path class="f" d="M${x} 14.5 ${x + 7.5} 22 ${x} 29.5 ${x - 7.5} 22z"/>`; s += `<circle class="f" cx="${x + 24}" cy="22" r="1.7"/>`; }
  return `<div class="hem" aria-hidden="true"><svg viewBox="0 0 1920 44" preserveAspectRatio="xMinYMid slice">${s}</svg></div>`;
};

/* ---------- состояние ---------- */
const KEY = 'kartuli1';
const S0 = () => ({ v: 1, c: {}, days: {}, u: [], set: { n: 8, snd: 1, type: 0, big: 0 }, ses: 0, ti: 0, pi: 0, vi: 0, ri: 0, hint: 0 });
let S = S0();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.c) { S = Object.assign(S0(), j); S.set = Object.assign(S0().set, j.set); } } catch (e) { }
let warned = 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!warned++) toast('Не получается сохранить прогресс: включён частный режим или нет места.'); } };
const GAP = [0, 1, 3, 7, 16, 35, 90];
const box = id => (S.c[id] || [])[0];
function grade(id, ok, isNew) {
  const c = S.c[id] || [0, 0, 0, 0]; let b = c[0];
  if (ok) b = isNew ? 3 : Math.min(6, b + 1); else { b = Math.max(0, b - 2); c[3]++; }
  let g = GAP[b]; if (g > 5) g += rnd(3) - 1;
  S.c[id] = [b, today() + g, now(), c[3]]; save();
}

/* ---------- карточки ---------- */
let CARDS = new Map(), BYT = {}, BYP = {};
function build() {
  CARDS = new Map(); BYT = {}; BYP = {};
  const add = (id, o) => { o.id = id; CARDS.set(id, o); return o; };
  D.themes.forEach(([k]) => BYT[k] = []); D.pthemes.forEach(([k]) => BYP[k] = []);
  D.words.forEach(([k, g, r, n]) => BYT[k].push(add('w:' + g, { y: 'w', k, g, r, n })));
  D.phrases.forEach(([k, g, r, n]) => BYP[k].push(add('p:' + g, { y: 'p', k, g, r, n })));
  BYT.my = S.u.map(([g, r]) => add('u:' + g, { y: 'w', k: 'my', g, r, n: '', my: 1 }));
  D.verbs.forEach(v => Object.keys(v.f).forEach(t => v.f[t].forEach((f, i) => add(`v:${v.id}:${t}:${i}`, { y: 'v', v, t, i, g: v.p[t][i] + ' ' + f, f, r: v.r[t][i] }))));
  D.rules.forEach(r => r.q.forEach((q, i) => add(`r:${r.id}:${i}`, { y: 'r', rule: r, q })));
}
build();
const TNAME = Object.fromEntries([...D.themes, ...D.pthemes, ['my', 'Мои слова']]);
const TENSE = { pr: 'настоящее', im: 'прошедшее (что делал)', ao: 'прошедшее (что сделал)', co: 'мог бы', fu: 'будущее' };
const TSHORT = { pr: 'Сейчас', im: 'Делал', ao: 'Сделал', co: 'Мог бы', fu: 'Будет' };
const VORDER = ['2.1:pr', '1.6:pr', '1.9:pr', '1.8:pr', '1.5:pr', '2.3:pr', '1.11:pr', '2.25b:pr', '2.25a:pr', '2.17:pr', '2.22:pr', '2.19:pr', '2.1:im', '1.13b:pr', '1.13a:pr', '1.6:im', '1.9:im', '2.18:pr', '2.9:pr', '2.16:pr', '2.1:fu', '2.26:ao', '2.2:ao', '2.22:ao', '2.13:ao', '2.26:fu', '2.31:pr', '2.7:pr'];
const VT = (() => { const all = []; ['pr', 'im', 'ao', 'fu', 'co'].forEach(t => D.verbs.forEach(v => v.f[t] && all.push(v.id + ':' + t))); return [...VORDER, ...all.filter(x => !VORDER.includes(x))]; })();
const verb = id => D.verbs.find(v => v.id === id);

/* ---------- звук ---------- */
const PK = {}; let AC, cur, prog = 0;
async function loadPack(k) {
  const [fn, size] = AU.packs[k], url = 'audio/' + fn;
  let c = null; try { c = await caches.open('kartuli-audio'); const h = await c.match(url); if (h) { PK[k] = await h.arrayBuffer(); if (PK[k].byteLength === size) { prog += size; return; } delete PK[k]; } } catch (e) { }
  const r = await fetch(url); if (!r.ok) throw 0;
  const buf = new Uint8Array(size); let o = 0;
  if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (; ;) { const { done, value } = await rd.read(); if (done) break; buf.set(value, o); o += value.length; prog += value.length; showLoad(); } }
  else { const b = new Uint8Array(await r.arrayBuffer()); buf.set(b); o = b.length; prog += o; }
  if (o !== size) throw 0; PK[k] = buf.buffer;
  try { c && await c.put(url, new Response(buf.slice().buffer, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) { }
}
const TOTAL = Object.values(AU.packs).reduce((a, p) => a + p[1], 0); let loadErr = 0, ready = 0, loading = 0;
async function loadAll() {
  if (loading || ready) return; loading = 1; loadErr = 0; prog = 0;
  try { for (const k of Object.keys(AU.packs)) if (!PK[k]) await loadPack(k); else prog += AU.packs[k][1]; ready = 1;
    try { const c = await caches.open('kartuli-audio'), keep = Object.values(AU.packs).map(p => p[0]); for (const q of await c.keys()) if (!keep.some(f => q.url.endsWith(f))) c.delete(q); } catch (e) { } }
  catch (e) { loadErr = 1; }
  loading = 0; showLoad();
}
function showLoad() { const e = $('#load'); if (e) { e.hidden = !!ready; e.textContent = loadErr ? 'Озвучка не догрузилась. Она докачается, когда появится интернет.' : `Загружаю озвучку, чтобы всё работало без интернета: ${Math.min(99, Math.round(prog / TOTAL * 100))}%`; } }
const has = g => { const a = AU.idx[g]; return !!(a && PK[a[0]]); };
const canSay = g => !!AU.idx[g];
async function say(g, btn) {
  const a = AU.idx[g]; if (!a) return; if (!PK[a[0]]) { if (btn) toast(loadErr ? 'Нет интернета, озвучка ещё не загружена.' : 'Озвучка ещё загружается, секунду.'); loadAll(); return; }
  try {
    if (!AC) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } AC = new (window.AudioContext || window.webkitAudioContext)(); }
    if (AC.state !== 'running') await AC.resume();
    const b = await AC.decodeAudioData(PK[a[0]].slice(a[1], a[1] + a[2]));
    if (cur) try { cur.stop(); } catch (e) { }
    const s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(); cur = s; window.__played = g;
    if (btn) { btn.classList.add('on'); s.onended = () => btn.classList.remove('on'); }
  } catch (e) { }
}
const auto = g => { if (S.set.snd) say(g); };
const sayB = (g, c = 'ib') => canSay(g) ? `<button class="${c}" data-say="${esc(g)}" aria-label="Послушать">${ic('say')}</button>` : '';

/* ---------- разметка мелочей ---------- */
function toast(t) { const o = $('.toast'); o && o.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3400); }
function affix(forms) {
  let p = 0; const a = forms, m = Math.min(...a.map(x => x.length)); while (p < m && a.every(x => x[p] === a[0][p])) p++;
  const rest = a.map(x => x.slice(p)), sh = rest.reduce((x, y) => x.length <= y.length ? x : y); let st = '';
  for (let i = 0; i < sh.length; i++) for (let j = sh.length; j > i + st.length; j--) { const q = sh.slice(i, j); if (rest.every(x => x.includes(q))) { st = q; break; } }
  if (p + st.length < 2) return a.map(esc);
  return rest.map((x, i) => { const q = st ? x.indexOf(st) : 0, b = s => s ? `<b>${s}</b>` : ''; return a[i].slice(0, p) + b(x.slice(0, q)) + x.slice(q, q + st.length) + b(x.slice(q + st.length)); });
}
function vtable(v, t) {
  const A = affix(v.f[t]);
  return `<table class="vt"><tbody>${A.map((h, i) => `<tr><td lang="ka">${v.p[t][i]}</td><td><div class="g" lang="ka">${h}</div><div class="r">${esc(v.r[t][i])}</div></td><td>${sayB(v.p[t][i] + ' ' + v.f[t][i])}</td></tr>`).join('')}</tbody></table>`;
}
function ruleBody(r) {
  return '<div class="rule">' + r.b.map(([k, x]) => k === 'p' ? `<p>${K(x)}</p>` : k === 't'
    ? `<table><thead><tr>${x[0].map(c => `<th>${K(c)}</th>`).join('')}</tr></thead><tbody>${x.slice(1).map(l => `<tr>${l.map(c => `<td>${K(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : `<ul class="rows ex">${x.map(([g, q]) => `<li class="w"><div class="m"><span class="g" lang="ka">${esc(g)}</span><span class="r">${esc(q)}</span></div>${sayB(g)}</li>`).join('')}</ul>`).join('') + '</div>';
}
const wrow = c => `<li class="w"><div class="m"><span class="g" lang="ka">${esc(c.g)}</span><span class="r">${esc(c.r)}</span>${c.n ? `<span class="n">${K(c.n)}</span>` : ''}</div>${box(c.id) >= 3 ? '<span class="st">знаю</span>' : ''}${sayB(c.g)}${c.my ? `<button class="ib" data-rm="${esc(c.g)}" aria-label="Удалить ${esc(c.g)}">${ic('bin')}</button>` : ''}</li>`;
const stat = l => { const k = l.filter(c => box(c.id) >= 3).length; return [k, l.length]; };
const drow = (go, t, d, icn, pc) => `<li><button class="row" data-go="${go}">${icn ? ic(icn, 'ic') : ''}<span class="m"><span class="t">${K(t)}</span><span class="d">${K(d)}</span>${pc ? `<span class="bar" style="display:block"><b style="width:${pc}%"></b></span>` : ''}</span>${ic('next')}</button></li>`;

/* ---------- экраны ---------- */
const app = $('#app'); let seg = 'w', view = 'home';
const TABS = [['home', 'Сегодня', 'sun'], ['words', 'Слова', 'book'], ['verbs', 'Глаголы', 'table'], ['rules', 'Правила', 'rule']];
function nav(c) { $('nav').innerHTML = `<div class="brand ser" lang="ka">ქართული</div>` + TABS.map(([k, t, i]) => `<button data-go="${k}" ${c === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></button>`).join('') + `<button class="more" data-go="set" ${c === 'set' ? 'aria-current="page"' : ''}>${ic('gear')}<span>Настройки</span></button>`; }
const head = (t, back) => `<div class="head">${back ? `<button class="back" data-go="${back}" aria-label="Назад">${ic('back')}</button>` : ''}<h1>${K(t)}</h1></div>`;

function plan() {
  const t = today(), due = { w: [], v: [], r: [] };
  for (const id in S.c) { const c = CARDS.get(id); if (c && S.c[id][1] <= t) due[c.y === 'p' ? 'w' : c.y].push(id); }
  const s = (a, n) => a.sort((x, y) => S.c[x][1] - S.c[y][1]).slice(0, n);
  const D1 = [...s(due.w, 14), ...s(due.v, 4), ...s(due.r, 3)];
  const pick = (list, by, i, n) => { for (let q = 0; q < list.length; q++) { const k = list[(i + q) % list.length][0], a = by[k].filter(c => !S.c[c.id]); if (a.length) return [k, a.slice(0, n)]; } return [null, []]; };
  const my = BYT.my.filter(c => !S.c[c.id]).slice(0, 4), np = Math.max(1, Math.round(S.set.n / 4));
  const [tk, nw] = pick(D.themes, BYT, S.ti, Math.max(1, S.set.n - np - my.length)), [pk, nph] = pick(D.pthemes, BYP, S.pi, np);
  const verbTurn = S.ses % 2 === 0; let vt = null, rule = null;
  if (verbTurn || S.ri >= D.rules.length) vt = VT[S.vi] || null; if (!vt && S.ri < D.rules.length) rule = D.rules[S.ri];
  return { due: D1, tk, nw: [...my, ...nw], pk, nph, vt, rule, more: due.w.length + due.v.length + due.r.length };
}
const V = {
  home() {
    const p = plan(), t = today(), done = S.days[t], nn = p.nw.length + p.nph.length;
    const wd = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], dow = (new Date().getDay() + 6) % 7;
    const hard = hardList().length, bits = [];
    if (p.due.length) bits.push(plural(p.due.length, 'карточка', 'карточки', 'карточек') + ' на повторение'); if (nn) bits.push(`${plural(nn, 'новое слово', 'новых слова', 'новых слов')}${p.tk ? ` по теме «${TNAME[p.tk]}»` : ''}`);
    if (p.vt) { const [i] = p.vt.split(':'); bits.push(`глагол «${verb(i).t}»`); } if (p.rule) bits.push(`правило «${p.rule.t}»`);
    const ios = /iPhone|iPad/.test(navigator.userAgent), sa = navigator.standalone || matchMedia('(display-mode: standalone)').matches, saf = /Macintosh/.test(navigator.userAgent) && /Safari/.test(navigator.userAgent) && !/Chrome|Firefox/.test(navigator.userAgent);
    const hint = !S.hint && !sa && (ios || saf) ? `<div class="note"><h2>Сначала добавьте иконку</h2><p>Так тренажёр откроется как обычное приложение, а прогресс точно не пропадёт.</p><ol>${ios ? '<li>Нажмите «Поделиться» (квадрат со стрелкой) в Safari.</li><li>Выберите «На экран „Домой“».</li><li>Дальше открывайте с иконки.</li>' : '<li>В меню Safari откройте «Файл».</li><li>Выберите «Добавить в Dock».</li><li>Дальше открывайте с иконки.</li>'}</ol><button class="txt" data-act="hint">Понятно, скрыть</button></div>` : '';
    return `<div class="cloth"><div class="top"><h1 class="hi ser" lang="ka">${done ? 'ყოჩაღ!' : 'გამარჯობა!'}</h1><button class="ib" data-go="set" aria-label="Настройки">${ic('gear')}</button></div>
      <p class="plan">${done ? 'Сегодня вы уже занимались. Можно ещё: ' : 'Сегодня: '}<b>${bits.join(', ') || 'всё пройдено, повторим трудное'}</b>.</p>
      <button class="go" data-act="start">${done ? 'Ещё одно занятие' : 'Начать, 10 минут'}</button>${hem()}</div>${hint}
      <p id="load" class="sm dim" style="margin-bottom:22px" ${ready ? 'hidden' : ''}></p>
      <section><h2>Эта неделя</h2><ul class="week">${wd.map((n, i) => { const on = S.days[t - dow + i]; return `<li class="${on ? 'on' : ''} ${i === dow ? 'now' : ''}"><i></i>${n}<span class="vh">${on ? ', занимались' : ''}</span></li>`; }).join('')}</ul></section>
      <section><h2>Потренировать отдельно</h2><ul class="rows">
      ${drow('do:ear', 'На слух', 'Слушаем и выбираем', 'ear')}${drow('do:build', 'Собрать фразу', 'Из слов в правильном порядке', 'tiles')}${drow('do:num', 'Числа', 'От одного до ста', 'num')}${hard ? drow('do:hard', 'Трудное', plural(hard, 'слово, где', 'слова, где', 'слов, где') + ' были ошибки', 'hard') : ''}</ul></section>`;
  },
  words() {
    const list = seg === 'w' ? D.themes : D.pthemes, by = seg === 'w' ? BYT : BYP;
    const rows = list.map(([k, t]) => { const [a, b] = stat(by[k]); return drow('t:' + k, t, a ? `знаю ${a} из ${b}` : plural(b, seg === 'w' ? 'слово' : 'фраза', seg === 'w' ? 'слова' : 'фразы', seg === 'w' ? 'слов' : 'фраз'), null, a / b * 100); }).join('');
    return `${head('Слова и фразы')}<div class="find">${ic('find')}<input class="field" id="q" type="search" placeholder="Найти: хлеб, პური или puri" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Поиск"></div><div id="res"></div>
      <div id="lst"><div class="seg">${[['w', 'Слова'], ['p', 'Фразы']].map(([k, t]) => `<button data-seg="${k}" aria-pressed="${seg === k}">${t}</button>`).join('')}</div>
      <ul class="rows" style="margin-bottom:22px">${BYT.my.length ? drow('t:my', 'Мои слова', plural(BYT.my.length, 'слово', 'слова', 'слов')) : ''}${drow('add', 'Добавить свои слова', 'Списком, как в тетради', 'plus')}</ul><ul class="rows cols">${rows}</ul></div>`;
  },
  t(k) {
    const l = BYT[k] || BYP[k]; const [a, b] = stat(l);
    return `${head(TNAME[k], 'words')}<p class="dim" style="margin:-10px 0 16px">${a ? `Знаете ${a} из ${b}` : plural(b, 'карточка', 'карточки', 'карточек')}</p>
      ${l.length ? `<div class="two" style="margin-bottom:22px"><button class="btn" data-go="do:theme:${k}">Тренировать</button><button class="btn alt" data-go="do:quick:${k}">Быстрая проверка</button></div>` : '<p>Здесь пока пусто.</p>'}<ul class="rows cols">${l.map(wrow).join('')}</ul>`;
  },
  add() {
    return `${head('Добавить слова', 'words')}<p style="margin-bottom:14px">Пишите как в тетради: слово, дефис, перевод. Каждое с новой строки.</p>
      <label class="vh" for="bulk">Слова</label><textarea class="field" id="bulk" placeholder="პური - хлеб&#10;ღვინო - вино" autocapitalize="off" spellcheck="false"></textarea>
      <p class="sm dim" id="cnt" style="margin:10px 0 16px">Озвучки у своих слов не будет, остальное работает так же.</p><button class="btn" data-act="addw">Добавить</button>`;
  },
  verbs() {
    const g = y => `<ul class="rows cols">${D.verbs.filter(v => v.y === y).map(v => { const c = Object.keys(v.f).flatMap(t => v.f[t].map((_, i) => ({ id: `v:${v.id}:${t}:${i}` }))), [a, b] = stat(c); return drow('v:' + v.id, v.n, v.t, null, a / b * 100); }).join('')}</ul>`;
    return `${head('Глаголы')}<section><h2>Кто делает</h2><p class="dim" style="margin-bottom:10px">Действия: ${K('მე ვ…')}</p>${g('v')}</section><section><h2>Кому нравится, хочется, болит</h2><p class="dim" style="margin-bottom:10px">Чувства и состояния: ${K('მე მ…')}</p>${g('m')}</section>`;
  },
  v(id, t) {
    const v = verb(id), T = Object.keys(v.f); t = v.f[t] ? t : T[0];
    return `${head(v.n, 'verbs')}<p class="dim" style="margin:-10px 0 16px">${esc(v.t)}</p>${T.length > 1 ? `<div class="seg">${T.map(k => `<button data-go="v:${id}:${k}" data-rep aria-pressed="${k === t}">${TSHORT[k]}</button>`).join('')}</div>` : ''}
      <p class="sm dim">Время: ${TENSE[t]}</p>${vtable(v, t)}<div class="two" style="margin-top:22px"><button class="btn" data-go="do:fill:${id}:${t}">Заполнить таблицу</button><button class="btn alt" data-go="do:verb:${id}">Все времена</button></div>`;
  },
  rules() {
    const G = [...new Set(D.rules.map(r => r.g))];
    return head('Правила') + G.map(g => `<section><h2>${g}</h2><ul class="rows">${D.rules.filter(r => r.g === g).map(r => { const [a, b] = r.q.length ? stat(r.q.map((_, i) => ({ id: `r:${r.id}:${i}` }))) : [0, 1]; return drow('r:' + r.id, r.t, r.s, null, a / b * 100); }).join('')}</ul></section>`).join('');
  },
  r(id) { const r = D.rules.find(x => x.id === id); return `${head(r.t, 'rules')}${ruleBody(r)}<button class="btn" data-go="do:rule:${id}">Проверить себя</button>${id === 'numbers' ? '<div style="height:12px"></div><button class="btn alt" data-go="do:num">Потренировать числа</button>' : ''}`; },
  set() {
    const sw = (k, t, d) => `<li class="set"><div class="m"><b id="l${k}">${t}</b><div class="sm dim">${d}</div></div><button class="sw" role="switch" aria-checked="${!!S.set[k]}" aria-labelledby="l${k}" data-sw="${k}"></button></li>`;
    return `${head('Настройки', 'home')}<section><h2>Занятие</h2><p style="margin-bottom:10px">Новых слов за раз</p><div class="seg">${[[5, 'Мало'], [8, 'Обычно'], [14, 'Много']].map(([n, t]) => `<button data-n="${n}" aria-pressed="${S.set.n === n}">${t}, ${n}</button>`).join('')}</div>
      <ul class="rows">${sw('snd', 'Произносить вслух', 'Слово звучит само, когда появляется')}${sw('type', 'Писать по-грузински', 'Знакомые слова набираем на грузинской клавиатуре')}${sw('big', 'Крупнее текст', 'Увеличить все надписи')}</ul></section>
      <section><h2>Прогресс на другом устройстве</h2><p style="margin-bottom:14px">На айфоне и на маке прогресс свой. Чтобы перенести: здесь скопируйте, на другом устройстве вставьте. Успехи сложатся, ничего не сотрётся.</p><div class="two"><button class="btn" data-act="copy">Скопировать</button><button class="btn alt" data-act="paste">Вставить</button></div><div id="tr"></div></section>
      <section><h2>О тренажёре</h2><ul class="rows">${drow('fixes', 'Что исправлено в конспекте', plural(D.fixes.length, 'правка', 'правки', 'правок') + ' в словах, глаголах и правилах')}</ul><p class="sm dim" style="margin-top:14px">Голос синтезированный: слова произносит программа, а не диктор. Если что-то звучит странно, верьте написанному.</p><button class="txt" data-act="reset" style="margin-top:14px">Начать всё заново</button></section>`;
  },
  fixes() {
    const G = [...new Set(D.fixes.map(f => f[0]))];
    return `${head('Что исправлено', 'set')}<p style="margin-bottom:22px">Слева было в конспекте, справа стало. Если с чем-то не согласны, скажите Диме, он поправит.</p>${G.map(g => `<section><h2>${g}</h2><ul class="fixes">${D.fixes.filter(f => f[0] === g).map(f => `<li><del>${K(f[1])}</del><br>${K(f[2])}</li>`).join('')}</ul></section>`).join('')}`;
  }
};
let pos = {};
function go(r, rep) {
  const [k, ...a] = r.split(':');
  if (k === 'do') return run(a);
  pos[view] = scrollY; const back = view !== r && ['words', 'verbs', 'rules', 'home'].includes(r); view = r;
  if (rep) history.replaceState({ r }, ''); else if (!history.state || history.state.r !== r) history.pushState({ r }, '');
  draw(back);
}
function draw(keep) {
  const [k, ...a] = view.split(':'); $('main').innerHTML = V[k](...a);
  nav({ t: 'words', add: 'words', v: 'verbs', r: 'rules', fixes: 'set' }[k] || k); showLoad(); scrollTo(0, keep ? pos[view] || 0 : 0);
}

/* ---------- подбор вариантов ---------- */
const toks = r => new Set(r.toLowerCase().replace(/ё/g, 'е').split(/[^а-я]+/).filter(x => x.length > 2));
const meets = (a, b) => { const A = toks(a), B = toks(b); for (const x of A) if (B.has(x)) return true; return a.toLowerCase() === b.toLowerCase(); };
function near(a, b) { let n = 0; const s = new Set(b); for (const x of new Set(a)) if (s.has(x)) n++; return n * 2 - Math.abs(a.length - b.length) + (a[0] === b[0] ? 1.5 : 0) + (a.slice(-2) === b.slice(-2) ? 1.5 : 0); }
function others(c, n, how) {
  const all = [...CARDS.values()].filter(x => x.y === c.y && x.id !== c.id && x.g !== c.g && !meets(x.r, c.r)), out = [];
  let pool = shuf(all.filter(x => x.k === c.k)); if (pool.length < n) pool = pool.concat(shuf(all));
  if (how === 'near') pool = shuf(all).map(x => [near(c.g, x.g), x]).sort((a, b) => b[0] - a[0]).slice(0, 9).map(x => x[1]), pool = shuf(pool);
  for (const x of pool) { if (out.length >= n) break; if (!out.some(o => o.g === x.g || meets(o.r, x.r))) out.push(x); }
  return out;
}

/* ---------- занятие ---------- */
const ses = $('#ses'); let Q = [], done = 0, first = {}, res, keyH = null, kind = '', again = null, misses = [];
const hardList = () => Object.keys(S.c).filter(id => { const c = CARDS.get(id), s = S.c[id]; return c && (c.y === 'w' || c.y === 'p') && s[3] > 0 && s[0] < 3; });
const T = (t, id, x) => Object.assign({ t, id }, x);
function task(id) { // вид задания зависит от того, насколько слово знакомо
  const c = CARDS.get(id), b = box(id) || 0;
  if (c.y === 'v') return T('vq', id); if (c.y === 'r') return T('rq', id);
  if (S.set.type && b >= 2 && c.g.length <= 14) return T('type', id);
  if (c.y === 'p') return b >= 2 && c.g.split(' ').length > 2 ? T('build', id) : b >= 4 ? T('rec', id) : T(b === 1 && has(c.g) ? 'l2r' : 'g2r', id);
  if (b <= 1) return T(rnd(2) && has(c.g) ? 'l2r' : 'g2r', id); if (b === 2) return T(has(c.g) ? 'l2g' : 'r2g', id); return b === 3 ? T('r2g', id) : T('rec', id);
}
function run(a) {
  const k = a[0]; kind = k; again = a; Q = []; misses = [];
  if (k === 'today') {
    const p = again.p = plan(), nw = p.nw.map(c => T('new', c.id)), np = p.nph.map(c => T('new', c.id)), due = shuf(p.due.map(task)); let extra = [];
    if (p.vt) { const [i, t] = p.vt.split(':'); extra = [T('vshow', null, { v: i, tn: t }), ...shuf([0, 1, 2, 3, 4, 5]).slice(0, 3).map(n => T('vq', `v:${i}:${t}:${n}`, { fresh: 1 }))]; }
    if (p.rule) extra = [T('rshow', null, { r: p.rule }), ...shuf(p.rule.q.map((_, n) => n)).slice(0, 3).map(n => T('rq', `r:${p.rule.id}:${n}`, { fresh: 1 }))];
    const h = Math.ceil(due.length / 2); Q = [...due.slice(0, h), ...nw, ...extra, ...np, ...due.slice(h)];
    if (!Q.length) Q = shuf(hardList()).slice(0, 15).map(task); if (!Q.length) Q = shuf([...CARDS.values()].filter(c => c.y === 'w')).slice(0, 15).map(c => T('rec', c.id));
  }
  if (k === 'theme') { const l = BYT[a[1]] || BYP[a[1]], t = today(), d = shuf(l.filter(c => S.c[c.id] && (S.c[c.id][1] <= t || box(c.id) < 3))).slice(0, 8), n = l.filter(c => !S.c[c.id]).slice(0, 8); Q = [...d.map(c => task(c.id)), ...n.map(c => T('new', c.id))]; if (!Q.length) Q = shuf(l).slice(0, 14).map(c => T('rec', c.id, { soft: 1 })); }
  if (k === 'quick') { const l = BYT[a[1]] || BYP[a[1]], n = l.filter(c => !S.c[c.id]); Q = (n.length ? n : shuf(l)).slice(0, 40).map(c => T('new', c.id, { quick: 1 })); }
  if (k === 'ear') { const known = [...CARDS.values()].filter(c => c.y === 'w' && S.c[c.id] && has(c.g)), pool = known.length >= 12 ? known : [...CARDS.values()].filter(c => c.y === 'w' && has(c.g)); if (!pool.length) return toast('Озвучка ещё загружается, попробуйте через минуту.'); Q = shuf(pool).slice(0, 14).map((c, i) => T(i % 2 ? 'l2g' : 'l2r', c.id, { soft: 1 })); }
  if (k === 'build') Q = shuf([...CARDS.values()].filter(c => c.y === 'p' && c.g.split(' ').length > 2)).slice(0, 10).map(c => T('build', c.id, { soft: 1 }));
  if (k === 'hard') Q = shuf(hardList()).slice(0, 16).map(task);
  if (k === 'num') Q = Array.from({ length: 14 }, (_, i) => { const n = i < 5 ? 1 + rnd(20) : 21 + rnd(79); return T('num', null, { n, m: i % 3 === 2 && has(D.nums[n]) ? 'l' : i % 2 ? 'g' : 'd' }); });
  if (k === 'rule') { const r = D.rules.find(x => x.id === a[1]); let q = r.q.map((_, i) => i); if (r.q[0] && r.q[0].l && !has(r.q[0].l)) return toast('Озвучка ещё загружается, попробуйте через минуту.'); Q = shuf(q).map(n => T('rq', `r:${r.id}:${n}`)); }
  if (k === 'verb') { const v = verb(a[1]), l = []; Object.keys(v.f).forEach(t => shuf([0, 1, 2, 3, 4, 5]).slice(0, Object.keys(v.f).length > 2 ? 3 : 5).forEach(n => l.push(T('vq', `v:${v.id}:${t}:${n}`)))); Q = shuf(l); }
  if (k === 'fill') Q = [T('fill', null, { v: a[1], tn: a[2] })];
  if (!Q.length) return toast('Здесь пока нечего тренировать.');
  done = 0; first = {}; res = { ok: 0, all: 0, nw: 0 }; ses.hidden = false; document.body.style.overflow = 'hidden'; app.inert = true;
  history.pushState({ r: view, s: 1 }, ''); step();
}
function close(pop) { ses.hidden = true; ses.innerHTML = ''; document.body.style.overflow = ''; app.inert = false; keyH = null; if (cur) try { cur.stop(); } catch (e) { } if (!pop && history.state && history.state.s) history.back(); draw(true); }
function frame(ask, inner, foot = '') {
  const pc = Math.round(done / (done + Q.length) * 100);
  ses.innerHTML = `<div class="stop"><button class="ib" data-act="quit" aria-label="Закончить занятие">${ic('x')}</button><div class="bar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100" aria-label="Пройдено"><b style="width:${pc}%"></b></div></div>
    <div class="body"><div class="in">${ask ? `<h2 class="ask">${ask}</h2>` : ''}${inner}</div></div><div class="foot" ${foot ? '' : 'hidden'}><div>${foot}</div></div>`;
}
const G = (g, x = '') => `<div class="G ser ${g.length > 22 ? 'xl' : g.length > 11 ? 'l' : ''} ${x}" lang="ka">${esc(g)}</div>`;
function mark(t, ok) { // первая попытка за занятие решает, когда слово вернётся
  res.all++; if (ok) res.ok++; const id = t.id; if (!id) return;
  if (!ok && !misses.includes(id)) misses.push(id);
  if (t.soft && ok) return; if (first[id] == null) { first[id] = ok; if (!t.lrn) grade(id, ok, false); else if (ok) { S.c[id] = [Math.max(1, box(id) || 0), today() + 1, now(), (S.c[id] || [])[3] || 0]; save(); } }
}
function result(ok, title, txt, g) {
  const f = $('.foot', ses); f.hidden = false; f.className = 'foot ' + (ok ? 'good' : 'bad');
  f.firstElementChild.innerHTML = `<div class="msg" role="status"><b>${ok ? title || 'Верно' : title || 'Не совсем'}</b>${txt || ''}</div><button class="btn" data-act="next">Дальше</button>`;
  if (g) auto(g); keyH = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
}
function next() { done++; Q.shift(); step(); }
const later = (t, n) => Q.splice(Math.min(Q.length, n), 0, t);
function choose(t, ask, face, opts, right, o = {}) {
  frame(ask, `<div class="face">${face}</div><div class="opts ${o.grid ? 'g' : ''}">${opts.map((x, i) => `<button class="opt" data-i="${i}"><span>${K(x)}</span><em></em></button>`).join('')}</div>`);
  const pick = i => {
    const B = [...ses.querySelectorAll('.opt')]; if (!B[i] || $('.done', ses)) return; $('.opts', ses).classList.add('done'); const ok = opts[i] === right;
    B.forEach((b, j) => { if (opts[j] === right) { b.classList.add('ok'); $('em', b).textContent = 'верно'; } }); if (!ok) { B[i].classList.add('no'); $('em', B[i]).textContent = 'ваш ответ'; }
    mark(t, ok); if (!ok && t.id) later(Object.assign({}, t, { rep: 1 }), 5); result(ok, '', o.after || '', o.say);
  };
  ses.querySelectorAll('.opt').forEach((b, i) => b.onclick = () => pick(i)); keyH = e => { const n = +e.key; if (n >= 1 && n <= opts.length) pick(n - 1); };
}
function step() {
  keyH = null; if (!Q.length) return finish(); const t = Q[0], c = t.id && CARDS.get(t.id); if (t.id && !c) return next(); TASK[t.t](t, c); const b = $('.body', ses); if (b) b.scrollTop = 0;
}
const pair = c => `<span class="g" lang="ka">${esc(c.g)}</span> ${esc(c.r)}${c.n ? `<br><span class="sm dim">${K(c.n)}</span>` : ''}`;
const TASK = {
  new(t, c) {
    frame(t.quick ? 'Знаете это слово?' : c.my ? 'Ваше слово' : `Новое: ${TNAME[c.k].toLowerCase()}`, `<div class="face">${G(c.g)}${sayB(c.g, 'say')}<div class="R" id="rv" hidden>${esc(c.r)}</div>${c.n ? `<div class="sub" id="rn" hidden>${K(c.n)}</div>` : ''}</div>`, '<button class="btn" data-x>Показать перевод</button>'); auto(c.g);
    const show = () => {
      $('#rv').hidden = false; const n = $('#rn'); if (n) n.hidden = false; const f = $('.foot>div', ses); f.innerHTML = '<div class="two"><button class="btn alt" data-a="0">Не знаю</button><button class="btn" data-a="1">Знаю</button></div>';
      const go = ok => { if (ok) { grade(c.id, true, true); first[c.id] = true; } else { S.c[c.id] = [0, today(), now(), 0]; save(); res.nw++; later(T('g2r', c.id, { lrn: 1 }), 4); if (!t.quick) later(T(has(c.g) ? 'l2g' : 'r2g', c.id, { lrn: 1 }), 9); } next(); };
      f.querySelectorAll('[data-a]').forEach(b => b.onclick = () => go(+b.dataset.a)); keyH = e => { if (e.key === '1') go(0); if (e.key === '2' || e.key === 'Enter') { e.preventDefault(); go(1); } };
    };
    $('[data-x]', ses).onclick = show; keyH = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } };
  },
  rec(t, c) {
    frame('Скажите по-грузински вслух', `<div class="face"><div class="R">${esc(c.r)}</div><div id="rv" hidden>${G(c.g)}</div><div id="sb" hidden>${sayB(c.g, 'say')}</div></div>`, '<button class="btn" data-x>Проверить</button>');
    const show = () => {
      $('#rv').hidden = $('#sb').hidden = false; auto(c.g); const f = $('.foot>div', ses); f.innerHTML = '<div class="two"><button class="btn alt" data-a="0">Не вспомнил</button><button class="btn" data-a="1">Вспомнил</button></div>';
      const go = ok => { mark(t, !!ok); if (!ok) later(T('r2g', c.id, { rep: 1 }), 5); next(); };
      f.querySelectorAll('[data-a]').forEach(b => b.onclick = () => go(+b.dataset.a)); keyH = e => { if (e.key === '1') go(0); if (e.key === '2' || e.key === 'Enter') { e.preventDefault(); go(1); } };
    };
    $('[data-x]', ses).onclick = show; keyH = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } };
  },
  g2r(t, c) { choose(t, 'Что это значит?', G(c.g) + sayB(c.g, 'say'), shuf([c, ...others(c, 3)]).map(x => x.r), c.r, { after: pair(c) }); auto(c.g); },
  l2r(t, c) { if (!has(c.g)) return TASK.g2r(t, c); choose(t, 'Послушайте. Что это значит?', sayB(c.g, 'say huge'), shuf([c, ...others(c, 3)]).map(x => x.r), c.r, { after: pair(c) }); say(c.g); },
  r2g(t, c) { choose(t, 'Как это по-грузински?', `<div class="R">${esc(c.r)}</div>`, shuf([c, ...others(c, 3)]).map(x => x.g), c.g, { say: c.g, after: pair(c), grid: c.y === 'w' }); },
  l2g(t, c) { if (!has(c.g)) return TASK.r2g(t, c); choose(t, 'Что вы услышали?', sayB(c.g, 'say huge'), shuf([c, ...others(c, 3, 'near')]).map(x => x.g), c.g, { after: pair(c), grid: c.y === 'w' }); say(c.g); },
  num(t) {
    const g = D.nums[t.n], s = new Set([t.n]); for (const x of shuf([t.n + 10, t.n - 10, t.n + 20, t.n - 20, t.n + 1, t.n - 1, t.n + 2])) if (s.size < 4 && x > 0 && x <= 100) s.add(x); const N = shuf([...s]);
    if (t.m === 'd') choose(t, 'Как сказать это число?', `<div class="G">${t.n}</div>`, N.map(n => D.nums[n]), g, { say: g, after: `${t.n}: ${K(g)}`, grid: 1 });
    else { choose(t, t.m === 'l' ? 'Какое число вы услышали?' : 'Какое это число?', t.m === 'l' ? sayB(g, 'say huge') : G(g) + sayB(g, 'say'), N.map(String), String(t.n), { after: `${t.n}: ${K(g)}`, grid: 1 }); t.m === 'l' ? say(g) : auto(g); }
  },
  vshow(t) { const v = verb(t.v); frame('Глагол сегодня', `<h1 style="margin:6px 0 2px">${K(v.n)}</h1><p class="dim" style="margin-bottom:12px">${esc(v.t)}. Время: ${TENSE[t.tn]}. Синим выделено то, что меняется.</p>${vtable(v, t.tn)}`, '<button class="btn" data-x>Запомнил, проверим</button>'); $('[data-x]', ses).onclick = next; keyH = e => { if (e.key === 'Enter') next(); }; },
  rshow(t) { frame('Правило сегодня', `<h1 style="margin:6px 0 14px">${K(t.r.t)}</h1>${ruleBody(t.r)}`, '<button class="btn" data-x>Понятно, проверим</button>'); $('[data-x]', ses).onclick = next; keyH = e => { if (e.key === 'Enter') next(); }; },
  vq(t, c) {
    const f = c.v.f[c.t], o = new Set([c.f]); const ot = shuf(Object.keys(c.v.f).filter(k => k !== c.t)); if (ot[0]) o.add(c.v.f[ot[0]][c.i]); for (const x of shuf(f)) if (o.size < 4) o.add(x);
    choose(t, 'Выберите форму глагола', `<div class="R">${esc(c.r)}</div><div class="sub">${K(c.v.n)}, время ${TENSE[c.t]}</div>`, shuf([...o]), c.f, { say: c.g, after: pair(c), grid: 1 });
  },
  rq(t, c) {
    const q = c.q; if (q.l) { if (!has(q.l)) return next(); choose(t, q.q, sayB(q.l, 'say huge'), shuf(q.o), q.o[0], {}); return say(q.l); }
    const L = q.q.length; choose(t, K(c.rule.t), `<div class="R" style="${L > 46 ? 'font-size:1.35rem' : ''}">${K(q.q).replace(/_{3}/g, '<span aria-label="пропуск">____</span>')}</div>`, shuf(q.o), q.o[0], { say: q.s, after: K(q.e) });
  },
  build(t, c) {
    const w = c.g.replace(/[?!.,]/g, '').split(' '), pool = shuf(w.map((x, i) => [x, i])), put = [];
    frame('Соберите фразу', `<div class="face"><div class="R">${esc(c.r)}</div><div class="line tiles" id="ln" aria-label="Ваша фраза"></div></div><div class="tiles" id="pl"></div>`);
    const dr = () => {
      $('#ln').innerHTML = put.map((p, i) => `<button class="tile" lang="ka" data-u="${i}">${esc(pool[p][0])}</button>`).join(''); $('#pl').innerHTML = pool.map((p, i) => `<button class="tile" lang="ka" data-p="${i}" ${put.includes(i) ? 'disabled' : ''}>${esc(p[0])}</button>`).join('');
      $('#ln').querySelectorAll('button').forEach(b => b.onclick = () => { put.splice(+b.dataset.u, 1); dr(); }); $('#pl').querySelectorAll('button').forEach(b => b.onclick = () => { put.push(+b.dataset.p); dr(); });
      if (put.length === w.length) { const ok = put.map(p => pool[p][0]).join(' ') === w.join(' '); ses.querySelectorAll('.tile').forEach(b => { b.onclick = null; b.style.pointerEvents = 'none'; }); mark(t, ok); if (!ok) later(Object.assign({}, t, { rep: 1 }), 4); result(ok, '', `<span lang="ka">${esc(c.g)}</span>`, c.g); }
    }; dr();
  },
  type(t, c) {
    let s = ''; const goal = c.g.replace(/[?!.,-]/g, '').trim(), R = ['ქწერტყუიოპ', 'ასდფგჰჯკლ', 'ზხცვბნმ', 'ჭღთშჟძჩ'];
    const M = { q: 'ქ', w: 'წ', e: 'ე', r: 'რ', t: 'ტ', y: 'ყ', u: 'უ', i: 'ი', o: 'ო', p: 'პ', a: 'ა', s: 'ს', d: 'დ', f: 'ფ', g: 'გ', h: 'ჰ', j: 'ჯ', k: 'კ', l: 'ლ', z: 'ზ', x: 'ხ', c: 'ც', v: 'ვ', b: 'ბ', n: 'ნ', m: 'მ', W: 'ჭ', R: 'ღ', T: 'თ', S: 'შ', J: 'ჟ', Z: 'ძ', C: 'ჩ' };
    frame('Напишите по-грузински', `<div class="face"><div class="R">${esc(c.r)}</div><div class="line G l ser" lang="ka" id="tx" aria-live="polite"></div></div><div class="kb" lang="ka">${R.map((r, i) => `<div>${[...r].map(k => `<button data-k="${k}">${k}</button>`).join('')}${i === 3 ? `<button data-k="<" aria-label="Стереть">${ic('del')}</button>` : ''}</div>`).join('')}${goal.includes(' ') ? '<div><button data-k=" " style="max-width:260px;font-size:.85rem">пробел</button></div>' : ''}</div>`, '<button class="btn" data-x>Проверить</button>');
    const put = k => { if (k === '<') s = s.slice(0, -1); else if (s.length < 40) s += k; $('#tx').textContent = s; }, chk = () => { if (!s) return; const ok = s.trim().replace(/\s+/g, ' ') === goal; ses.querySelectorAll('.kb button').forEach(b => b.disabled = true); mark(t, ok); if (!ok) later(Object.assign({}, t, { rep: 1 }), 5); result(ok, '', ok ? pair(c) : 'Правильно: ' + pair(c), c.g); };
    ses.querySelectorAll('[data-k]').forEach(b => b.onclick = () => put(b.dataset.k)); $('[data-x]', ses).onclick = chk;
    keyH = e => { if (e.key === 'Enter') return chk(); if (e.key === 'Backspace') { e.preventDefault(); return put('<'); } if (e.key === ' ') { e.preventDefault(); if (goal.includes(' ')) put(' '); return; } const k = M[e.key] || M[e.key.toLowerCase()] || (/^[\u10d0-\u10f0]$/.test(e.key) ? e.key : ''); if (k && !e.metaKey && !e.ctrlKey) put(k); };
  },
  fill(t) {
    const v = verb(t.v), F = v.f[t.tn], P = v.p[t.tn], ch = shuf(F.map((x, i) => i)); let at = 0, bad = 0, badAt = {};
    frame(`Расставьте формы: ${esc(v.t)}, ${TENSE[t.tn]}`, `<table class="vt" id="ft"><tbody>${F.map((f, i) => `<tr data-r="${i}"><td lang="ka">${P[i]}</td><td><span class="g slot" lang="ka"></span><div class="r">${esc(v.r[t.tn][i])}</div></td></tr>`).join('')}</tbody></table>`, `<div class="tiles">${ch.map(i => `<button class="tile" lang="ka" data-f="${i}">${esc(F[i])}</button>`).join('')}</div>`);
    const A = affix(F), hl = () => ses.querySelectorAll('tr').forEach((r, i) => r.classList.toggle('act', i === at)); hl();
    ses.querySelectorAll('.tile').forEach(b => b.onclick = () => {
      if (F[+b.dataset.f] !== F[at]) { bad++; badAt[at] = 1; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      b.disabled = true; $(`[data-r="${at}"] .slot`, ses).innerHTML = A[at]; auto(P[at] + ' ' + F[at]); const id = `v:${v.id}:${t.tn}:${at}`; if (first[id] == null) { first[id] = 1; grade(id, !badAt[at], false); }
      at++; hl(); const ar = $(`[data-r="${at}"]`, ses); if (ar) ar.scrollIntoView({ block: 'nearest' }); if (at === 6) { res.all++; if (!bad) res.ok++; result(true, bad ? 'Готово' : 'Без единой ошибки', bad ? `Промахов: ${bad}. Повторите таблицу ещё раз, и запомнится.` : ''); }
    });
  }
};
function finish() {
  S.days[today()] = (S.days[today()] || 0) + 1;
  if (kind === 'today') { const p = again.p; S.ses++; S.ti++; S.pi++; if (p.vt) S.vi++; if (p.rule) S.ri++; } save();
  const pc = res.all ? Math.round(res.ok / res.all * 100) : 100, ms = misses.map(i => CARDS.get(i)).filter(c => c && c.g).slice(0, 8); done = 1; Q = [];
  frame('', `<div class="fin">${hem()}<h1 class="ser" lang="ka" style="font-size:2.6rem;margin-bottom:8px">ყოჩაღ!</h1><p style="font-size:var(--s3);font-weight:600">Молодец, занятие закончено.</p><p class="dim" style="margin-top:8px">${res.all ? `Верных ответов: ${res.ok} из ${res.all}.` : ''} ${res.nw ? `Новых слов: ${res.nw}, завтра повторим.` : ''}</p>
    ${ms.length ? `<section style="margin-top:28px"><h2 style="margin-bottom:10px">Стоит повторить</h2><ul class="rows">${ms.map(wrow).join('')}</ul></section>` : pc === 100 && res.all ? '<p style="margin-top:20px">Ни одной ошибки.</p>' : ''}</div>`, `<div class="two"><button class="btn alt" data-act="more">Ещё раз</button><button class="btn" data-act="quit">Закончить</button></div>`); keyH = null;
}

/* ---------- перенос прогресса ---------- */
const pack = () => 'KARTULI1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))) + '.END';
function merge(txt) {
  const m = String(txt).replace(/\s/g, '').match(/KARTULI1\.([A-Za-z0-9+/=]+)\.END/); if (!m) throw 0; const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (!o || typeof o.c !== 'object') throw 0;
  for (const id in o.c) { const a = o.c[id]; if (Array.isArray(a) && a.length >= 4 && a.every(Number.isFinite) && (!S.c[id] || S.c[id][2] < a[2])) S.c[id] = a.slice(0, 4); }
  for (const d in o.days || {}) S.days[d] = Math.max(S.days[d] || 0, +o.days[d] || 0);
  for (const w of o.u || []) if (Array.isArray(w) && w[0] && w[1] && !S.u.some(x => x[0] === w[0])) S.u.push([String(w[0]), String(w[1])]);
  for (const k of ['ses', 'ti', 'pi', 'vi', 'ri']) S[k] = Math.max(S[k], +o[k] || 0); save(); build();
}
const took = t => { try { merge(t); toast('Прогресс перенесён.'); draw(); } catch (e) { toast('Это не похоже на прогресс. Скопируйте его ещё раз на другом устройстве.'); } };
function parseWords(t) { const out = [], bad = []; t.split('\n').forEach(l => { l = l.replace(/^\s*[\d.)]+\s*/, '').trim(); if (!l) return; const m = l.match(/^(.+?)\s*(?:\s[-–—=]\s?|[–—=]|\t|-\s)\s*(.+)$/); if (!m) return bad.push(l); let [, a, b] = m; if (!/[\u10d0-\u10f0]/.test(a) && /[\u10d0-\u10f0]/.test(b)) [a, b] = [b, a]; if (!/[\u10d0-\u10f0]/.test(a)) return bad.push(l); out.push([a.trim(), b.trim()]); }); return { out, bad }; }

/* ---------- поиск ---------- */
const TR = { ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: 'k', ლ: 'l', მ: 'm', ნ: 'n', ო: 'o', პ: 'p', ჟ: 'zh', რ: 'r', ს: 's', ტ: 't', უ: 'u', ფ: 'p', ქ: 'k', ღ: 'gh', ყ: 'q', შ: 'sh', ჩ: 'ch', ც: 'ts', ძ: 'dz', წ: 'ts', ჭ: 'ch', ხ: 'kh', ჯ: 'j', ჰ: 'h' };
const lat = s => [...s].map(c => TR[c] || c).join('');
function search(q) {
  q = q.trim().toLowerCase().replace(/ё/g, 'е'); const R = $('#res'), L = $('#lst'); L.hidden = !!q; if (!q) return R.innerHTML = '';
  const la = /^[a-z' ]+$/.test(q), hit = []; for (const c of CARDS.values()) { if (c.y === 'r') continue; const r = c.r.toLowerCase().replace(/ё/g, 'е'), g = la ? lat(c.g) : c.g, a = g.includes(q) ? (g.startsWith(q) ? 0 : 2) : r.includes(q) ? (r === q ? 0 : r.startsWith(q) ? 1 : new RegExp('(^|[^а-я])' + q.replace(/[^а-яa-z0-9 ]/g, '.')).test(r) ? 2 : 3) : -1; if (a >= 0) hit.push([a + (c.y === 'v' ? .5 : 0), c]); }
  hit.sort((a, b) => a[0] - b[0]); R.innerHTML = hit.length ? `<p class="sm dim" style="margin-bottom:8px">Нашлось: ${hit.length}</p><ul class="rows">${hit.slice(0, 40).map(h => wrow(h[1])).join('')}</ul>` : '<p>Такого слова нет. Его можно добавить в «Мои слова».</p><button class="btn alt" data-go="add" style="margin-top:14px">Добавить слово</button>';
}

/* ---------- события ---------- */
const ACT = {
  start: () => run(['today']), next, quit: () => close(),
  more() { if (history.state && history.state.s) history.back(); const a = again.slice(); addEventListener('popstate', () => setTimeout(() => run(a)), { once: true }); },
  hint() { S.hint = 1; save(); draw(true); },
  addw() { const { out, bad } = parseWords($('#bulk').value); if (!out.length) return toast('Не нашёл пар «слово - перевод». Проверьте дефис и грузинское слово.'); let n = 0; out.forEach(w => { if (!S.u.some(x => x[0] === w[0]) && !CARDS.has('w:' + w[0]) && !CARDS.has('p:' + w[0])) { S.u.push(w); n++; } }); save(); build(); if (bad.length) { $('#bulk').value = bad.join('\n'); toast(`Добавлено: ${n}. Не разобрал строк: ${bad.length}, они остались в поле.`); } else { toast(n ? `Добавлено: ${n}` : 'Эти слова уже есть.'); go('t:my'); } },
  async copy() { const t = pack(); try { await navigator.clipboard.writeText(t); toast('Скопировано. Теперь откройте тренажёр на другом устройстве и нажмите «Вставить».'); } catch (e) { $('#tr').innerHTML = `<p style="margin:14px 0 8px">Выделите всё и скопируйте:</p><textarea class="field" readonly aria-label="Код прогресса">${t}</textarea>`; $('#tr textarea').select(); } },
  async paste() { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { } if (/KARTULI1/.test(t)) return took(t); $('#tr').innerHTML = '<p style="margin:14px 0 8px">Вставьте скопированное сюда:</p><textarea class="field" id="ptx" aria-label="Код прогресса"></textarea><button class="btn" data-act="pasted" style="margin-top:12px">Перенести</button>'; $('#ptx').focus(); },
  pasted() { took($('#ptx').value); },
  reset(b) { if (b.dataset.sure) { const u = S.u, s = S.set; S = S0(); S.u = u; S.set = s; S.hint = 1; save(); toast('Прогресс очищен. Ваши слова остались.'); return go('home'); } b.dataset.sure = 1; b.textContent = 'Точно стереть прогресс? Нажмите ещё раз'; }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.say) return say(d.say, b); if (d.act) return ACT[d.act](b); if (d.go) return go(d.go, 'rep' in d);
  if (d.seg) { seg = d.seg; return draw(true); } if (d.n) { S.set.n = +d.n; save(); return draw(true); }
  if (d.sw) { S.set[d.sw] = S.set[d.sw] ? 0 : 1; save(); b.setAttribute('aria-checked', !!S.set[d.sw]); document.documentElement.classList.toggle('big', !!S.set.big); return; }
  if (d.rm) { S.u = S.u.filter(x => x[0] !== d.rm); delete S.c['u:' + d.rm]; save(); build(); draw(true); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') search(e.target.value); if (e.target.id === 'bulk') { const n = parseWords(e.target.value).out.length; $('#cnt').textContent = n ? `Распознано: ${plural(n, 'слово', 'слова', 'слов')}` : 'Озвучки у своих слов не будет, остальное работает так же.'; } });
document.addEventListener('keydown', e => { if (ses.hidden) return; if (e.key === 'Escape') return close(); if (e.key === 'Enter' && document.activeElement && document.activeElement.closest('#ses button') && !document.activeElement.matches('.btn')) return; if (keyH) keyH(e); });
addEventListener('popstate', e => { if (!ses.hidden) return close(true); view = (e.state && e.state.r) || 'home'; draw(true); });
addEventListener('online', loadAll); document.addEventListener('visibilitychange', () => { if (!document.hidden && ses.hidden && view === 'home') draw(true); });
document.documentElement.classList.toggle('big', !!S.set.big);
history.replaceState({ r: 'home' }, ''); draw(); loadAll();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
