{
const KEY = 'math-rules-v1', NEW_PER_DAY = 3;
const $ = s => document.querySelector(s), m = $('#m');
const byId = Object.fromEntries(RULES.map(r => [r.id, r]));

const fig = r => r.fig ? `<svg viewBox="0 0 230 152" aria-hidden="true">${FIG[r.fig]}</svg>` : '';

// ---- Saved state. cards[id]: {s, d, last, due, n} once graded, or {} once only taught.
const fresh0 = () => ({ cards: {}, shift: 0, newDay: 0, newN: 0, grades: [6, 7, 8] });
let st = fresh0();
try {
  const o = JSON.parse(localStorage.getItem(KEY));
  if (o && o.cards) {
    st.shift = +o.shift || 0; st.newDay = +o.newDay || 0; st.newN = +o.newN || 0;
    if (Array.isArray(o.grades)) { const g = GRADES.map((_, k) => k).filter(k => o.grades.includes(k)); if (g.length) st.grades = g; }
    for (const id in o.cards) if (byId[id]) st.cards[id] = o.cards[id];
  }
} catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + st.shift; };

// New rules come from the picked grades, lowest grade first, one topic at a time in rotation.
const picked = () => RULES.filter(r => st.grades.includes(r.g));
const order = () => {
  const p = picked().sort((a, b) => a.g - b.g), g = Object.keys(TOPICS).map(t => p.filter(r => r.t === t)), out = [];
  for (let k = 0; out.length < p.length; k++) for (const x of g) if (x[k]) out.push(x[k].id);
  return out;
};
const unseen = () => order().filter(id => !st.cards[id]);

// ---- Today's queue
let q = [], done = 0, extra = 0, tally = null, startT = 0;
function build() {
  const d = today(), all = Object.entries(st.cards);
  if (st.newDay !== d) { st.newDay = d; st.newN = 0; }
  // Most-forgotten first, then avoid two of the same topic in a row.
  const due = all.filter(([, c]) => c.s && c.due <= d).sort((a, b) => FSRS.recall(d - a[1].last, a[1].s) - FSRS.recall(d - b[1].last, b[1].s)).map(([id]) => id);
  const mixed = [];
  while (due.length) {
    const prev = mixed.length && byId[mixed[mixed.length - 1]].t;
    mixed.push(due.splice(Math.max(0, due.findIndex(id => byId[id].t !== prev)), 1)[0]);
  }
  const rev = [...mixed, ...all.filter(([, c]) => !c.s).map(([id]) => id)].map(id => ({ id, mode: 'test' }));
  const fresh = unseen().slice(0, Math.max(0, NEW_PER_DAY + extra - st.newN)).map(id => ({ id, mode: 'learn' }));
  q = [];
  while (rev.length || fresh.length) { q.push(...rev.splice(0, 2)); if (fresh.length) q.push(fresh.shift()); }
  done = 0; tally = { rules: new Set(), right: 0, asked: 0 }; startT = Date.now();
}
const later = item => q.splice(Math.min(3, q.length), 0, item);
function grade(id, g) {
  const old = st.cards[id];
  st.cards[id] = { ...FSRS.next(old && old.s ? old : null, g, today()), n: (old && old.n || 0) + 1 };
  save();
}

// ---- Screens. keys maps a key to what it does on this screen.
let keys = {}, timer = 0;
const btn = (id, label, main) => `<button id="${id}" class="${main ? 'main' : ''}">${label}</button>`;
function show(html, on = {}, foot = true) {
  clearTimeout(timer);
  m.innerHTML = html; keys = {};
  for (const [id, [ks, fn]] of Object.entries(on)) { const b = $('#' + id); if (b) b.onclick = fn; for (const k of ks) keys[k] = fn; }
  const pct = done + q.length ? 100 * done / (done + q.length) : 100;
  $('#bar i').style.width = pct + '%'; $('#bar').setAttribute('aria-valuenow', Math.round(pct));
  document.body.classList.remove('list');
  $('#f').innerHTML = foot ? '<button class="link" id="all">All cards</button>' : '';
  if (foot) $('#all').onclick = list;
  const h = m.querySelector('h1'); if (h && !m.querySelector('input')) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  scrollTo(0, 0);
}
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  const fn = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (fn) { e.preventDefault(); fn(); }
});
const GO = [' ', 'Enter'];
const words = r => r.words ? `<dl class="words">${r.words.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>` : '';
const brief = r => { const p = r.pic || fig(r); return `${words(r)}<div class="rule">${r.rule}</div><div class="${p || r.html ? 'duo' : ''}">${r.html ? `<div>${r.html}</div>` : p}<div class="ex"><span>Example</span>${r.ex}</div></div>`; };
const walk = r => LESSONS[r.id] || DEMOS[r.id];
const body = r => `${brief(r)}<p class="why">${r.why}</p>`;

