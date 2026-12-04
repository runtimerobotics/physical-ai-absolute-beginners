import { canvas, css, esc, html, reducedMotion } from './util.js';

// Vision-Language-Action pipeline, step by step: image + instruction → tokens → model → action tokens → motion.
const W = 800, H = 340;
const OBJ = { apple: { e: '🍎', x: 170, y: 250 }, banana: { e: '🍌', x: 330, y: 255 }, cup: { e: '🥤', x: 470, y: 245 }, bowl: { e: '🥣', x: 620, y: 260 }, box: { e: '📦', x: 720, y: 250 } };
const COMMANDS = [
  ['Put the apple in the bowl', 'apple', 'bowl'],
  ['Put the banana in the box', 'banana', 'box'],
  ['Move the cup next to the apple', 'cup', 'apple'],
];

export default function (el) {
  const pipe = html(el, `<div class="loop" style="font-size:.8em;margin-bottom:.5em">
    <span class="step" data-k="0">📷 Camera image</span><span>+</span><span class="step" data-k="1">💬 Instruction</span><span>→</span>
    <span class="step" data-k="2">🧠 VLA model</span><span>→</span><span class="step" data-k="3">🦾 Actions</span></div>`);
  const tokens = html(el, '<div class="muted" style="font-size:.7em;min-height:1.6em;font-family:ui-monospace,monospace" aria-live="polite"></div>');
  const { c, ctx } = canvas(el, W, H, 'Robot gripper above a table with fruit, a cup, a bowl and a box');
  c.style.maxHeight = '280px';
  const ui = html(el, `<div class="controls"><select aria-label="Instruction">${COMMANDS.map((c, i) => `<option value="${i}">${esc(c[0])}</option>`).join('')}</select>
    <button class="primary">▶ Run</button></div>`);
  html(el, '<p class="what">What\'s happening? The model reads the picture and your words together, then outputs a sequence of small actions — like ChatGPT predicting the next word, but predicting the next movement. (Simplified illustration.)</p>');
  let objs = structuredClone(OBJ), grip = { x: 400, y: 70, open: true, holding: null }, boxes = false;

  const light = (k) => pipe.querySelectorAll('.step').forEach((s) => s.classList.toggle('on', +s.dataset.k === k));
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 290, W, 50);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    Object.entries(objs).forEach(([name, o]) => {
      ctx.font = '56px system-ui'; ctx.fillText(o.e, o.x, o.y);
      if (boxes) { ctx.strokeStyle = css('--accent'); ctx.lineWidth = 2; ctx.strokeRect(o.x - 36, o.y - 36, 72, 72); ctx.fillStyle = css('--accent'); ctx.font = '13px system-ui'; ctx.fillText(name, o.x, o.y - 46); }
    });
    ctx.strokeStyle = css('--fg'); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(grip.x, 0); ctx.lineTo(grip.x, grip.y - 20); ctx.stroke();
    const w = grip.open ? 26 : 12;
    ctx.beginPath(); ctx.moveTo(grip.x - w, grip.y + 10); ctx.lineTo(grip.x - w, grip.y - 20); ctx.lineTo(grip.x + w, grip.y - 20); ctx.lineTo(grip.x + w, grip.y + 10); ctx.stroke();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));
  const moveTo = async (x, y) => {
    const sx = grip.x, sy = grip.y, n = reducedMotion ? 1 : 25;
    for (let i = 1; i <= n; i++) {
      grip.x = sx + ((x - sx) * i) / n; grip.y = sy + ((y - sy) * i) / n;
      if (grip.holding) { objs[grip.holding].x = grip.x; objs[grip.holding].y = grip.y + 20; }
      draw(); await wait(16);
    }
  };
  ui.querySelector('button').onclick = async (e) => {
    e.target.disabled = true;
    const [text, what, where] = COMMANDS[ui.querySelector('select').value];
    objs = structuredClone(OBJ); grip = { x: 400, y: 70, open: true, holding: null }; boxes = false;
    light(0); boxes = true; draw(); tokens.textContent = 'image → 256 patches'; await wait(900);
    light(1); tokens.textContent = text.toLowerCase().split(' ').map((t) => `[${t}]`).join(' '); await wait(1100);
    light(2); tokens.textContent += '  →  thinking…'; await wait(900);
    const o = objs[what], d = objs[where], dropX = where === 'apple' ? d.x + 70 : d.x;
    light(3); tokens.textContent = `move(${o.x},${o.y - 50}) · down · close · up · move(${dropX},${d.y - 50}) · down · open · up`;
    await moveTo(o.x, o.y - 50); await moveTo(o.x, o.y - 20);
    grip.open = false; grip.holding = what; draw(); await wait(200);
    await moveTo(o.x, 90); await moveTo(dropX, 90); await moveTo(dropX, d.y - 25);
    grip.open = true; grip.holding = null; draw(); await wait(200);
    await moveTo(dropX, 70); light(-1);
    tokens.textContent += '  ✓ done';
    e.target.disabled = false;
  };
  draw();
}
