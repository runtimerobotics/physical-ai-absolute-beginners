import { canvas, css, html, reducedMotion } from './util.js';

// Illustration of a diffusion policy: start from random noise and remove a little noise each step
// until a smooth trajectory appears. Demonstrations went both over and under the obstacle, so
// different random starts end up as different — but each valid — paths.
// shortcut: the "denoiser" pulls toward the nearer of two hand-drawn demo paths; a real policy learns it with a neural network.
const W = 800, H = 360, N = 40, STEPS = 30;
const A = { x: 70, y: 180 }, B = { x: 730, y: 180 };
export const modes = [-1, 1].map((side) => Array.from({ length: N }, (_, i) => {
  const t = i / (N - 1);
  return { x: A.x + (B.x - A.x) * t, y: A.y + side * 120 * Math.sin(Math.PI * t) };
}));

export function denoise(seed = 1, steps = STEPS) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  let path = modes[0].map((p) => ({ x: p.x, y: A.y + gauss() * 110 }));
  const frames = [path];
  const mean = path.slice(5, -5).reduce((a, p) => a + p.y, 0) / (N - 10);
  const target = mean < A.y ? modes[0] : modes[1]; // the noise "decides" over vs under
  for (let k = 1; k <= steps; k++) {
    const sigma = 40 * (1 - k / steps) ** 2, pull = 0.18;
    path = path.map((p, i) => {
      if (i === 0 || i === N - 1) return target[i];
      return { x: target[i].x, y: p.y + (target[i].y - p.y) * pull + gauss() * sigma * 0.3 };
    });
    frames.push(path);
  }
  return { frames, target };
}

export default function (el) {
  const { ctx } = canvas(el, W, H, 'A noisy squiggle gradually turning into a smooth path around an obstacle');
  const ui = html(el, `<div class="controls"><button class="primary">▶ Generate a trajectory</button><output aria-live="polite"></output></div>`);
  html(el, '<p class="what">What\'s happening? A diffusion policy starts with pure noise and, step by step, removes a little noise — guided by what it learned from demonstrations — until a smooth arm trajectory appears. Press again: sometimes it goes over, sometimes under, because both were in the training data. (Simplified illustration.)</p>');
  const out = ui.querySelector('output');
  let seed = 1, timer;
  function draw(path, k) {
    ctx.clearRect(0, 0, W, H);
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2;
    modes.forEach((m) => { ctx.beginPath(); m.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); });
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,114,159,.35)'; ctx.fillRect(360, 140, 80, 80);
    ctx.fillStyle = css('--muted'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('obstacle', 400, 240); ctx.fillText('dashed = demonstrations', 400, 342);
    if (path) {
      ctx.strokeStyle = k === STEPS ? css('--cyan') : css('--orange'); ctx.lineWidth = 3;
      ctx.beginPath(); path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      path.forEach((p) => { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); });
    }
    ctx.font = '30px system-ui'; ctx.textBaseline = 'middle';
    ctx.fillText('✋', A.x - 30, A.y); ctx.fillText('🍎', B.x + 30, B.y);
  }
  ui.querySelector('button').onclick = () => {
    clearInterval(timer);
    const { frames, target } = denoise(seed);
    seed = (seed * 48271) % 2147483647;
    const side = target === modes[0] ? 'over' : 'under';
    let k = 0;
    const show = () => { draw(frames[k], k); out.value = k < STEPS ? `Denoising step ${k} / ${STEPS}` : `✓ Smooth path — goes ${side} the obstacle`; };
    if (reducedMotion) { k = STEPS; show(); return; }
    timer = setInterval(() => { show(); if (++k > STEPS) clearInterval(timer); }, 70);
  };
  draw(null);
}
