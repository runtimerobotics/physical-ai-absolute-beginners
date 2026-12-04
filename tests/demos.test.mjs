// Node self-check of the demo logic (no DOM needed for these exports). Run: node tests/demos.test.mjs
globalThis.matchMedia = () => ({ matches: false });
const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

const { simulate } = await import(root + '/js/demos/sim2real.js');
for (const mu of [0.12, 0.2, 0.3, 0.45, 0.6]) {
  const { a, bSteps } = simulate(mu);
  assert(Math.abs(bSteps.at(-1) - 600) <= 30, `sim2real B hits target at mu=${mu} (${bSteps.length - 1} pushes)`);
  if (mu !== 0.3) assert(Math.abs(a - 600) > 30, `sim2real A misses at mu=${mu}`);
}
assert(Math.abs(simulate(0.3).a - 600) < 1, 'sim2real A hits when reality == sim');

const { makeAgent } = await import(root + '/js/demos/rl.js');
let seed = 1; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ag = makeAgent(rand);
for (let i = 0; i < 300; i++) ag.episode(Math.max(0.05, 0.6 * 0.97 ** i));
let s = [0, 4], reached = false;
for (let t = 0; t < 30; t++) { const r = ag.step(s, ag.best(s)); s = r.s2; if (r.end) { reached = true; break; } }
assert(reached, 'RL greedy policy reaches battery after 300 episodes');

const { policy } = await import(root + '/js/demos/imitation.js');
const demo = Array.from({ length: 50 }, (_, i) => ({ x: 100 + i * 10, y: 200 }));
let p = { x: 300, y: 50 }, done = false;
for (let k = 0; k < 2000 && !done; k++) {
  const r = policy(demo, p); const d = Math.hypot(r.target.x - p.x, r.target.y - p.y);
  if (r.done && d < 4) done = true; else p = d < 4 ? r.target : { x: p.x + ((r.target.x - p.x) / d) * 4, y: p.y + ((r.target.y - p.y) / d) * 4 };
}
assert(done, 'imitation robot reaches end of demo from a new start');

const { makeDots, learnStep, mistakes } = await import(root + '/js/demos/learn.js');
for (const sd of [7, 100, 333]) { const d = makeDots(sd), w = [0.2, -0.5, 0.6]; let n = 0; while (n < 5000 && learnStep(w, d)) n++; assert(mistakes(w, d) === 0, `perceptron learns separable dots (seed ${sd}, ${n} steps)`); }

const { traditionalTarget, aiTarget, grabbed } = await import(root + '/js/demos/traditional.js');
assert(grabbed(traditionalTarget(), { x: 250, y: 250 }) && !grabbed(traditionalTarget(), { x: 450, y: 250 }), 'traditional robot only grabs the cup at the programmed spot');
assert(grabbed(aiTarget({ x: 450, y: 220 }), { x: 450, y: 220 }), 'Physical AI robot grabs the cup where it is');

const { denoise, modes } = await import(root + '/js/demos/diffusion.js');
const sides = new Set();
for (const sd of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const { frames, target } = denoise(sd);
  sides.add(target === modes[0] ? 'over' : 'under');
  if (sd === 1) { const err = Math.max(...frames.at(-1).map((q, i) => Math.abs(q.y - target[i].y))); assert(err < 6, `diffusion: final path settles on a demonstrated path (max error ${err.toFixed(1)} px)`); }
}
assert(sides.size === 2, 'diffusion: different noise gives both valid paths (over and under)');

// --- cover-page 3D arm: inverse kinematics reaches every waypoint with the tool pointing down ---
const { solveArm, tipOf, CYCLE, ARM, stateAt, CYCLE_TIME } = await import(root + '/js/arm-ik.js');
let worst = 0, reach = true;
for (let t = 0; t < CYCLE_TIME; t += 0.05) {
  const { p } = stateAt(t);
  const q = solveArm(...p), tip = tipOf(q);
  worst = Math.max(worst, Math.hypot(tip.x - p[0], tip.y - p[1], tip.z - p[2]), Math.abs(tip.toolAngle + Math.PI / 2));
  const dx = Math.hypot(p[0], p[2]), dy = p[1] + ARM.tool - ARM.shoulderH;
  if (Math.hypot(dx, dy) > ARM.upper + ARM.fore) reach = false;
}
assert(reach && worst < 1e-6, `3D arm: every point of the pick-and-place cycle is reachable and solved exactly (max error ${worst.toExponential(1)})`);
assert(CYCLE.some((w) => w.held) && stateAt(CYCLE_TIME * 0.5).held, '3D arm: cube is carried mid-cycle');