function next() {
  if (!q.length) return finish();
  const it = q[0], r = byId[it.id], c = st.cards[it.id];
  if (it.mode === 'learn') return learn(it, r);
  // Every other review of a known rule shows only the problem, so the student has to pick the rule.
  if (it.mode === 'test' && c && c.n >= 2 && c.n % 2 === 0) return problem(it, r, { had: true, cold: true });
  ask(it, r);
}
function advance() { q.shift(); done++; next(); }

function learn(it, r) {
  const teach = () => {
    st.cards[r.id] = st.cards[r.id] || {}; st.newN++; save();
    explain(r, () => problem(it, r, { guided: true }));
  };
  show(`<h1>${r.ask}</h1><div class="acts">${btn('teach', 'New to me', 1)}${btn('know', 'I know this')}</div>`,
    { teach: [GO, teach], know: [['k'], () => { st.newN++; it.knew = true; reveal(it, r); }] });
}
// The answer, explained. Cards with a lesson ask their way to the rule. Cards with a demo walk through it one step at a time.
function explain(r, then, done = 'Try one') {
  if (LESSONS[r.id]) return lesson(r, then, done);
  if (!DEMOS[r.id]) return show(`<h1 class="sm">${r.ask}</h1>${body(r)}<div class="acts">${btn('go', 'Try one', 1)}</div>`, { go: [GO, then] });
  let last = false, d;
  const step = () => last ? then() : d.next();
  show(`<h1 class="sm">${r.ask}</h1>${words(r)}<div class="rule">${r.rule}</div><div id="demo"></div><div class="acts">${btn('go', 'Next step', 1)}<button id="skip">Skip</button></div><div class="play" id="play"></div>`, { go: [GO, step], skip: [[], then] });
  d = runDemo($('#demo'), $('#play'), r.id, end => { last = end; $('#go').textContent = end ? done : 'Next step'; $('#skip').hidden = end; });
}
function lesson(r, then, done) {
  const L = LESSONS[r.id], v = structuredClone(L.v); let k = -1, at = -1, b, solved, wrong;
  show(`<h1 class="sm">${r.name}</h1><div id="say" tabindex="-1"></div><div id="pic"></div><div id="reply"></div><div id="fb" role="status"></div><div class="acts">${btn('go', 'Continue', 1)}<button id="hint">Show me</button><button class="link" id="skip">Skip to the rule</button></div>`, { skip: [[], () => rule()] });
  const say = $('#say'), pic = $('#pic'), reply = $('#reply'), fb = $('#fb'), go = $('#go'), hint = $('#hint');
  const time = () => {
    pic.querySelectorAll('[data-on]').forEach(e => { const [a, z] = e.dataset.on.split(','); e.classList.toggle('off', at < a || at > z); });
    pic.querySelectorAll('[data-mv]').forEach(e => { const o = JSON.parse(e.dataset.mv); e.style.transform = o[Object.keys(o).filter(t => t <= at).pop()] || ''; });
    pic.classList.toggle('live', !solved && !!(b.tap || b.slide));
    pic.querySelectorAll('[data-tap]').forEach(e => { const live = !solved && b.tap; e.setAttribute('tabindex', live ? 0 : -1); e.setAttribute('aria-disabled', !live); });
  };
  const paint = () => { pic.innerHTML = L.draw(v); time(); };
  // Redraw with the new values first, so that only the change of time animates.
  const move = (t, set) => { if (set) Object.assign(v, structuredClone(set)); if (at < 0) at = t; paint(); pic.getBoundingClientRect(); at = t; time(); };
  const ready = (label, fn) => { hint.hidden = true; go.hidden = false; go.textContent = label; go.onclick = fn; keys = { ' ': fn, Enter: fn }; go.focus({ preventScroll: true }); };

  function beat() {
    b = L.beats[++k]; solved = false; wrong = 0; keys = {};
    say.innerHTML = b.q; say.focus({ preventScroll: true }); fb.innerHTML = ''; go.hidden = true; hint.hidden = !b.slide;
    reply.innerHTML = b.pick ? `<div class="picks">${b.pick.map(x => `<button>${x}</button>`).join('')}</div>`
      : b.slide ? `<div class="play">${b.slide.map(([key, l, lo, hi, by]) => `<label><span>${l}</span><input type="range" data-k="${key}" min="${lo}" max="${hi}" step="${by}"><output></output></label>`).join('')}</div>` : '';
    move(2 * k, b.start);
    reply.querySelectorAll('.picks button').forEach((e, j) => { e.onclick = () => choose(e, j); keys[j + 1] = e.onclick; });
    reply.querySelectorAll('input').forEach(e => { e.oninput = () => slide(e.dataset.k, +e.value); e.onchange = check; });
    sliders();
  }
  function solve(praise = '') {
    if (solved) return;
    solved = true; reply.querySelectorAll('button,input').forEach(e => e.disabled = true);
    move(2 * k + 1, b.goal); sliders();
    fb.innerHTML = praise + b.yes;
    ready('Continue', k + 1 < L.beats.length ? beat : rule);
  }
  const miss = s => { fb.innerHTML = `<b class="bad">Not quite.</b> ${s}`; if (++wrong > 1 && !b.pick) hint.hidden = false; };
  function choose(e, j) {
    if (solved || e.disabled) return;
    e.className = j === b.a ? 'yes' : 'no';
    if (j === b.a) return solve('<b class="ok">Right.</b> ');
    e.disabled = true; miss(b.no[j]);
  }
  const sliders = () => reply.querySelectorAll('input').forEach(e => { e.value = v[e.dataset.k]; e.nextElementSibling.textContent = +e.step < 1 ? '' : v[e.dataset.k]; });
  const check = () => { if (b.ok(v)) solve(); };
  function slide(key, x) { v[key] = x; paint(); sliders(); if (!b.exact) check(); }
  function tap(e) {
    const t = e.target.closest('[data-tap]'); if (!t || solved || !b.tap) return;
    const what = t.dataset.tap, no = b.tap(v, what); paint();
    if (e.type === 'keydown') pic.querySelector(`[data-tap="${what}"]`).focus();
    if (no) miss(no); else { fb.innerHTML = ''; check(); }
  }
  hint.onclick = () => solve();
  pic.onclick = tap;
  pic.onkeydown = e => { if (GO.includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tap(e); } };
  // Dragging a piece of the picture moves the slider it belongs to.
  pic.onpointerdown = e => {
    const g = e.target.closest('[data-drag]'); if (!g || solved || !b.slide) return;
    const [key, dx, dy] = g.dataset.drag.split(','), [, , lo, hi] = b.slide.find(s => s[0] === key), M = pic.firstElementChild.getScreenCTM().inverse(), from = v[key];
    pic.setPointerCapture(e.pointerId);
    pic.onpointermove = z => { if (!solved) slide(key, Math.min(hi, Math.max(lo, from + (hi - lo) * M.a * ((z.clientX - e.clientX) * dx + (z.clientY - e.clientY) * dy) / (dx * dx + dy * dy)))); };
    pic.onpointerup = pic.onpointercancel = () => { pic.onpointermove = null; };
  };
  function rule() {
    k = L.beats.length; solved = true; b = L.beats[k - 1];
    say.innerHTML = `<div class="rule">${L.rule || r.rule}</div>`; reply.innerHTML = ''; fb.innerHTML = L.end; $('#skip').hidden = true;
    move(2 * k, Object.assign({}, ...L.beats.flatMap(x => [x.start, x.goal])));
    ready(done, then);
  }
  beat();
}
function ask(it, r) {
  show(`<h1>${r.ask}</h1><div class="acts">${btn('rev', 'Show the answer', 1)}</div>`, { rev: [GO, () => reveal(it, r)] });
}
function reveal(it, r) {
  show(`<h1 class="sm">${r.ask}</h1>${walk(r) ? brief(r) : body(r)}<div class="acts">${btn('miss', 'I missed it')}${btn('had', 'I got it')}${walk(r) ? '<button class="link" id="why">Show me why it works</button>' : ''}</div>`,
    { why: [[], () => explain(r, () => reveal(it, r), 'Back to the card')], miss: [['ArrowLeft'], () => { const go = () => problem(it, r, { had: false, guided: true }); walk(r) ? explain(r, go) : go(); }], had: [['ArrowRight'], () => problem(it, r, { had: true })] });
}

