import { canvas, css, html } from './util.js';

// Two-link robot arm. Drag the target; inverse kinematics computes the two joint angles.
const W = 800, H = 450, BASE = { x: 400, y: 420 }, L1 = 170, L2 = 140;

export function solveIK(tx, ty) {
  let dx = tx - BASE.x, dy = BASE.y - ty;
  let d = Math.hypot(dx, dy);
  const max = L1 + L2 - 1, min = Math.abs(L1 - L2) + 1;
  if (d > max || d < min) { const k = Math.max(min, Math.min(max, d)) / d; dx *= k; dy *= k; d = Math.hypot(dx, dy); }
  // law of cosines; elbow-up solution
  const cosElbow = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  const elbow = -Math.acos(Math.max(-1, Math.min(1, cosElbow)));
  const shoulder = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(elbow), L1 + L2 * Math.cos(elbow));
  return { shoulder, elbow, reach: { x: BASE.x + dx, y: BASE.y - dy } };
}

export default function (el) {
  const { c, ctx, pos } = canvas(el, W, H, 'Two-joint robot arm; drag the target or use arrow keys');
  const out = html(el, '<div class="controls"><output aria-live="polite"></output></div>').querySelector('output');
  html(el, '<p class="what">What\'s happening? You choose where the hand should go. The robot works out the shoulder and elbow angles — this is called <strong>inverse kinematics</strong>.</p>');
  const target = { x: 560, y: 220 };
  let dragging = false;

  function draw() {
    const { shoulder, elbow, reach } = solveIK(target.x, target.y);
    const e = { x: BASE.x + L1 * Math.cos(shoulder), y: BASE.y - L1 * Math.sin(shoulder) };
    const h = { x: e.x + L2 * Math.cos(shoulder + elbow), y: e.y - L2 * Math.sin(shoulder + elbow) };
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = css('--line'); ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.arc(BASE.x, BASE.y, L1 + L2, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = css('--muted'); ctx.fillRect(BASE.x - 50, BASE.y, 100, 30);
    ctx.lineCap = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = css('--accent');
    ctx.beginPath(); ctx.moveTo(BASE.x, BASE.y); ctx.lineTo(e.x, e.y); ctx.lineTo(h.x, h.y); ctx.stroke();
    [BASE, e].forEach((p) => { ctx.fillStyle = css('--fg'); ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 7); ctx.fill(); });
    ctx.font = '36px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✋', h.x, h.y);
    ctx.strokeStyle = css('--accent-2'); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(target.x, target.y, 18, 0, 7); ctx.moveTo(target.x - 26, target.y); ctx.lineTo(target.x + 26, target.y);
    ctx.moveTo(target.x, target.y - 26); ctx.lineTo(target.x, target.y + 26); ctx.stroke();
    const deg = (r) => Math.round((r * 180) / Math.PI);
    ctx.fillStyle = css('--fg'); ctx.font = '700 18px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(`shoulder ${deg(shoulder)}°`, 20, 30); ctx.fillText(`elbow ${deg(elbow)}°`, 20, 56);
    const reachable = Math.hypot(reach.x - target.x, reach.y - target.y) < 2;
    out.value = `Shoulder ${deg(shoulder)}°, elbow ${deg(elbow)}°${reachable ? '' : ' — target out of reach, stretching as far as possible'}`;
  }
  const move = (e) => { const p = pos(e); target.x = Math.max(0, Math.min(W, p.x)); target.y = Math.max(0, Math.min(H, p.y)); draw(); };
  c.addEventListener('pointerdown', (e) => { dragging = true; c.setPointerCapture(e.pointerId); move(e); });
  c.addEventListener('pointermove', (e) => dragging && move(e));
  c.addEventListener('pointerup', () => (dragging = false));
  c.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
    if (!d) return;
    e.preventDefault(); target.x += d[0]; target.y += d[1]; draw();
  });
  draw();
}
