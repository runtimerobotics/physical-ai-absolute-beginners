import { canvas, css, html, reducedMotion } from './util.js';

// Behaviour cloning in its simplest form: the robot looks up the nearest point of your demonstration
// and heads toward the point just after it — so it can join and follow the path from a new start.
const W = 800, H = 400;

export function policy(demo, p, lookahead = 4) {
  let best = 0, bestD = Infinity;
  demo.forEach((q, i) => { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < bestD) { bestD = d; best = i; } });
  return { target: demo[Math.min(demo.length - 1, best + lookahead)], done: best >= demo.length - 2 };
}

export default function (el) {
  const { c, ctx, pos } = canvas(el, W, H, 'Draw a path for the robot to copy');
  const ui = html(el, `<div class="controls"><button class="primary" data-learn disabled>🎓 Learn my path</button>
    <button data-try disabled>🤖 Try from a new start</button><button data-clear>Clear</button><output aria-live="polite">Draw a path with your mouse or finger.</output></div>`);
  html(el, '<p class="what">What\'s happening? You are the teacher. The robot memorises your example, then — starting somewhere you never showed it — finds the closest part of your path and copies what you did next.</p>');
  const out = ui.querySelector('output');
  const [learnBtn, tryBtn] = [ui.querySelector('[data-learn]'), ui.querySelector('[data-try]')];
  let path = [], demo = null, trail = [], drawing = false, anim;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = demo ? css('--line') : css('--accent-2');
    ctx.beginPath(); path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    if (path.length) { ctx.font = '28px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', path.at(-1).x, path.at(-1).y - 22); }
    if (trail.length) {
      ctx.strokeStyle = css('--accent'); ctx.lineWidth = 3;
      ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      ctx.font = '34px system-ui'; ctx.fillText('🤖', trail.at(-1).x, trail.at(-1).y);
    }
  }
  c.addEventListener('pointerdown', (e) => {
    cancelAnimationFrame(anim); drawing = true; demo = null; trail = []; path = [pos(e)];
    c.setPointerCapture(e.pointerId); learnBtn.disabled = true; tryBtn.disabled = true; draw();
  });
  c.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pos(e); const l = path.at(-1); if (Math.hypot(p.x - l.x, p.y - l.y) > 6) { path.push(p); draw(); } });
  c.addEventListener('pointerup', () => { drawing = false; learnBtn.disabled = path.length < 10; out.value = path.length < 10 ? 'Draw a longer path.' : 'Now press Learn.'; });
  learnBtn.onclick = () => { demo = path.slice(); tryBtn.disabled = false; out.value = `Learned from 1 example (${demo.length} points). Now let it try!`; draw(); };
  tryBtn.onclick = () => {
    cancelAnimationFrame(anim);
    let p = { x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 80) };
    trail = [p];
    let steps = 0;
    const step = () => {
      const { target, done } = policy(demo, p);
      const d = Math.hypot(target.x - p.x, target.y - p.y);
      if (done && d < 4) { out.value = '✓ Reached the flag by copying your example!'; draw(); return; }
      p = d < 4 ? target : { x: p.x + ((target.x - p.x) / d) * 4, y: p.y + ((target.y - p.y) / d) * 4 };
      trail.push(p);
      if (++steps > 2000) { out.value = 'Got stuck — try drawing a smoother path.'; return; }
      if (reducedMotion) step(); else { draw(); anim = requestAnimationFrame(step); }
    };
    out.value = 'Robot is trying…';
    step();
  };
  ui.querySelector('[data-clear]').onclick = () => { cancelAnimationFrame(anim); path = []; trail = []; demo = null; learnBtn.disabled = tryBtn.disabled = true; out.value = 'Draw a path with your mouse or finger.'; draw(); };
  draw();
}
