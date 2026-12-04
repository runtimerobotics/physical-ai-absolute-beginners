import { canvas, css, html } from './util.js';

// Sensor fusion: a jumpy position sensor (like GPS or a camera) and a smooth but drifting one (wheel odometry).
// A complementary filter trusts the wheels from moment to moment and the jumpy sensor over the long run.
const W = 800, H = 320, N = 300, DT = 0.05;

export function simulateFusion(seed = 3, alpha = 0.92) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const truth = [], meas = [], odo = [], fused = [];
  let o = 0, f = 0;
  for (let i = 0; i < N; i++) {
    const t = i * DT;
    const x = 2 * Math.sin(t * 0.4) + t * 0.3;
    const prev = truth.at(-1) ?? 0;
    truth.push(x);
    meas.push(x + gauss() * 0.6); // noisy every reading, but never drifts
    const step = (x - prev) * 1.08 + 0.004; // wheels slip a little: small error that adds up
    o += i ? step : 0; odo.push(o);
    f = i ? alpha * (f + step) + (1 - alpha) * meas[i] : meas[0];
    fused.push(f);
  }
  const rms = (a) => Math.sqrt(a.reduce((acc, v, i) => acc + (v - truth[i]) ** 2, 0) / N);
  return { truth, meas, odo, fused, err: { meas: rms(meas), odo: rms(odo), fused: rms(fused) } };
}

export default function (el) {
  const { ctx } = canvas(el, W, H, 'Graph comparing a noisy sensor, drifting wheel odometry and the fused estimate');
  const ui = html(el, `<div><div class="controls">
    <label><input type="checkbox" data-s="meas" checked> 📡 Jumpy sensor</label>
    <label><input type="checkbox" data-s="odo" checked> ⚙️ Wheel odometry</label>
    <label><input type="checkbox" data-s="fused" checked> 🧩 Fused</label>
    <button data-new>New run</button></div><div class="controls"><output aria-live="polite"></output></div></div>`);
  html(el, '<p class="what">What\'s happening? The white line is where the robot really is. The jumpy sensor is right on average but noisy. The wheels are smooth but slowly drift away. Fusing them — trust the wheels second by second, let the jumpy sensor correct the drift — beats both.</p>');
  const out = ui.querySelector('output');
  let seed = 3;
  const COLORS = { meas: '--orange', odo: '--pink', fused: '--cyan' };
  function draw() {
    const r = simulateFusion(seed);
    const all = [...r.truth, ...r.meas];
    const lo = Math.min(...all) - 0.5, hi = Math.max(...all) + 0.5;
    const X = (i) => 20 + (i / (N - 1)) * (W - 40), Y = (v) => H - 20 - ((v - lo) / (hi - lo)) * (H - 40);
    ctx.clearRect(0, 0, W, H);
    const line = (arr, color, width, dots) => {
      ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width;
      if (dots) { arr.forEach((v, i) => { ctx.beginPath(); ctx.arc(X(i), Y(v), 2.5, 0, 7); ctx.fill(); }); return; }
      ctx.beginPath(); arr.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)))); ctx.stroke();
    };
    line(r.truth, css('--fg'), 2);
    ui.querySelectorAll('[data-s]').forEach((cb) => { if (cb.checked) line(r[cb.dataset.s], css(COLORS[cb.dataset.s]), cb.dataset.s === 'fused' ? 3 : 2, cb.dataset.s === 'meas'); });
    out.value = `Average error — jumpy sensor ${r.err.meas.toFixed(2)} · wheels ${r.err.odo.toFixed(2)} · fused ${r.err.fused.toFixed(2)}`;
  }
  ui.addEventListener('input', draw);
  ui.querySelector('[data-new]').onclick = () => { seed = (seed * 37 + 5) % 991 + 1; draw(); };
  draw();
}
