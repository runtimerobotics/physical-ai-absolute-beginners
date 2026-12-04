// Inverse kinematics for the cover-page arm (a stylised 6+1-DoF desktop arm).
// Joints used for motion: base yaw, shoulder pitch, elbow pitch, wrist pitch (tool always points straight down).
// Units are metres; y is up. Kept free of three.js so it can be unit-tested in Node.
export const ARM = { shoulderH: 0.16, upper: 0.3, fore: 0.27, tool: 0.13 };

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

// The pick-and-place cycle: gripper-tip waypoints, gripper state and whether the cube is held.
export const CUBE = 0.05;
export const PICK = { x: 0.36, z: 0.16 }, PLACE = { x: 0.22, z: -0.32 };
const up = 0.2, grasp = CUBE / 2;
export const CYCLE = [
  { p: [0.25, 0.32, 0.0], grip: 0, held: false, t: 0.9 },              // home
  { p: [PICK.x, up, PICK.z], grip: 0, held: false, t: 1.0 },         // above the cube
  { p: [PICK.x, grasp, PICK.z], grip: 0, held: false, t: 0.7 },      // down
  { p: [PICK.x, grasp, PICK.z], grip: 1, held: true, t: 0.45 },      // close
  { p: [PICK.x, up, PICK.z], grip: 1, held: true, t: 0.7 },          // lift
  { p: [PLACE.x, up, PLACE.z], grip: 1, held: true, t: 1.2 },        // carry
  { p: [PLACE.x, grasp + 0.012, PLACE.z], grip: 1, held: true, t: 0.7 }, // lower into the tray
  { p: [PLACE.x, grasp + 0.012, PLACE.z], grip: 0, held: false, t: 0.45 }, // release
  { p: [PLACE.x, up, PLACE.z], grip: 0, held: false, t: 0.7 },       // back up
];
export const CYCLE_TIME = CYCLE.reduce((a, w) => a + w.t, 0);

// State at time t (seconds): interpolated tip position (smoothstep between waypoints), grip and held flag.
export function stateAt(t) {
  t %= CYCLE_TIME;
  for (let i = 0; i < CYCLE.length; i++) {
    const w = CYCLE[i], next = CYCLE[(i + 1) % CYCLE.length];
    if (t <= w.t) {
      const k = t / w.t, s = k * k * (3 - 2 * k);
      return { p: w.p.map((v, j) => v + (next.p[j] - v) * s), grip: w.grip + (next.grip - w.grip) * s, held: w.held && next.held };
    }
    t -= w.t;
  }
  return { p: CYCLE[0].p, grip: 0, held: false };
}