function parse(s) {
  s = s.trim().replace(/[−–]/g, '-').replace(/[,$%°π\s]*$/, '').replace(/^\$/, '').replace(/,(?=\d{3})/g, '');
  let k = s.match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(-?\d+)$/);
  if (k) return +k[4] ? (k[1] ? -1 : 1) * ((+k[2] || 0) + k[3] / k[4]) : NaN;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
}
// A decimal for a fraction answer may be rounded, such as 0.33 for 1/3.
const same = (x, p) => Math.abs(x - p.a) <= (p.frac ? Math.abs(p.a) * .0101 : 1e-6);
const shown = p => p.choices ? p.a : p.show || (p.pre || '') + (p.a < 0 ? '−' : '') + Math.abs(p.a).toLocaleString('en-US', { maximumFractionDigits: 4 }) + (p.unit ? (/^[a-z]/.test(p.unit) ? ' ' : '') + p.unit : '');

function problem(it, r, o) {
  const p = r.gen(); let tries = 0, over = false;
  const top = o.guided ? `<div class="guide"><div class="rule">${r.rule}</div></div>` : '';
  const ans = p.choices
    ? `<div class="choices">${p.choices.map((x, k) => `<button data-k="${k}">${x.includes('/') ? F(...x.split('/')) : x}</button>`).join('')}</div>`
    : `<form id="form">${p.pre ? `<span>${p.pre}</span>` : ''}<input id="ans" aria-label="Your answer" autocomplete="off" spellcheck="false" inputmode="text">${p.unit ? `<span>${p.unit}</span>` : ''}</form>`;
  show(`${top}<h1>${p.q}</h1>${ans}<div id="fb" role="status"></div><div class="acts" id="end"></div>`);
  const fb = $('#fb'), inp = $('#ans');

  function end(right) {
    over = true; tally.asked++; if (right) tally.right++; tally.rules.add(r.id);
    if (it.mode === 'learn' && !it.knew) later({ id: r.id, mode: 'test' });
    else if (it.mode === 'again') { if (!o.had || !right) later({ id: r.id, mode: 'again' }); }
    else {
      const g = !o.had || !right ? 1 : tries ? 2 : it.knew ? 4 : 3;
      grade(r.id, g);
      if (g === 1) later({ id: r.id, mode: 'again' });
    }
    if (inp) inp.readOnly = true;
    if (right) {
      fb.innerHTML = `<b class="ok">Right.</b>`;
      keys = { ' ': advance, Enter: advance }; timer = setTimeout(advance, 650);
    } else {
      fb.innerHTML = `<b class="ok">The answer is ${shown(p)}.</b> ${p.how}${o.cold ? `<div class="rule">${r.rule}</div>` : ''}`;
      $('#end').innerHTML = btn('nx', 'Next', 1); $('#nx').onclick = advance;
      keys = { ' ': advance, Enter: advance };
      if (inp) inp.blur();
    }
  }
  if (p.choices) {
    const bs = [...m.querySelectorAll('.choices button')];
    const choose = k => {
      if (over) return;
      bs.forEach((b, j) => { if (p.choices[j] === p.a) b.className = 'yes'; else if (j === k) b.className = 'no'; b.disabled = true; });
      end(p.choices[k] === p.a);
    };
    bs.forEach((b, k) => { b.onclick = () => choose(k); keys[k + 1] = () => choose(k); });
  } else {
    inp.focus();
    inp.oninput = () => { inp.className = ''; if (!over) fb.textContent = ''; };
    $('#form').onsubmit = e => {
      e.preventDefault(); if (over) return;
      const x = parse(inp.value);
      if (Number.isNaN(x)) { fb.textContent = p.frac ? 'Type a number or a fraction, such as 3/4.' : 'Type a number.'; return; }
      if (same(x, p)) return end(true);
      inp.className = 'no';
      if (tries++) return end(false);
      fb.innerHTML = '<b class="bad">Not quite.</b> Try once more.'; inp.select();
    };
  }
}

