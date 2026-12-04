// Node self-check of the demo logic (no DOM needed for these exports).
globalThis.matchMedia = () => ({ matches: false });
const root = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { simulate } = await import(root + '/js/demos/sim2real.js');
const { solveIK } = await import(root + '/js/demos/arm.js');
const { makeAgent } = await import(root + '/js/demos/rl.js');
const { policy } = await import(root + '/js/demos/imitation.js');
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
for (const mu of [0.12, 0.2, 0.3, 0.45, 0.6]) { const { a, bSteps } = simulate(mu); assert(Math.abs(bSteps.at(-1) - 600) <= 30, `sim2real B hits target at mu=${mu} (${bSteps.length - 1} pushes)`); if (mu !== 0.3) assert(Math.abs(a - 600) > 30, `sim2real A misses at mu=${mu}`); }
assert(Math.abs(simulate(0.3).a - 600) < 1, 'sim2real A hits when reality == sim');
const { shoulder, elbow } = solveIK(560, 220);
const ex = 400 + 170 * Math.cos(shoulder), ey = 420 - 170 * Math.sin(shoulder);
const hx = ex + 140 * Math.cos(shoulder + elbow), hy = ey - 140 * Math.sin(shoulder + elbow);
assert(Math.hypot(hx - 560, hy - 220) < 0.5, 'IK hand reaches target');
let seed = 1; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ag = makeAgent(rand); const hist = [];
for (let i = 0; i < 300; i++) hist.push(ag.episode(Math.max(0.05, 0.6 * 0.97 ** i)));
let s = [0, 4], reached = false; for (let t = 0; t < 30; t++) { const r = ag.step(s, ag.best(s)); s = r.s2; if (r.end) { reached = true; break; } }
assert(reached, 'RL greedy policy reaches battery after 300 episodes');
const demo = Array.from({ length: 50 }, (_, i) => ({ x: 100 + i * 10, y: 200 }));
let p = { x: 300, y: 50 }; let done = false;
for (let k = 0; k < 2000 && !done; k++) { const r = policy(demo, p); const d = Math.hypot(r.target.x - p.x, r.target.y - p.y); if (r.done && d < 4) done = true; else p = d < 4 ? r.target : { x: p.x + (r.target.x - p.x) / d * 4, y: p.y + (r.target.y - p.y) / d * 4 }; }
assert(done, 'imitation robot reaches end of demo from a new start');

// --- theory demos ---
const { simulate: pidSim, stats } = await import(root + '/js/demos/pid.js');
const pOnly = stats(pidSim(4, 0, 0)), pd = stats(pidSim(4, 0, 3)), pid = stats(pidSim(4, 2, 3));
assert(pOnly.finalErr > 0.1, `PID demo: P only leaves a steady error (${pOnly.finalErr.toFixed(2)})`);
assert(pd.overshoot < pOnly.overshoot, `PID demo: D reduces overshoot (${pOnly.overshoot.toFixed(0)}% → ${pd.overshoot.toFixed(0)}%)`);
assert(pid.finalErr < 0.02, `PID demo: full PID reaches the target (error ${pid.finalErr.toFixed(3)})`);
const { simulateFusion } = await import(root + '/js/demos/fusion.js');
for (const seed of [3, 42, 500]) { const e = simulateFusion(seed).err; assert(e.fused < e.meas && e.fused < e.odo, `fusion beats both sensors (seed ${seed}: ${e.meas.toFixed(2)} / ${e.odo.toFixed(2)} / ${e.fused.toFixed(2)})`); }
const { makeDots, learnStep, mistakes } = await import(root + '/js/demos/learn.js');
for (const seed of [7, 100, 333]) { const d = makeDots(seed), w = [0.2, -0.5, 0.6]; let n = 0; while (n < 5000 && learnStep(w, d)) n++; assert(mistakes(w, d) === 0, `perceptron learns separable dots (seed ${seed}, ${n} steps)`); }
const { traditionalTarget, aiTarget, grabbed } = await import(root + '/js/demos/traditional.js');
assert(grabbed(traditionalTarget(), { x: 250, y: 250 }) && !grabbed(traditionalTarget(), { x: 450, y: 250 }), 'traditional robot only grabs the cup at the programmed spot');
assert(grabbed(aiTarget({ x: 450, y: 220 }), { x: 450, y: 220 }), 'Physical AI robot grabs the cup where it is');

// --- technology demos ---
const { stopDistance } = await import(root + '/js/demos/latency.js');
assert(stopDistance(1.5, 0.1) < 4 && stopDistance(3, 1) > 4, 'latency: slow + quick brain stops in time; fast + slow brain crashes');
assert(Math.abs(stopDistance(2, 0.5) - (1 + 4 / 6)) < 1e-9, 'latency: blind distance + braking distance formula');
const { gearOut } = await import(root + '/js/demos/gears.js');
const g1 = gearOut(1), g100 = gearOut(100);
assert(g100.torque > 50 * g1.torque && g100.rpm === g1.rpm / 100, 'gears: 100:1 is much stronger and 100x slower');
const { makePlanner, segmentFree, pathLength } = await import(root + '/js/demos/rrt.js');
for (const seed of [1, 2, 99]) {
  const P = makePlanner(seed); let k = 0; while (!P.grow() && k++ < 20000);
  const ok = P.path && P.path.slice(1).every((q, i) => segmentFree(P.path[i], q));
  const sm = P.smooth();
  assert(ok && sm.slice(1).every((q, i) => segmentFree(sm[i], q)) && pathLength(sm) <= pathLength(P.path) + 1e-9, `RRT finds a collision-free path and smoothing shortens it (seed ${seed})`);
}
const { denoise, modes } = await import(root + '/js/demos/diffusion.js');
const sides = new Set();
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const { frames, target } = denoise(seed);
  const err = Math.max(...frames.at(-1).map((p, i) => Math.abs(p.y - target[i].y)));
  sides.add(target === modes[0] ? 'over' : 'under');
  if (seed === 1) assert(err < 6, `diffusion: final path settles on a demonstrated path (max error ${err.toFixed(1)} px)`);
}
assert(sides.size === 2, 'diffusion: different noise gives both valid paths (over and under)');
const { minSqueeze } = await import(root + '/js/demos/grip.js');
assert(minSqueeze(0.3, 0.9) < minSqueeze(0.3, 0.15) && Math.abs(minSqueeze(1, 0.5) - 9.81) < 1e-9, 'grip: grippy pads need less squeeze; m·g/(2μ)');
