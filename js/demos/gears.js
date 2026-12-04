import { canvas, css, html, reducedMotion } from './util.js';

// A gearbox trades speed for strength: output torque = motor torque × ratio × efficiency, output speed = motor speed ÷ ratio.
const W = 800, H = 280, MOTOR_TORQUE = 0.5, MOTOR_RPM = 3000, ARM = 0.3, G = 9.81;

export function gearOut(ratio, efficiency = 0.85) {
  const torque = MOTOR_TORQUE * ratio * efficiency;
  return { torque, rpm: MOTOR_RPM / ratio, liftKg: torque / (G * ARM) };
}

export default function (el) {
  const { ctx } = canvas(el, W, H, 'A small motor gear driving a larger output gear');
  const ui = html(el, `<div><div class="controls"><label>Gear ratio <input type="range" min="1" max="100" step="1" value="10"> <output data-o="n"></output></label>
    <button data-p="1">1:1 direct</button><button data-p="9">9:1 quasi-direct (legged robots)</button><button data-p="100">100:1 harmonic drive (arms)</button></div>
    <div class="controls"><output data-o="r" aria-live="polite"></output></div></div>`);
  html(el, '<p class="what">What\'s happening? The motor (0.5 N·m at 3,000 rpm) is fast but weak. A gearbox makes the output slower but much stronger. Robot arms use big ratios (strong, precise); legged robots use small ratios so the leg can feel and absorb bumps ("backdrivable").</p>');
  const slider = ui.querySelector('input');
  let angle = 0;
  function draw() {
    const n = +slider.value, out = gearOut(n);
    const r1 = 28, r2 = Math.min(120, 28 * Math.sqrt(n) * 1.2);
    const cx1 = 150, cx2 = cx1 + r1 + r2 + 6, cy = 140;
    ctx.clearRect(0, 0, W, H);
    const gear = (cx, r, a, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.stroke();
      const teeth = Math.max(8, Math.round(r / 4));
      for (let k = 0; k < teeth; k++) { const t = a + (k * 2 * Math.PI) / teeth; ctx.beginPath(); ctx.moveTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); ctx.lineTo(cx + (r + 7) * Math.cos(t), cy + (r + 7) * Math.sin(t)); ctx.stroke(); }
    };
    gear(cx1, r1, angle, css('--cyan'));
    gear(cx2, r2, -angle / n, css('--orange'));
    ctx.fillStyle = css('--muted'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('motor', cx1, cy + r1 + 26); ctx.fillText('output', cx2, cy + Math.min(r2, 120) + 26);
    // meters
    const bar = (y, label, frac, txt, color) => {
      ctx.fillStyle = css('--muted'); ctx.textAlign = 'left'; ctx.fillText(label, 560, y - 8);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(560, y, 220, 14);
      ctx.fillStyle = color; ctx.fillRect(560, y, 220 * Math.min(1, frac), 14);
      ctx.fillStyle = css('--fg'); ctx.fillText(txt, 560, y + 34);
    };
    bar(70, 'output strength (torque)', out.torque / 45, `${out.torque.toFixed(1)} N·m`, css('--orange'));
    bar(170, 'output speed', out.rpm / MOTOR_RPM, `${Math.round(out.rpm)} rpm`, css('--cyan'));
    ui.querySelector('[data-o="n"]').value = `${n}:1`;
    ui.querySelector('[data-o="r"]').value = `Can hold about ${out.liftKg.toFixed(1)} kg at the end of a 30 cm arm · ${(out.rpm / 60 * 360).toFixed(0)}°/s`;
  }
  slider.oninput = draw;
  ui.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { slider.value = b.dataset.p; draw(); }));
  const spin = () => { if (el.isConnected && el.offsetParent) { angle += 0.08; draw(); } requestAnimationFrame(spin); };
  reducedMotion ? draw() : spin();
}
