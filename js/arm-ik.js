// Kinematics and task planning for the cover-page arm (a LeRobot SO-101-style desktop arm).
// Joints: base yaw (shoulder pan), shoulder pitch, elbow pitch, wrist pitch (tool kept pointing down), wrist roll.
// Units are metres; y is up. Kept free of three.js so it can be unit-tested in Node.
export const ARM = { shoulderH: 0.16, upper: 0.3, fore: 0.27, tool: 0.13 };
export const CUBE = 0.05;

// Joint angles that put the gripper tip at (x, y, z) with the tool pointing down. Elbow-up solution.
export function solveArm(x, y, z, arm = ARM) {
  const yaw = Math.atan2(-z, x); // three.js: positive rotation.y turns +x toward -z
  const r = Math.hypot(x, z);
  const dx = r, dy = y + arm.tool - arm.shoulderH; // wrist point, relative to the shoulder
  const d = Math.min(Math.hypot(dx, dy), arm.upper + arm.fore - 1e-6);
  const elbow = Math.acos(Math.max(-1, Math.min(1, (d * d - arm.upper ** 2 - arm.fore ** 2) / (2 * arm.upper * arm.fore))));
  const shoulder = Math.atan2(dy, dx) + Math.atan2(arm.fore * Math.sin(elbow), arm.upper + arm.fore * Math.cos(elbow));
  const wrist = -Math.PI / 2 - (shoulder - elbow); // keeps the tool vertical
  return { yaw, shoulder, elbow: -elbow, wrist };
}

// Forward kinematics (used by the test): where the gripper tip ends up for given joint angles.
export function tipOf({ yaw, shoulder, elbow, wrist }, arm = ARM) {
  const a1 = shoulder, a2 = shoulder + elbow, a3 = shoulder + elbow + wrist;
  const r = arm.upper * Math.cos(a1) + arm.fore * Math.cos(a2) + arm.tool * Math.cos(a3);
  const y = arm.shoulderH + arm.upper * Math.sin(a1) + arm.fore * Math.sin(a2) + arm.tool * Math.sin(a3);
  return { x: r * Math.cos(yaw), y, z: -r * Math.sin(yaw), toolAngle: a3 };
}

// Wrist roll that lines the gripper jaws up with a cube turned by `yaw` at (x, z).
// The jaws' closing direction ends up at (arm yaw − roll); a cube looks the same every 90°, so keep |roll| ≤ 45°.
export function rollFor(x, z, yaw) {
  let r = Math.atan2(-z, x) - yaw;
  r = ((r % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
  return r > Math.PI / 4 ? r - Math.PI / 2 : r;
}

// A random object pose on the table, inside the arm's comfortable reach (front and sides), away from `avoid`.
export function randomPose(rng, avoid) {
  for (let k = 0; k < 200; k++) {
    const r = 0.24 + rng() * 0.16, a = (rng() * 2 - 1) * 1.9;
    const p = { x: r * Math.cos(a), z: -r * Math.sin(a), yaw: rng() * Math.PI / 2 };
    if (!avoid || Math.hypot(p.x - avoid.x, p.z - avoid.z) > 0.17) return p;
  }
  return { x: 0.3, z: 0, yaw: 0 };
}

// One pick-and-place cycle as gripper-tip waypoints (time t to reach the NEXT waypoint).
export const HOME = [0.25, 0.32, 0.0];
export function makeCycle(pick, place) {
  const up = 0.2, grasp = CUBE / 2;
  const rp = rollFor(pick.x, pick.z, pick.yaw), rq = rollFor(place.x, place.z, place.yaw);
  return [
    { p: HOME, grip: 0, held: false, roll: 0, t: 0.9 },
    { p: [pick.x, up, pick.z], grip: 0, held: false, roll: rp, t: 1.0 },       // above the cube, jaws turned to match it
    { p: [pick.x, grasp, pick.z], grip: 0, held: false, roll: rp, t: 0.6 },    // down
    { p: [pick.x, grasp, pick.z], grip: 1, held: true, roll: rp, t: 0.45 },    // close
    { p: [pick.x, up, pick.z], grip: 1, held: true, roll: rp, t: 0.7 },        // lift
    { p: [place.x, up, place.z], grip: 1, held: true, roll: rq, t: 1.2 },      // carry, turning the cube to its new angle
    { p: [place.x, grasp + 0.004, place.z], grip: 1, held: true, roll: rq, t: 0.6 }, // lower onto the target
    { p: [place.x, grasp + 0.004, place.z], grip: 0, held: false, roll: rq, t: 0.45 }, // release
    { p: [place.x, up, place.z], grip: 0, held: false, roll: rq, t: 0.7 },     // back up, then home
  ];
}
export const cycleTime = (cyc) => cyc.reduce((a, w) => a + w.t, 0);

// State at time t (seconds) within a cycle: tip position (smoothstep between waypoints), roll, grip, held.
export function stateAt(cyc, t) {
  t = Math.max(0, Math.min(t, cycleTime(cyc) - 1e-9));
  for (let i = 0; i < cyc.length; i++) {
    const w = cyc[i], next = cyc[(i + 1) % cyc.length];
    if (t <= w.t) {
      const k = t / w.t, s = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * s;
      return { p: w.p.map((v, j) => mix(v, next.p[j])), roll: mix(w.roll, next.roll), grip: mix(w.grip, next.grip), held: w.held && next.held };
    }
    t -= w.t;
  }
  return { p: HOME, roll: 0, grip: 0, held: false };
}

// Seeded random numbers, so a test (or a still frame) is repeatable.
export const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
