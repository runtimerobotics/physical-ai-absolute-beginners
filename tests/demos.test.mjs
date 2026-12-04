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
