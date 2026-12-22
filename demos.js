// Step-by-step examples a student clicks through, then changes. A demo has:
//   start: its starting values
//   steps(v): one caption per step; step 0 is the opening question
//   draw(v): the picture. .inN appears at step N, .dimN fades at step N. CSS keys other motion on data-step.
//   sliders: [name, label, min, max], shown at the last step; digits marked data-d can be clicked instead
//   tip: what to try at the end
//   tall: the picture's height at its biggest, so that sliding never moves the buttons
//   side: 1 if the picture is tall enough to hold the tip and sliders beside it
const big = n => n.toLocaleString('en-US');
const dg = (x, i, lo) => `<button type="button" class="dg" data-d="${i}" data-lo="${lo ? 1 : 0}" aria-label="Digit ${x}, click to change">${x}</button>`;
const U = (s, k = '') => `<span class="under ${k}">${s}</span>`;

// Only the last k digits matter, because 10^k is a multiple of n.
const tail = (n, k, num) => {
  const unit = 10 ** k, words = ['', 'digit', 'two digits', 'three digits'][k];
  return {
    start: { d: [...'' + num].map(Number) },
    steps: v => { const N = +v.d.join(''), t = N % unit, ok = t % n === 0; return [
      `Can ${big(N)} be split into ${n} equal groups with nothing left over?`,
      `Cut the number in two. Keep the last ${words} apart.`,
      `Every ${big(unit)} splits into ${n} equal groups of ${unit / n}, with nothing left over. So the ${big(N - t)} is always fine. Ignore it.`,
      `Now check just the ${t}. ${ok ? `It is ${n} × ${t / n}, so yes, ${big(N)} is divisible by ${n}.` : `It leaves ${t % n} over, so no, ${big(N)} is not divisible by ${n}.`}`]; },
    draw: v => { const N = +v.d.join(''), t = N % unit, h = Math.floor(N / unit), c0 = v.d.length - k;
      const D = (from, to) => v.d.slice(from, to).map((x, j) => dg(x, from + j, from + j === 0) + (from + j === 0 && k !== 3 ? '<span>,</span>' : '')).join('');
      return `<div class="num"><span class="grp head dim2"><span>${D(0, c0)}${k === 3 ? '<span class="gone1">,</span>' : ''}</span>${U(big(h * unit), 'in1')}</span><span class="grp hot1"><span>${D(c0)}</span>${U(t % n ? `${t} ÷ ${n} leaves ${t % n}` : `${t} = ${n} × ${t / n}`, 'in3 ' + (t % n ? 'bad' : 'ok'))}</span></div>`; },
    tip: `Click any digit to change it. Which ones never change the answer?`,
  };
};
// Digits add up, because 10 and 100 are one more than a multiple of 9.
const adds = (n, num) => ({
  start: { d: [...'' + num].map(Number) },
  steps: v => { const N = +v.d.join(''), s = v.d.reduce((a, b) => a + b); return [
    `Can ${N} be split into ${n} equal groups with nothing left over?`,
    `100 is 99 + 1 and 10 is 9 + 1. So each digit splits into nines and itself.`,
    `The nines always split evenly by ${n}. Ignore them, and add what is left.`,
    s % n ? `${s} leaves ${s % n} over, so no, ${N} is not divisible by ${n}.` : `${s} is ${n} × ${s / n}, so yes, ${N} is divisible by ${n}.`]; },
  draw: v => { const s = v.d.reduce((a, b) => a + b); return `<div class="num sum">${v.d.map((x, j) => `<span class="grp"><span>${dg(x, j, j === 0)}</span>${U(['99', '9', ''][j] ? `<span class="dim2">${x} × ${['99', '9'][j]}</span> + <b>${x}</b>` : `<b>${x}</b>`, 'in1')}</span>`).join('')}</div><div class="line in2">${v.d.join(' + ')} = <b class="in3 ${s % n ? 'bad' : 'ok'}">${s}</b></div>`; },
  tip: 'Click any digit to change it. Can you swap digits around without changing the answer?',
});
const tiles = (k, cls = () => '') => [...Array(k)].map((_, j) => `<span class="tl ${cls(j)}"><i>x</i></span>`).join('');
const pw = (e, k = '') => `<span class="${k}"><i>x</i><sup>${e}</sup></span>`;
const svg = (w, h, s) => `<svg class="dem" viewBox="0 0 ${w} ${h}" style="width:${w}px" aria-hidden="true">${s}</svg>`;
const poly = (ps, a = '') => `<polygon points="${ps.map(p => p.map(z => +z.toFixed(2)).join()).join(' ')}" ${a}/>`;
const grid = (() => { let s = ''; for (let k = 0; k <= 12; k++) s += `M${k * 19} 0V228M0 ${k * 19}H228`; return `<path class="gr" d="${s}"/><path class="ax" d="M114 0V228M0 114H228"/>`; })();
const gx = x => 114 + 19 * x, gy = y => 114 - 19 * y;
const minus = n => n < 0 ? '−' + -n : '' + n;

