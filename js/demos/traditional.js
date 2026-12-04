import { canvas, css, html, reducedMotion } from './util.js';

// Same pick task, two robots. The traditional robot goes to a programmed position;
// the Physical AI robot looks with its camera and goes to wherever the cup really is.
const W = 800, H = 360, PROGRAMMED = { x: 250, y: 250 }, HOME = { x: 560, y: 70 }, GRAB = 32;

export const traditionalTarget = () => ({ ...PROGRAMMED });
export const aiTarget = (cup) => ({ ...cup });
export const grabbed = (target, cup) => Math.hypot(target.x - cup.x, target.y - cup.y) <= GRAB;

export default function (el) {
  const { c, ctx, pos } = canvas(el, W, H, 'A robot gripper above a table with a cup you can drag');
  const ui = html(el, `<div class="controls"><button data-t>▶ Traditional robot</button><button class="primary" data-a>▶ Physical AI robot</button>
    <output aria-live="polite">Drag the cup somewhere new, then run each robot.</output></div>`);
  html(el, '<p class="what">What\'s happening? The traditional robot was programmed: "go to x=250, y=250, close the gripper". The Physical AI robot uses a camera and a learned model to find the cup first. Move the cup and compare.</p>');
  const out = ui.querySelector('output');
  const cup = { ...PROGRAMMED };
  let grip = { ...HOME, closed: false, holding: false }, seeing = false, drag = null, busy = false;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 290, W, 70);
    ctx.setLineDash([6, 6]); ctx.strokeStyle = css('--orange'); ctx.lineWidth = 2;
    ctx.strokeRect(PROGRAMMED.x - 30, PROGRAMMED.y - 30, 60, 60); ctx.setLineDash([]);
    ctx.fillStyle = css('--orange'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('programmed spot', PROGRAMMED.x, PROGRAMMED.y + 48);
    ctx.font = '52px system-ui'; ctx.textBaseline = 'middle';
    ctx.fillText('🥤', grip.holding ? grip.x : cup.x, grip.holding ? grip.y + 28 : cup.y);
    if (seeing) { ctx.strokeStyle = css('--cyan'); ctx.lineWidth = 3; ctx.strokeRect(cup.x - 34, cup.y - 34, 68, 68); ctx.fillStyle = css('--cyan'); ctx.font = '13px "IBM Plex Mono", monospace'; ctx.fillText('cup 96%', cup.x, cup.y - 44); }
    // camera
    ctx.font = '30px system-ui'; ctx.fillText('📷', 740, 40);
    // arm
    ctx.strokeStyle = css('--fg'); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(grip.x, 0); ctx.lineTo(grip.x, grip.y - 14); ctx.stroke();
    const w = grip.closed ? 10 : 24;
    ctx.beginPath(); ctx.moveTo(grip.x - w, grip.y + 14); ctx.lineTo(grip.x - w, grip.y - 14); ctx.lineTo(grip.x + w, grip.y - 14); ctx.lineTo(grip.x + w, grip.y + 14); ctx.stroke();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));
  async function moveTo(x, y) {
    const sx = grip.x, sy = grip.y, n = reducedMotion ? 1 : 30;
    for (let i = 1; i <= n; i++) { grip.x = sx + ((x - sx) * i) / n; grip.y = sy + ((y - sy) * i) / n; draw(); await wait(16); }
  }
  async function run(useAI) {
    if (busy) return;
    busy = true; ui.querySelectorAll('button').forEach((b) => (b.disabled = true));
    grip = { ...HOME, closed: false, holding: false }; seeing = false; draw();
    if (useAI) { out.value = '📷 Looking for the cup…'; seeing = true; draw(); await wait(700); }
    else out.value = 'Following the program: go to (250, 250)…';
    const t = useAI ? aiTarget(cup) : traditionalTarget();
    await moveTo(t.x, 120); await moveTo(t.x, t.y - 28);
    grip.closed = true; const ok = grabbed(t, cup); grip.holding = ok; draw(); await wait(250);
    await moveTo(t.x, 110);
    out.value = ok ? `✓ ${useAI ? 'Found the cup and picked it up.' : 'Picked it up — the cup was exactly where it was programmed.'}`
      : '✗ Grabbed thin air — the cup was moved, and the program didn\'t know.';
    await wait(900);
    grip = { ...HOME, closed: false, holding: false }; seeing = false; draw();
    busy = false; ui.querySelectorAll('button').forEach((b) => (b.disabled = false));
  }
  ui.querySelector('[data-t]').onclick = () => run(false);
  ui.querySelector('[data-a]').onclick = () => run(true);
  c.addEventListener('pointerdown', (e) => { const p = pos(e); if (!busy && Math.hypot(p.x - cup.x, p.y - cup.y) < 40) { drag = true; c.setPointerCapture(e.pointerId); } });
  c.addEventListener('pointermove', (e) => { if (!drag) return; const p = pos(e); cup.x = Math.max(40, Math.min(W - 40, p.x)); cup.y = Math.max(160, Math.min(265, p.y)); draw(); });
  c.addEventListener('pointerup', () => (drag = null));
  c.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
    if (d && !busy) { e.preventDefault(); cup.x = Math.max(40, Math.min(W - 40, cup.x + d)); draw(); }
  });
  draw();
}