// ?test in the address adds a button that jumps a day ahead.
const TEST = new URLSearchParams(location.search).has('test');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function finish() {
  const d = today(), cs = Object.values(st.cards).filter(c => c.s), left = unseen().length;
  const when = cs.length ? Math.min(...cs.map(c => c.due)) : 0, n = cs.filter(c => c.due <= Math.max(when, d + 1)).length;
  const mins = Math.max(1, Math.round((Date.now() - startT) / 6e4));
  const next1 = left ? `Tomorrow: ${plural(cs.filter(c => c.due <= d + 1).length, 'review')} and ${plural(Math.min(NEW_PER_DAY, left), 'new card')}.` : `Next: ${plural(n, 'review')} ${when - d === 1 ? 'tomorrow' : `in ${when - d} days`}.`;
  const acts = (left ? '<button id="more">Learn 3 more</button>' : '') + (TEST ? '<button id="skip">Jump to tomorrow (for testing)</button>' : '');
  show(`<h1>Done for today.</h1>${tally.asked ? `<p>${plural(tally.rules.size, 'card')} in ${plural(mins, 'minute')}, ${tally.right} of ${tally.asked} problems right.</p>` : ''}<p>${next1}</p>${left ? '' : '<p>You have started every card in the grades you picked.</p>'}${acts && `<div class="acts">${acts}</div>`}`,
    { more: [[], () => { extra = st.newN - NEW_PER_DAY + 3; build(); next(); }], skip: [[], () => { st.shift++; extra = 0; save(); build(); next(); }] });
}