const DEMOS = {
  div10: tail(10, 1, 3470), div5: tail(5, 1, 1735), div2: tail(2, 1, 9758), div4: tail(4, 2, 5316), div8: tail(8, 3, 7120),
  div3: adds(3, 741), div9: adds(9, 486),
  x11: {
    start: { d: [4, 3] },
    steps: v => { const [a, b] = v.d, s = a + b; return [
      `What is 11 × ${a}${b}?`,
      `11 is 10 + 1. So take ${a}${b} ten times, and once more.`,
      `The two overlap in the middle: ${b} + ${a} = ${s}.`,
      s > 9 ? `${s} is too big for one spot, so write ${s - 10} and carry the 1. The answer is ${big(11 * (10 * a + b))}.` : `So ${s} goes between the ${a} and the ${b}: ${11 * (10 * a + b)}.`]; },
    draw: v => { const [a, b] = v.d, r = ('' + 11 * (10 * a + b)).padStart(4, ' '), row = (xs, k, l) => `<span class="lab ${k}">${l}</span>` + xs.map((x, j) => `<span class="${k} ${j === 2 ? 'mid' : ''}">${x}</span>`).join('');
      return `<div class="num two"><span>11 × ${dg(a, 0, 1)}${dg(b, 1)}</span></div><div class="cols">${row(['', a, b, 0], 'in1', '× 10')}${row(['', '', a, b], 'in1', '× 1')}<span class="bar in3"></span>${row([...r].map(x => x.trim()), 'in3 ok', '')}</div>`; },
    tip: 'Click a digit to change it. Try 7 and 8 to see a carry.',
  },
  eprod: {
    start: { a: 2, b: 3 }, sliders: [['a', 'First exponent', 1, 6], ['b', 'Second exponent', 1, 6]],
    steps: v => [`What is <i>x</i><sup>${v.a}</sup> · <i>x</i><sup>${v.b}</sup>?`, `An exponent counts how many <i>x</i>’s are multiplied. Here are ${v.a}, and here are ${v.b}.`, 'It is all multiplying, so push them together.', `Now count: ${v.a} + ${v.b} = ${v.a + v.b}. That is why you add.`],
    draw: v => `<div class="pows join"><span class="grp"><span>${pw(v.a)}</span><span class="in1 l">${tiles(v.a)}</span></span><span class="dot">·</span><span class="grp"><span>${pw(v.b)}</span><span class="in1 r">${tiles(v.b)}</span></span></div><div class="line in3">= ${pw(v.a + v.b, 'ok')}</div>`,
    tip: 'Change the exponents and count the tiles.',
  },
  equot: {
    start: { a: 5, b: 2 }, sliders: [['a', 'Top exponent', 2, 9], ['b', 'Bottom exponent', 1, 8]], fix: (v, k) => { if (v.a <= v.b) k === 'a' ? v.b = v.a - 1 : v.a = v.b + 1; },
    steps: v => [`What is <i>x</i><sup>${v.a}</sup> divided by <i>x</i><sup>${v.b}</sup>?`, `Write it all out: ${v.a} on top and ${v.b} on the bottom.`, 'Any <i>x</i> over an <i>x</i> is 1, so each pair cancels.', `${v.a} − ${v.b} = ${v.a - v.b} left on top. That is why you subtract.`],
    draw: v => `<div class="frac"><span>${pw(v.a)}</span><span class="in1">${tiles(v.a, j => j < v.b ? 'cut2' : 'keep3')}</span><hr><span>${pw(v.b)}</span><span class="in1">${tiles(v.b, () => 'cut2')}</span></div><div class="line in3">= ${pw(v.a - v.b, 'ok')}</div>`,
    tip: 'Change the exponents and watch what is left.',
  },
  epow: {
    start: { a: 2, b: 3 }, sliders: [['a', 'Inside exponent', 1, 4], ['b', 'Outside exponent', 2, 3]],
    steps: v => [`What is (<i>x</i><sup>${v.a}</sup>)<sup>${v.b}</sup>?`, `The outside ${v.b} means ${v.b} copies of <i>x</i><sup>${v.a}</sup>.`, `Each copy has ${v.a} <i>x</i>${v.a > 1 ? '’s' : ''} in it.`, `${v.b} groups of ${v.a} is ${v.a * v.b}. That is why you multiply.`],
    draw: v => `<div class="pows">${[...Array(v.b)].map(() => `<span class="grp in1"><span>${pw(v.a)}</span><span class="in2">${tiles(v.a)}</span></span>`).join('')}</div><div class="line in3">= ${pw(v.a * v.b, 'ok')}</div>`,
    tip: 'Change the exponents and count the tiles.',
  },
  atri: {
    tall: 159,
    start: { b: 8, h: 5, t: 2 }, sliders: [['t', 'Tip', 0, 8], ['b', 'Base', 3, 9], ['h', 'Height', 2, 7]], fix: v => { v.t = Math.min(v.t, v.b); },
    steps: v => [`How much space is inside this triangle?`, 'Make a copy and spin it around.', `Together they make a parallelogram with area ${v.b} × ${v.h} = ${v.b * v.h}.`, `The triangle is half of that: ${v.b * v.h / 2}.`],
    draw: v => { const u = 17, A = [20, 12 + v.h * u], B = [20 + v.b * u, A[1]], K = [20 + v.t * u, 12], m = [(B[0] + K[0]) / 2, (B[1] + K[1]) / 2];
      return svg(330, 40 + v.h * u, `<g class="spin" style="transform-origin:${m[0]}px ${m[1]}px">${poly([A, B, K], 'class="s2"')}</g>${poly([A, B, K], 'class="s1"')}<path class="p" d="M${K[0]} ${K[1]}V${A[1]}"/><text x="${(A[0] + B[0]) / 2}" y="${A[1] + 20}">${v.b}</text><text x="${K[0] + (v.t > v.b / 2 ? -12 : 12)}" y="${(A[1] + K[1]) / 2 + 12}">${v.h}</text>`); },
    tip: 'Slide the tip. The triangle leans, but does its area change?',
  },
  pyth: {
    tall: 250, side: 1,
    start: { a: 3, b: 4 }, sliders: [['a', 'Side <i>a</i>', 1, 5], ['b', 'Side <i>b</i>', 1, 5]],
    steps: v => ['How are the three sides of a right triangle connected?', `Build a square on each leg, the two short sides. They hold ${v.a * v.a} and ${v.b * v.b} small squares.`, `Build one on the hypotenuse, the long side. It holds exactly ${v.a * v.a} + ${v.b * v.b} = ${v.a * v.a + v.b * v.b}.`, `So the hypotenuse is √${v.a * v.a + v.b * v.b}${Number.isInteger(Math.hypot(v.a, v.b)) ? ' = ' + Math.hypot(v.a, v.b) : ', about ' + Math.hypot(v.a, v.b).toFixed(1)}.`],
    draw: v => { const { a, b } = v, u = Math.min(22, 238 / (a + 2 * b), 238 / (2 * a + b)), ox = 6 + a * u, oy = 6 + (a + b) * u, P = (x, y) => [ox + x * u, oy - y * u];
      const cells = (x0, y0, k) => { let s = ''; for (let j = 0; j <= k; j++) { const p = P(x0 + j, y0), q = P(x0 + j, y0 + k), r = P(x0, y0 + j), t = P(x0 + k, y0 + j); s += `M${p}L${q}M${r}L${t}`; } return `<path class="gr" d="${s}"/>`; };
      const lab = (x, y, s) => { const [p, q] = P(x, y); return `<text x="${p}" y="${q + 6}">${s}</text>`; };
      return svg(12 + (2 * a + b) * u, 12 + (a + 2 * b) * u, `<g class="in1">${poly([P(0, 0), P(0, a), P(-a, a), P(-a, 0)], 'class="s1"')}${cells(-a, 0, a)}${poly([P(0, 0), P(b, 0), P(b, -b), P(0, -b)], 'class="s1"')}${cells(0, -b, b)}${lab(-a / 2, a / 2, `<tspan>${a * a}</tspan>`)}${lab(b / 2, -b / 2, `<tspan>${b * b}</tspan>`)}</g><g class="in2">${poly([P(0, a), P(b, 0), P(a + b, b), P(a, a + b)], 'class="s2"')}${lab((a + b) / 2, (a + b) / 2, `<tspan>${a * a + b * b}</tspan>`)}</g>${poly([P(0, 0), P(b, 0), P(0, a)], 'class="tri"')}`); },
    tip: 'Change the sides. Do the two small squares always fill the big one?',
  },
  slope: {
    side: 1,
    start: { run: 2, rise: 4 }, sliders: [['rise', 'Rise', -5, 5], ['run', 'Run', 1, 5]],
    steps: v => ['How steep is this line?', `Start at one point and go right ${v.run}. That is the run.`, v.rise ? `Then go ${v.rise > 0 ? 'up' : 'down'} ${Math.abs(v.rise)} to reach the line again. That is the rise.` : 'You are already back on the line, so the rise is 0.', `Slope is rise ÷ run: ${minus(v.rise)} ÷ ${v.run} = ${minus(+(v.rise / v.run).toFixed(2))}. ${v.rise ? `Each step right takes you ${v.rise > 0 ? 'up' : 'down'} that much.` : 'A flat line has slope 0.'}`],
    draw: v => { const m = v.rise / v.run, x0 = -Math.ceil(v.run / 2), y0 = -Math.ceil(v.rise / 2) || 0, x1 = x0 + v.run, y1 = y0 + v.rise, Y = x => gy(y0 + m * (x - x0));
      return svg(228, 228, `${grid}<path class="ln" d="M${gx(-7)} ${Y(-7)}L${gx(7)} ${Y(7)}"/><path class="go in1" d="M${gx(x0)} ${gy(y0)}H${gx(x1)}"/><path class="go in2" d="M${gx(x1)} ${gy(y0)}V${gy(y1)}"/><circle class="f" cx="${gx(x0)}" cy="${gy(y0)}" r="6"/><circle class="f" cx="${gx(x1)}" cy="${gy(y1)}" r="6"/><text class="in1" x="${gx((x0 + x1) / 2)}" y="${gy(y0) + (v.rise >= 0 ? 20 : -9)}">${v.run}</text>${v.rise ? `<text class="in2" x="${gx(x1) + 15}" y="${gy((y0 + y1) / 2) + 6}">${minus(v.rise)}</text>` : ''}`); },
    tip: 'Change the rise and the run. How do you get a line that goes downhill?',
  },
  ymxb: {
    side: 1,
    start: { m: 2, b: -3 }, sliders: [['m', 'Slope <i>m</i>', -3, 3], ['b', 'Start <i>b</i>', -3, 3]],
    steps: v => { const eq = `<i>y</i> = ${minus(v.m)}<i>x</i> ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b)}`; return [`How do you draw ${eq}?`, `Start with <i>b</i>. Put a dot at ${minus(v.b)} on the <i>y</i>-axis.`, v.m ? `Then use <i>m</i>. Go 1 right and ${v.m > 0 ? 'up' : 'down'} ${Math.abs(v.m)}, and put another dot.` : 'Then use <i>m</i>. It is 0, so go right without going up or down.', `Join the dots. That line is ${eq}.`]; },
    draw: v => svg(228, 228, `${grid}<path class="ln in3" d="M${gx(-7)} ${gy(v.b - 7 * v.m)}L${gx(7)} ${gy(v.b + 7 * v.m)}"/><circle class="f in1" cx="114" cy="${gy(v.b)}" r="6"/><path class="go in2" d="M114 ${gy(v.b)}H133V${gy(v.b + v.m)}"/><circle class="f in2" cx="133" cy="${gy(v.b + v.m)}" r="6"/>`),
    tip: 'Change <i>b</i>, then <i>m</i>. Which one slides the line, and which one tilts it?',
  },
};

