import { canvas, css, html, reducedMotion } from './util.js';

// Tabular Q-learning in a small grid: find the battery, avoid puddles, every step costs a little.
const COLS = 7, ROWS = 5, CELL = 80, W = COLS * CELL, H = ROWS * CELL;
const START = [0, 4], GOAL = [6, 0];
const WALLS = new Set(['2,1', '2,2', '2,3', '4,1', '4,3', '4,4']);
const PUDDLES = new Set(['3,0', '5,2', '1,1']);
const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up right down left
const ARROWS = ['↑', '→', '↓', '←'];

export function makeAgent(rand = Math.random) {
  const Q = new Map();
  const q = (s) => Q.get(s) ?? Q.set(s, [0, 0, 0, 0]).get(s);
  const step = ([x, y], a) => {
    const nx = x + MOVES[a][0], ny = y + MOVES[a][1];
    const blocked = nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || WALLS.has(`${nx},${ny}`);
    const s2 = blocked ? [x, y] : [nx, ny];
    const k = `${s2}`;
    if (k === `${GOAL}`) return { s2, r: 10, end: true };
    if (PUDDLES.has(k)) return { s2, r: -5, end: false };
    return { s2, r: -0.2, end: false };
  };
  const best = (s) => { const v = q(`${s}`); return v.indexOf(Math.max(...v)); };
  function episode(eps, onStep) {
    let s = START, total = 0;
    for (let t = 0; t < 120; t++) {
      const a = rand() < eps ? Math.floor(rand() * 4) : best(s);
      const { s2, r, end } = step(s, a);
      const v = q(`${s}`);
      v[a] += 0.5 * (r + (end ? 0 : 0.95 * Math.max(...q(`${s2}`))) - v[a]);
      total += r; onStep?.(s2);
      s = s2;
      if (end) break;
    }
    return total;
  }
  return { q, best, episode, step };
}

export default function (el) {
  const { c, ctx } = canvas(el, W, H, 'Grid world: a robot learns to reach the battery');
  c.style.maxHeight = '320px';
  const ui = html(el, `<div class="controls"><button data-one>Train 1 episode</button><button class="primary" data-many>Train 100</button>
    <button data-run>▶ Run best</button><button data-reset>Reset</button><output aria-live="polite"></output></div>`);
  const chartEl = html(el, '<div></div>');
  const chart = canvas(chartEl, W, 120, 'Chart of total reward per episode');
  chart.c.style.maxHeight = '96px';
  html(el, '<p class="what">What\'s happening? 🔋 = +10 points, 💧 puddle = −5, every step = −0.2. At first the robot moves randomly. Each episode it updates a score for every move in every square. Arrows show its current best move. The chart shows total reward per episode going up.</p>');
  const out = ui.querySelector('output');
  let agent, history, robot, busy = false;
  const eps = () => Math.max(0.05, 0.6 * 0.97 ** history.length);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = `${x},${y}`, X = x * CELL, Y = y * CELL;
      ctx.fillStyle = WALLS.has(k) ? css('--line') : css('--surface-2');
      ctx.fillRect(X + 2, Y + 2, CELL - 4, CELL - 4);
      ctx.font = '36px system-ui';
      if (PUDDLES.has(k)) ctx.fillText('💧', X + CELL / 2, Y + CELL / 2);
      else if (k === `${GOAL}`) ctx.fillText('🔋', X + CELL / 2, Y + CELL / 2);
      else if (!WALLS.has(k) && history.length) {
        const v = agent.q(k);
        if (v.some((n) => n !== 0)) { ctx.fillStyle = css('--muted'); ctx.font = '22px system-ui'; ctx.fillText(ARROWS[agent.best([x, y])], X + CELL / 2, Y + CELL / 2); }
      }
    }
    ctx.font = '40px system-ui'; ctx.fillText('🤖', robot[0] * CELL + CELL / 2, robot[1] * CELL + CELL / 2);
    // reward chart: single series line, one axis
    const g = chart.ctx; g.clearRect(0, 0, W, 120);
    g.fillStyle = css('--muted'); g.font = '12px system-ui'; g.textAlign = 'left';
    g.fillText(`Reward per episode (${history.length} episodes)`, 6, 14);
    if (history.length > 1) {
      const lo = Math.min(-30, ...history), hi = 10;
      const X = (i) => 40 + (i / (history.length - 1)) * (W - 50), Y = (v) => 110 - ((v - lo) / (hi - lo)) * 85;
      g.strokeStyle = css('--line'); g.lineWidth = 1; g.beginPath(); g.moveTo(40, Y(0)); g.lineTo(W - 10, Y(0)); g.stroke();
      g.fillText('0', 24, Y(0) + 4);
      g.strokeStyle = css('--accent'); g.lineWidth = 2; g.beginPath();
      history.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)))); g.stroke();
    }
  }
  function animate(path, done) {
    if (reducedMotion) { robot = path.at(-1) ?? START; draw(); done(); return; }
    let i = 0;
    const t = setInterval(() => { robot = path[i++] ?? robot; draw(); if (i >= path.length) { clearInterval(t); done(); } }, 90);
  }
  const lock = (on) => { busy = on; ui.querySelectorAll('button').forEach((b) => (b.disabled = on)); };
  ui.querySelector('[data-one]').onclick = () => {
    const path = [];
    history.push(agent.episode(eps(), (s) => path.push(s)));
    lock(true);
    animate([START, ...path], () => { lock(false); out.value = `Episode ${history.length}: reward ${history.at(-1).toFixed(1)}`; });
  };
  ui.querySelector('[data-many]').onclick = () => {
    for (let i = 0; i < 100; i++) history.push(agent.episode(eps()));
    robot = START; draw();
    out.value = `Episode ${history.length}: reward ${history.at(-1).toFixed(1)}`;
  };
  ui.querySelector('[data-run]').onclick = () => {
    let s = START; const path = [s];
    for (let t = 0; t < 30; t++) { const r = agent.step(s, agent.best(s)); s = r.s2; path.push(s); if (r.end) break; }
    lock(true);
    const ok = `${s}` === `${GOAL}`;
    animate(path, () => { lock(false); out.value = ok ? `✓ Reached the battery in ${path.length - 1} steps` : '✗ Not trained enough yet — train more!'; });
  };
  const reset = () => { agent = makeAgent(); history = []; robot = START; out.value = 'Untrained: it knows nothing yet.'; draw(); };
  ui.querySelector('[data-reset]').onclick = reset;
  reset();
}
