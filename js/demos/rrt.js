import { canvas, css, html, reducedMotion } from './util.js';

// Motion planning with RRT (Rapidly-exploring Random Tree): throw random points, grow the tree toward them
// in small collision-free steps, stop when a branch reaches the goal, then shortcut the path.
const W = 800, H = 400, STEP = 28;
const OBST = [[230, 0, 50, 260], [420, 140, 50, 260], [600, 0, 50, 220], [300, 300, 80, 40]];
const START = { x: 60, y: 340 }, GOAL = { x: 740, y: 60 };

const inObstacle = (p) => OBST.some(([x, y, w, h]) => p.x > x - 6 && p.x < x + w + 6 && p.y > y - 6 && p.y < y + h + 6);
export function segmentFree(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
  for (let i = 0; i <= n; i++) if (inObstacle({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n })) return false;
  return true;
}
export function makePlanner(seed = 1) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const nodes = [{ ...START, parent: -1 }];
  let path = null;
  function grow() {
    if (path) return true;
    const target = rnd() < 0.1 ? GOAL : { x: rnd() * W, y: rnd() * H };
    let best = 0, bd = Infinity;
    nodes.forEach((n, i) => { const d = Math.hypot(n.x - target.x, n.y - target.y); if (d < bd) { bd = d; best = i; } });
    const n = nodes[best], k = Math.min(1, STEP / (bd || 1));
    const p = { x: n.x + (target.x - n.x) * k, y: n.y + (target.y - n.y) * k, parent: best };
    if (!segmentFree(n, p)) return false;
    nodes.push(p);
    if (Math.hypot(p.x - GOAL.x, p.y - GOAL.y) < STEP && segmentFree(p, GOAL)) {
      nodes.push({ ...GOAL, parent: nodes.length - 1 });
      path = []; for (let i = nodes.length - 1; i >= 0; i = nodes[i].parent) path.unshift(nodes[i]);
      return true;
    }
    return false;
  }
  // Shortcut: skip any waypoints you can fly straight past.
  function smooth() {
    if (!path) return null;
    const out = [path[0]]; let i = 0;
    while (i < path.length - 1) { let j = path.length - 1; while (j > i + 1 && !segmentFree(path[i], path[j])) j--; out.push(path[j]); i = j; }
    return out;
  }
  return { nodes, grow, smooth, get path() { return path; } };
}
export const pathLength = (p) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);

export default function (el) {
  const { ctx } = canvas(el, W, H, 'A map with walls; a tree of paths grows from the robot to the goal');
  const ui = html(el, `<div class="controls"><button class="primary" data-g>▶ Plan a path</button><button data-s disabled>✂️ Smooth it</button><button data-r>New try</button><output aria-live="polite"></output></div>`);
  html(el, '<p class="what">What\'s happening? The planner throws random points on the map and grows a tree toward them in short steps that don\'t hit walls. When a branch reaches the goal, we have a path; smoothing cuts out the zig-zags. Arm planners (MoveIt 2 with OMPL) do the same thing in the space of joint angles.</p>');
  const out = ui.querySelector('output');
  let seed = 1, P, smooth = null, timer;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; OBST.forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    ctx.strokeStyle = 'rgba(106,168,255,.5)'; ctx.lineWidth = 1.2;
    P.nodes.forEach((n) => { if (n.parent >= 0) { const q = P.nodes[n.parent]; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(n.x, n.y); ctx.stroke(); } });
    const line = (p, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); };
    if (P.path) line(P.path, css('--orange'), 3);
    if (smooth) line(smooth, css('--cyan'), 5);
    ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🤖', START.x, START.y); ctx.fillText('🏁', GOAL.x, GOAL.y);
  }
  function reset() { clearInterval(timer); P = makePlanner(seed); smooth = null; ui.querySelector('[data-s]').disabled = true; out.value = ''; draw(); }
  ui.querySelector('[data-g]').onclick = () => {
    reset();
    const done = () => { ui.querySelector('[data-s]').disabled = false; out.value = `Found a path after ${P.nodes.length} tree points · length ${Math.round(pathLength(P.path))} px`; };
    if (reducedMotion) { let k = 0; while (!P.grow() && k++ < 5000); draw(); done(); return; }
    timer = setInterval(() => {
      for (let k = 0; k < 6; k++) if (P.grow()) { clearInterval(timer); draw(); done(); return; }
      draw(); out.value = `Growing… ${P.nodes.length} points`;
    }, 30);
  };
  ui.querySelector('[data-s]').onclick = () => { smooth = P.smooth(); draw(); out.value = `Smoothed: ${Math.round(pathLength(P.path))} → ${Math.round(pathLength(smooth))} px`; };
  ui.querySelector('[data-r]').onclick = () => { seed = (seed * 31 + 7) % 997 + 1; reset(); };
  reset();
}
