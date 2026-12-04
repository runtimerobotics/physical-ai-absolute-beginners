import { canvas, css, html, reducedMotion } from './util.js';

// Why fast "thinking" matters: while the robot is still processing, it keeps moving blind.
// Stopping distance = speed × delay (reaction) + speed² / (2 × braking).
const W = 800, H = 260, SEE = 4, BRAKE = 3, PX = 150; // sees the wall 4 m ahead; brakes at 3 m/s²; 150 px per metre

export const stopDistance = (v, delayS) => v * delayS + (v * v) / (2 * BRAKE);

export default function (el) {
  const { ctx } = canvas(el, W, H, 'A robot driving toward a wall; it brakes after a thinking delay');
  const ui = html(el, `<div><div class="controls">
    <label>Speed <input type="range" min="0.5" max="4" step="0.25" value="1.5" data-k="v"> <output data-o="v"></output></label>
    <label>Thinking delay <input type="range" min="0.02" max="1.5" step="0.02" value="0.1" data-k="d"> <output data-o="d"></output></label>
    <button class="primary">▶ Drive</button></div><div class="controls"><output data-o="r" aria-live="polite"></output></div></div>`);
  html(el, '<p class="what">What\'s happening? The robot spots the wall 4 m away. During the thinking delay it keeps moving at full speed, then it brakes. Faster robots need faster brains — that\'s why the motor loop runs on a small chip right at the motor, not in the cloud.</p>');
  const v = ui.querySelector('[data-k="v"]'), d = ui.querySelector('[data-k="d"]');
  let x = 0, phase = 'idle';
  function draw() {
    const wallX = 60 + SEE * PX;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = css('--line'); ctx.fillRect(0, 180, W, 3);
    ctx.fillStyle = css('--pink'); ctx.fillRect(wallX, 60, 14, 120);
    const blind = v.value * d.value * PX;
    ctx.fillStyle = 'rgba(255,177,90,.25)'; ctx.fillRect(60, 150, Math.min(blind, W - 60), 24);
    ctx.fillStyle = css('--orange'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
    ctx.fillText('moving blind while thinking', 64, 146);
    ctx.font = '48px system-ui'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillText('🤖', 40 + Math.min(x * PX, W - 60), 150);
    const s = stopDistance(+v.value, +d.value);
    ui.querySelector('[data-o="v"]').value = `${(+v.value).toFixed(2)} m/s`;
    ui.querySelector('[data-o="d"]').value = `${Math.round(d.value * 1000)} ms`;
    ui.querySelector('[data-o="r"]').value = `Blind distance ${(v.value * d.value).toFixed(2)} m + braking ${(v.value ** 2 / (2 * BRAKE)).toFixed(2)} m = ${s.toFixed(2)} m → ${s <= SEE ? '✓ stops in time' : '✗ crash'}`;
  }
  ui.addEventListener('input', () => { x = 0; draw(); });
  ui.querySelector('button').onclick = () => {
    const vv = +v.value, dd = +d.value, end = Math.min(stopDistance(vv, dd), SEE);
    let t = 0;
    const step = () => {
      t += 1 / 60;
      x = t < dd ? vv * t : Math.min(end, vv * dd + vv * (t - dd) - 0.5 * BRAKE * (t - dd) ** 2);
      draw();
      if (x < end - 1e-3 && t < 10) requestAnimationFrame(step);
    };
    if (reducedMotion) { x = end; draw(); } else step();
  };
  draw();
}