// ---- All rules
function status(id) {
  const c = st.cards[id]; if (!c) return '';
  if (!c.s) return 'Learning';
  const n = c.due - today(); return n <= 0 ? 'Due now' : n === 1 ? 'Tomorrow' : `In ${n} days`;
}
let dirty = false, kind = '', spot = 0;
function list() {
  const P = picked(), all = st.grades.length === GRADES.length;
  const V = P.filter(r => !kind || r.kind === kind);
  const tile = r => `<button class="tile ${r.kind}" data-id="${r.id}"><span class="pic">${r.fig ? `<svg viewBox="0 0 230 152" aria-hidden="true">${FIG[r.fig]}</svg>` : ''}${r.sym ? `<span class="sym${r.sym.replace(/<[^>]*>/g, '').length > 13 ? ' long' : ''}">${r.sym}</span>` : ''}</span><b>${r.name}</b><span class="meta"><span class="k">${KINDS[r.kind][0]}</span><span>${status(r.id)}</span></span></button>`;
  show(`<h1>All cards</h1><p>New cards come from the grades you pick. Cards already started keep coming back, whatever their grade.</p>
    <div id="grades">${GRADES.map((n, k) => `<button data-g="${k}" aria-label="${n}" aria-pressed="${st.grades.includes(k)}">${k || 'K'}</button>`).join('')}<button data-g="all" aria-pressed="${all}">All</button></div>
    <div id="kinds" aria-label="Show one type">${Object.entries(KINDS).map(([k, [n, d]]) => `<button class="${k}" data-k="${k}" aria-pressed="${kind === k}"><b>${n} <span>${P.filter(r => r.kind === k).length}</span></b><small>${d}</small></button>`).join('')}</div>
    <div id="list">${st.grades.map(g => [g, V.filter(r => r.g === g)]).filter(([, x]) => x.length).map(([g, x]) => `<h2>${GRADES[g]} <span>${x.length}</span></h2><div class="tiles">${Object.keys(KINDS).flatMap(k => x.filter(r => r.kind === k)).map(tile).join('')}</div>`).join('') || '<p>None of this type in the grades you picked.</p>'}</div>
    <p class="keys">Keyboard shortcuts: Space or Enter for the main button, K for I know this, ← for I missed it, → for I got it, 1 to 4 to pick an answer, Esc to go back.</p>
    <div class="acts"><button id="wipe">Erase progress</button></div>`, {}, false);
  document.body.classList.add('list');
  const back = () => { if (dirty) { dirty = false; st.newN = 0; extra = 0; save(); build(); } next(); };
  m.querySelectorAll('#grades button').forEach(b => b.onclick = () => {
    const g = b.dataset.g, on = st.grades.includes(+g);
    if (g === 'all') st.grades = GRADES.map((_, k) => k);
    else if (all) st.grades = [+g];
    else if (!on) st.grades = [...st.grades, +g].sort((p, q) => p - q);
    else if (st.grades.length > 1) st.grades = st.grades.filter(k => k !== +g);
    dirty = true; save(); list(); m.querySelector(`#grades [data-g="${g}"]`).focus();
  });
  $('#f').innerHTML = '<button class="link" id="back">Back to practice</button>'; $('#back').onclick = back; keys.Escape = back;
  m.querySelectorAll('#kinds button').forEach(b => b.onclick = () => { const k = b.dataset.k; kind = kind === k ? '' : k; const y = scrollY; list(); scrollTo(0, y); m.querySelector(`#kinds [data-k="${k}"]`).focus({ preventScroll: true }); });
  if (spot) { scrollTo(0, spot); spot = 0; }
  m.querySelectorAll('#list button').forEach(b => b.onclick = () => {
    const r = byId[b.dataset.id], y = scrollY, back = () => { spot = y; list(); };
    if (LESSONS[r.id]) {
      const card = () => show(`<p class="tag ${r.kind}"><span class="k">${KINDS[r.kind][0]}</span> ${GRADES[r.g]}</p><h1>${r.name}</h1><p>${r.ask}</p>${brief(r)}<div class="acts">${btn('go', 'Show me why it works', 1)}${btn('bk', 'Back')}</div>`, { go: [GO, () => explain(r, card, 'Back to the card')], bk: [['Escape'], back] }, false);
      return card();
    }
    show(`<p class="tag ${r.kind}"><span class="k">${KINDS[r.kind][0]}</span> ${GRADES[r.g]}</p><h1>${r.name}</h1><p>${r.ask}</p>${DEMOS[r.id] ? `${words(r)}<div class="rule">${r.rule}</div><div id="demo"></div>` : body(r)}<div class="acts">${DEMOS[r.id] ? btn('go', 'Next step', 1) : ''}${btn('bk', 'Back')}</div>${DEMOS[r.id] ? '<div class="play" id="play"></div>' : ''}`, { bk: [['Escape'], back] }, false);
    if (DEMOS[r.id]) {
      let last = false;
      const d = runDemo($('#demo'), $('#play'), r.id, end => { last = end; $('#go').textContent = end ? 'Watch again' : 'Next step'; });
      $('#go').onclick = keys[' '] = keys.Enter = () => last ? d.again() : d.next();
    }
  });
  let sure = false;
  $('#wipe').onclick = e => {
    if (!sure) { sure = true; e.target.textContent = 'Erase everything? Click again'; return; }
    st = { ...fresh0(), grades: st.grades }; dirty = false; extra = 0; save(); build(); next();
  };
}

build(); next();
}
