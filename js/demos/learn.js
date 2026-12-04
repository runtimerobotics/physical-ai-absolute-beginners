import { canvas, css, html, reducedMotion } from './util.js';

// The simplest learning machine (a perceptron): a line that nudges itself every time it makes a mistake.
const W = 800, H = 380;

export function makeDots(seed = 7, n = 40) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const dots = [];
  while (dots.length < n) {
    const x = rnd() * 2 - 1, y = rnd() * 2 - 1, side = y - (0.4 * x + 0.1);
    if (Math.abs(side) < 0.12) continue; // leave a gap so a perfect line exists
    dots.push({ x, y, label: side > 0 ? 1 : -1 });
  }
  return dots;
}
export const predict = (w, d) => (w[0] * d.x + w[1] * d.y + w[2] >= 0 ? 1 : -1);
// One learning step: find the first mistake and nudge the dials (weights) toward fixing it.
export function learnStep(w, dots, rate = 0.1) {
  const wrong = dots.find((d) => predict(w, d) !== d.label);
  if (!wrong) return false;
  w[0] += rate * wrong.label * wrong.x; w[1] += rate * wrong.label * wrong.y; w[2] += rate * wrong.label;
  return true;
}
export const mistakes = (w, dots) => dots.filter((d) => predict(w, d) !== d.label).length;

export default function (el) {
  const { ctx } = canvas(el, W, H, 'Two groups of dots and a line that learns to separate them');
  const ui = html(el, `<div class="controls"><button data-1>Learn 1 step</button><button class="primary" data-all>▶ Learn until no mistakes</button>
    <button data-new>New dots</button><output aria-live="polite"></output></div>`);
  html(el, '<p class="what">What\'s happening? The line has three "dials" (numbers). It starts random. Each step, it finds one dot on the wrong side and turns the dials a tiny bit to fix it. That is training — the same idea, with millions of dials, inside every neural network.</p>');
  const out = ui.querySelector('output');
  let seed = 7, dots, w, steps, timer;
  const X = (x) => ((x + 1) / 2) * W, Y = (y) => H - ((y + 1) / 2) * H;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // shaded halves show what the line currently predicts
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < W; i += 10) for (let j = 0; j < H; j += 10) {
      const p = predict(w, { x: (i / W) * 2 - 1, y: 1 - (j / H) * 2 });
      ctx.fillStyle = p > 0 ? css('--cyan') : css('--orange'); ctx.fillRect(i, j, 10, 10);
    }
    ctx.globalAlpha = 1;
    // the line: w0*x + w1*y + w2 = 0
    if (Math.abs(w[1]) > 1e-6) {
      const yAt = (x) => -(w[0] * x + w[2]) / w[1];
      ctx.strokeStyle = css('--fg'); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(X(-1), Y(yAt(-1))); ctx.lineTo(X(1), Y(yAt(1))); ctx.stroke();
    }
    dots.forEach((d) => {
      const ok = predict(w, d) === d.label;
      ctx.fillStyle = d.label > 0 ? css('--cyan') : css('--orange');
      ctx.strokeStyle = ok ? 'transparent' : css('--pink'); ctx.lineWidth = 3;
      ctx.beginPath();
      if (d.label > 0) ctx.arc(X(d.x), Y(d.y), 8, 0, 7); else ctx.rect(X(d.x) - 7, Y(d.y) - 7, 14, 14);
      ctx.fill(); if (!ok) ctx.stroke();
    });
    const m = mistakes(w, dots);
    out.value = m ? `Step ${steps} · ${m} mistake${m > 1 ? 's' : ''} (ringed)` : `✓ Learned in ${steps} steps — no mistakes`;
  }
  function reset() { clearInterval(timer); dots = makeDots(seed); w = [0.2, -0.5, 0.6]; steps = 0; draw(); }
  ui.querySelector('[data-1]').onclick = () => { clearInterval(timer); if (learnStep(w, dots)) steps++; draw(); };
  ui.querySelector('[data-all]').onclick = () => {
    clearInterval(timer);
    const tick = () => { if (steps < 2000 && learnStep(w, dots)) { steps++; draw(); } else { clearInterval(timer); draw(); } };
    if (reducedMotion) { while (steps < 2000 && learnStep(w, dots)) steps++; draw(); } else timer = setInterval(tick, 60);
  };
  ui.querySelector('[data-new]').onclick = () => { seed = (seed * 31 + 11) % 997 + 1; reset(); };
  reset();
}
