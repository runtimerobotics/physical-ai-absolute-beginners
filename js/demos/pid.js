import { canvas, css, html } from './util.js';

// A robot slides toward a target line while a constant push (like a slope) works against it.
// The controller sets the motor force from the error: P = how far off, I = error that builds up, D = how fast it's changing.
const W = 800, H = 320, T = 10, DT = 0.01, MASS = 1, DAMP = 0.5, PUSH = -1, TARGET = 1;

export function simulate(kp, ki, kd) {
  let y = 0, v = 0, integral = 0, prevErr = TARGET;
  const ys = [];
  for (let t = 0; t <= T; t += DT) {
    const err = TARGET - y;
    integral += err * DT;
    const deriv = (err - prevErr) / DT;
    prevErr = err;
    const force = Math.max(-20, Math.min(20, kp * err + ki * integral + kd * deriv));
    v += ((force + PUSH - DAMP * v) / MASS) * DT;
    y += v * DT;
    ys.push(y);
  }
  return ys;
}
export function stats(ys) {
  const peak = Math.max(...ys);
  const overshoot = Math.max(0, (peak - TARGET) / TARGET) * 100;
  const finalErr = Math.abs(TARGET - ys.at(-1));
  let settle = null;
  for (let i = ys.length - 1; i >= 0; i--) if (Math.abs(ys[i] - TARGET) > 0.05) { settle = (i + 1) * DT; break; }
  return { overshoot, finalErr, settle: settle === null ? 0 : settle };
}

export default function (el) {
  const { ctx } = canvas(el, W, H, 'Graph of the robot position over time approaching a target line');
  const ui = html(el, `<div><div class="controls">
    <label>P <input type="range" min="0" max="10" step="0.5" value="4" data-k="p"> <output data-o="p"></output></label>
    <label>I <input type="range" min="0" max="5" step="0.25" value="0" data-k="i"> <output data-o="i"></output></label>
    <label>D <input type="range" min="0" max="5" step="0.25" value="0" data-k="d"> <output data-o="d"></output></label>
    <button data-pre="4,0,0">P only</button><button data-pre="4,0,3">PD</button><button class="primary" data-pre="4,2,3">PID</button></div>
    <div class="controls"><output data-o="stats" aria-live="polite"></output></div></div>`);
  html(el, '<p class="what">What\'s happening? <b>P</b> pushes harder the further away it is — fast, but it overshoots and a constant push (like a slope) leaves it short. <b>D</b> brakes when it\'s closing in fast — less overshoot. <b>I</b> remembers the error that keeps building up and removes it. Cruise control and drone stabilisers work this way.</p>');
  const sliders = Object.fromEntries([...ui.querySelectorAll('input')].map((s) => [s.dataset.k, s]));

  function draw() {
    const [kp, ki, kd] = ['p', 'i', 'd'].map((k) => +sliders[k].value);
    ['p', 'i', 'd'].forEach((k) => (ui.querySelector(`[data-o="${k}"]`).value = sliders[k].value));
    const ys = simulate(kp, ki, kd);
    const X = (i) => 50 + (i / (ys.length - 1)) * (W - 70), Y = (y) => H - 40 - (y / 1.8) * (H - 70);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = css('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(50, Y(0)); ctx.lineTo(W - 20, Y(0)); ctx.stroke();
    ctx.setLineDash([8, 6]); ctx.strokeStyle = css('--orange'); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(50, Y(TARGET)); ctx.lineTo(W - 20, Y(TARGET)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = css('--orange'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
    ctx.fillText('target', W - 70, Y(TARGET) - 8);
    ctx.fillStyle = css('--muted'); ctx.fillText('position', 6, 20); ctx.fillText('time →', W - 70, H - 14);
    ctx.strokeStyle = css('--cyan'); ctx.lineWidth = 2;
    ctx.beginPath(); ys.forEach((y, i) => (i ? ctx.lineTo(X(i), Y(Math.max(-0.2, Math.min(1.8, y)))) : ctx.moveTo(X(i), Y(y)))); ctx.stroke();
    const s = stats(ys);
    ui.querySelector('[data-o="stats"]').value = `Overshoot ${s.overshoot.toFixed(0)}% · final error ${s.finalErr.toFixed(2)} · ${s.settle >= T - 0.05 ? 'never settles' : `settles in ${s.settle.toFixed(1)} s`}`;
  }
  ui.addEventListener('input', draw);
  ui.querySelectorAll('[data-pre]').forEach((b) => (b.onclick = () => {
    b.dataset.pre.split(',').forEach((v, k) => (sliders['pid'[k]].value = v)); draw();
  }));
  draw();
}
