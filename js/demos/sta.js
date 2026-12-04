import { canvas, css, html, reducedMotion } from './util.js';

// A robot drives along 3 lanes. Each tick it Senses (distance ahead), Thinks (pick a free lane), Acts (steer).
const W = 800, H = 300, LANES = [75, 150, 225];

export default function (el) {
  const { c, ctx, pos } = canvas(el, W, H, 'Robot driving in lanes; drag the orange box to block it');
  const ui = html(el, `<div class="controls">
    <button class="primary" data-play>${reducedMotion ? '▶ Play' : '⏸ Pause'}</button>
    <label>Speed <input type="range" min="0.2" max="2" step="0.1" value="1"></label>
    <span aria-live="polite"><output></output></span></div>`);
  html(el, '<p class="what">What\'s happening? Drag the orange box (or focus the picture and use arrow keys). The robot senses the distance ahead, thinks about which lane is free, and acts by steering.</p>');
  const out = ui.querySelector('output');
  const speed = ui.querySelector('input');
  let running = !reducedMotion;
  const robot = { x: 40, y: LANES[1], lane: 1 };
  const box = { x: 520, y: LANES[1] - 30, w: 60, h: 60 };
  let state = { dist: Infinity, decision: 'keep going', act: 'straight' };
  let drag = null;

  const laneOf = (y) => LANES.findIndex((l) => Math.abs(l - y) < 45);
  function tick() {
    // SENSE: how far is the box in my lane?
    const ahead = box.x - (robot.x + 25);
    const inLane = laneOf(box.y + box.h / 2) === robot.lane;
    state.dist = inLane && ahead > -box.w ? Math.max(0, ahead) : Infinity;
    // THINK: if it's close, choose the nearest lane the box is not in
    if (state.dist < 170) {
      const boxLane = laneOf(box.y + box.h / 2);
      const options = [robot.lane - 1, robot.lane + 1].filter((l) => l >= 0 && l < 3 && l !== boxLane);
      robot.lane = options[0] ?? robot.lane;
      state.decision = `obstacle! switch to lane ${robot.lane + 1}`;
    } else state.decision = 'path clear, keep going';
    // ACT: steer toward target lane and move forward
    const dy = LANES[robot.lane] - robot.y;
    robot.y += Math.sign(dy) * Math.min(Math.abs(dy), 3 * speed.value);
    state.act = Math.abs(dy) < 1 ? 'drive straight' : dy < 0 ? 'steer up' : 'steer down';
    robot.x += 2 * speed.value;
    if (robot.x > W + 30) { robot.x = -30; }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = css('--line'); ctx.setLineDash([12, 12]); ctx.lineWidth = 2;
    [112, 188].forEach((y) => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
    ctx.setLineDash([]);
    // sensor beam
    const beam = Math.min(state.dist, 170);
    ctx.fillStyle = state.dist < 170 ? 'rgba(230,103,103,.25)' : 'rgba(57,135,229,.18)';
    ctx.fillRect(robot.x + 25, robot.y - 6, beam === Infinity ? 170 : beam, 12);
    // box
    ctx.fillStyle = css('--accent-2'); ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 8); ctx.fill();
    // robot
    ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🤖', robot.x, robot.y);
    const phase = Math.floor(performance.now() / (600 / speed.value)) % 3;
    out.value = `👀 Sense: ${state.dist === Infinity ? 'nothing ahead' : `${Math.round(state.dist)} px ahead`} · 🧠 Think: ${state.decision} · 🦾 Act: ${state.act}`;
    ['👀 SENSE', '🧠 THINK', '🦾 ACT'].forEach((t, i) => {
      ctx.font = '700 16px system-ui'; ctx.textAlign = 'left';
      ctx.fillStyle = i === phase && running ? css('--accent') : css('--muted');
      ctx.fillText(t, 20 + i * 120, 22);
    });
  }

  function frame() {
    if (c.offsetParent) { if (running) tick(); draw(); } // skip work while the slide is hidden
    requestAnimationFrame(frame);
  }
  frame();

  ui.querySelector('[data-play]').onclick = (e) => { running = !running; e.target.textContent = running ? '⏸ Pause' : '▶ Play'; };
  c.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (p.x > box.x && p.x < box.x + box.w && p.y > box.y && p.y < box.y + box.h) { drag = { dx: p.x - box.x, dy: p.y - box.y }; c.setPointerCapture(e.pointerId); }
  });
  c.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pos(e);
    box.x = Math.max(0, Math.min(W - box.w, p.x - drag.dx));
    box.y = Math.max(0, Math.min(H - box.h, p.y - drag.dy));
  });
  c.addEventListener('pointerup', () => (drag = null));
  c.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -75], ArrowDown: [0, 75] }[e.key];
    if (!d) return;
    e.preventDefault();
    box.x = Math.max(0, Math.min(W - box.w, box.x + d[0]));
    box.y = Math.max(LANES[0] - 30, Math.min(LANES[2] - 30, box.y + d[1]));
  });
}
