import { canvas, css, html } from './util.js';

// Two-finger grip: friction from both fingers (2 × μ × squeeze) must beat the weight (m × g).
const W = 800, H = 260, G = 9.81;
export const minSqueeze = (massKg, mu) => (massKg * G) / (2 * mu);

const SURFACES = { rubber: 0.9, plastic: 0.4, 'wet glass': 0.15 };

export default function (el) {
  const { ctx } = canvas(el, W, H, 'Two gripper fingers squeezing an object; it holds or slips');
  const ui = html(el, `<div><div class="controls">
    <label>Object <select data-m><option value="0.05">🥚 egg · 50 g</option><option value="0.3" selected>🥤 full cup · 300 g</option><option value="1">📕 book · 1 kg</option></select></label>
    <label>Finger pads <select data-f>${Object.keys(SURFACES).map((k) => `<option>${k}</option>`).join('')}</select></label>
    <label>Squeeze <input type="range" min="0" max="40" step="0.5" value="5"> <output data-o="s"></output></label></div>
    <div class="controls"><output data-o="r" aria-live="polite"></output></div></div>`);
  html(el, '<p class="what">What\'s happening? Fingers hold things with friction, not just force. Grippy pads need much less squeeze — which is why robot fingertips are rubbery, and why touch sensors matter: squeeze an egg too hard and it breaks, too soft and it slips.</p>');
  const [m, f] = [ui.querySelector('[data-m]'), ui.querySelector('[data-f]')];
  const s = ui.querySelector('input');
  function draw() {
    const mass = +m.value, mu = SURFACES[f.value], need = minSqueeze(mass, mu), squeeze = +s.value;
    const holds = squeeze >= need, crush = mass === 0.05 && squeeze > 25;
    const drop = holds ? 0 : 50;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = css('--line'); ctx.fillRect(0, 240, W, 3);
    const gap = 70 - Math.min(squeeze, 40) * 0.4;
    ctx.fillStyle = css('--blue');
    ctx.fillRect(400 - gap - 26, 60, 26, 120); ctx.fillRect(400 + gap, 60, 26, 120);
    ctx.fillRect(400 - gap - 26, 40, gap * 2 + 52, 20);
    ctx.font = '84px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(crush ? '🍳' : m.options[m.selectedIndex].text.split(' ')[0], 400, 125 + drop);
    ctx.fillStyle = css('--muted'); ctx.font = '13px "IBM Plex Mono", monospace';
    ctx.fillText(`friction ↑ 2 × ${mu} × ${squeeze.toFixed(1)} N = ${(2 * mu * squeeze).toFixed(1)} N`, 160, 90);
    ctx.fillText(`weight ↓ ${(mass * G).toFixed(1)} N`, 160, 120);
    ui.querySelector('[data-o="s"]').value = `${squeeze.toFixed(1)} N`;
    ui.querySelector('[data-o="r"]').value = crush ? '✗ Squeezed too hard — the egg broke'
      : holds ? `✓ Holds. Minimum squeeze needed: ${need.toFixed(1)} N` : `✗ Slips! Needs at least ${need.toFixed(1)} N with ${f.value} pads`;
  }
  ui.addEventListener('input', draw);
  draw();
}
