import { canvas, css, html, reducedMotion } from './util.js';

// Two robots push a block to a target. Robot A learned ONE push strength in a perfect simulator (no feedback).
// Robot B practised with random friction: it pushes gently, watches the block, and corrects (feedback).
const W = 800, H = 260, START = 100, TARGET = 600, ZONE = 30, MU_SIM = 0.3, G = 9.8;
const stopDistance = (v0, mu) => (v0 * v0) / (2 * mu * G);

export function simulate(muReal) {
  const vSim = Math.sqrt(2 * MU_SIM * G * (TARGET - START)); // perfect for the simulator only
  const a = START + stopDistance(vSim, muReal);
  // B: push gently, measure how far the block really went, update its friction estimate, correct
  let b = START, muEst = MU_SIM; const bSteps = [b];
  for (let k = 0; k < 6 && Math.abs(TARGET - b) > ZONE / 2; k++) {
    const want = (TARGET - b) * (k === 0 ? 0.7 : 1); // careful first push, then trust the estimate
    const v = Math.sign(want) * Math.sqrt(2 * muEst * G * Math.abs(want));
    const moved = Math.sign(v) * stopDistance(v, muReal);
    muEst *= want / moved; // went further than planned → floor is more slippery than thought
    b += moved;
    bSteps.push(b);
  }
  return { a, bSteps };
}

export default function (el) {
  const { ctx } = canvas(el, W, H, 'Two robots pushing blocks to a target under different friction');
  const ui = html(el, `<div class="controls"><label>Reality gap: floor friction
    <input type="range" min="0.12" max="0.6" step="0.02" value="0.3"></label><output></output><button class="primary">▶ Push!</button></div>`);
  const res = html(el, '<p class="what" aria-live="polite"></p>');
  html(el, '<p class="what">What\'s happening? Robot A only ever practised on one perfect simulated floor. Robot B practised on many random floors and learned to check and correct. Move the slider away from 0.30 to make "reality" different from the simulator.</p>');
  const slider = ui.querySelector('input');
  const out = ui.querySelector('output');
  let posA = START, posB = START;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    [[60, 'A · perfect sim only', posA], [170, 'B · randomised + feedback', posB]].forEach(([y, label, x]) => {
      ctx.fillStyle = css('--surface-2'); ctx.fillRect(20, y + 20, W - 40, 8);
      ctx.fillStyle = 'rgba(12,163,12,.3)'; ctx.fillRect(TARGET - ZONE, y - 25, ZONE * 2, 53);
      ctx.fillStyle = css('--muted'); ctx.font = '14px system-ui'; ctx.textAlign = 'left'; ctx.fillText(label, 20, y - 30);
      ctx.fillStyle = css('--accent-2'); ctx.fillRect(x - 18, y - 16, 36, 36);
      ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🤖', START - 50, y + 2);
    });
    ctx.fillStyle = css('--fg'); ctx.font = '700 14px system-ui'; ctx.fillText('target', TARGET, 245);
  }
  const verdict = (x) => (Math.abs(x - TARGET) <= ZONE ? '✓ hit' : x < TARGET ? '✗ stopped short' : '✗ overshot');
  slider.oninput = () => { out.value = (+slider.value).toFixed(2) + (Math.abs(slider.value - MU_SIM) < 0.01 ? ' (same as simulator)' : ''); };
  slider.oninput();
  ui.querySelector('button').onclick = () => {
    const { a, bSteps } = simulate(+slider.value);
    const frames = reducedMotion ? 1 : 40;
    let f = 0, seg = 1;
    posA = posB = START;
    const tick = () => {
      f++;
      const e = 1 - (1 - Math.min(1, f / frames)) ** 2;
      posA = Math.min(W - 20, START + (a - START) * e);
      const from = bSteps[seg - 1], to = bSteps[seg] ?? from;
      posB = from + (to - from) * e;
      draw();
      if (f < frames) return requestAnimationFrame(tick);
      if (seg < bSteps.length - 1) { seg++; f = 0; return requestAnimationFrame(tick); }
      res.textContent = `Robot A: ${verdict(a)} (one push). Robot B: ${verdict(bSteps.at(-1))} after ${bSteps.length - 1} small push${bSteps.length > 2 ? 'es' : ''}.`;
    };
    res.textContent = '';
    tick();
  };
  draw();
}