// Puts a demo into box. Its tip and sliders go into play, which sits below the buttons so that it never pushes them down.
// onStep(isLast) runs after each step. Returns {next, again}.
function runDemo(box, play, id, onStep) {
  const D = DEMOS[id], v = structuredClone(D.start); let step = 0;
  box.innerHTML = '<div class="stage" data-step="0"></div><p class="cap" aria-live="polite"></p>'; play.hidden = true; if (D.side) box.append(play);
  const [stage, cap] = box.children; if (D.tall) stage.style.minHeight = D.tall + 'px';
  const paint = () => {
    stage.innerHTML = D.draw(v); cap.innerHTML = D.steps(v)[step];
    stage.querySelectorAll('[data-d]').forEach(b => { b.disabled = step < 3; b.onclick = e => { const k = +b.dataset.d, lo = +b.dataset.lo; v.d[k] = v.d[k] === 9 ? lo : v.d[k] + 1; paint(); if (!e.detail) stage.querySelector(`[data-d="${k}"]`).focus(); }; });
  };
  const go = n => {
    step = n;
    stage.getBoundingClientRect(); // so the change of step animates
    stage.dataset.step = n; cap.innerHTML = D.steps(v)[n];
    stage.querySelectorAll('[data-d]').forEach(b => b.disabled = n < 3);
    play.hidden = n < 3; onStep(n === 3);
  };
  play.innerHTML = `<p>${D.tip}</p>${(D.sliders || []).map(([k, l, a, b]) => `<label><span>${l}</span><input type="range" id="s-${k}" data-k="${k}" min="${a}" max="${b}" value="${v[k]}"><output>${minus(v[k])}</output></label>`).join('')}`;
  play.querySelectorAll('input').forEach(e => e.oninput = () => {
    v[e.dataset.k] = +e.value; if (D.fix) D.fix(v, e.dataset.k);
    play.querySelectorAll('input').forEach(z => { z.value = v[z.dataset.k]; z.nextElementSibling.textContent = minus(v[z.dataset.k]); });
    paint();
  });
  paint(); onStep(false);
  return { next: () => step < 3 && go(step + 1), again: () => go(0) };
}
