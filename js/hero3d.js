// Cover-page 3D scene: a LeRobot SO-101-style arm doing pick and place with a new object pose and a new
// place pose every cycle. Joint angles come from inverse kinematics (arm-ik.js); drag to orbit.
// Renders only while the cover is visible. (Illustrative model, not the official CAD.)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ARM, CUBE, makeCycle, cycleTime, randomPose, seeded, solveArm, stateAt } from './arm-ik.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CENTER = new THREE.Vector3(0.08, 0, 0); // platform centre = orbit target

export default function initHero(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  camera.position.set(1.22, 1.0, 1.18); // far enough that the whole round platform stays in frame
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(CENTER.x, 0.12, CENTER.z);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: !reduced, autoRotateSpeed: 0.5, minPolarAngle: 0.35, maxPolarAngle: 1.35 });

  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x0b1020, 1.3));
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(0.9, 1.8, 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -0.8, right: 0.8, top: 0.8, bottom: -0.8, near: 0.5, far: 4 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x58e0d2, 0.8);
  rim.position.set(-1, 0.6, -0.8);
  scene.add(rim);

  // materials: off-white 3D-printed parts, black servos (as on the SO-101)
  const printed = new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.7, metalness: 0.0 });
  const servo = new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.5, metalness: 0.25 });
  const horn = new THREE.MeshStandardMaterial({ color: 0x58e0d2, emissive: 0x174f49, roughness: 0.35 });
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const box = (w, h, d, mat) => mesh(new THREE.BoxGeometry(w, h, d), mat);

  // platform
  const table = new THREE.Mesh(new THREE.CircleGeometry(0.46, 72), new THREE.MeshStandardMaterial({ color: 0x16203a, roughness: 0.9 }));
  table.rotation.x = -Math.PI / 2; table.position.copy(CENTER); table.receiveShadow = true; scene.add(table);
  const grid = new THREE.PolarGridHelper(0.46, 8, 4, 72, 0x2a3550, 0x223052);
  grid.position.set(CENTER.x, 0.001, CENTER.z); scene.add(grid);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.458, 0.466, 96), new THREE.MeshBasicMaterial({ color: 0x58e0d2, transparent: true, opacity: 0.5 }));
  edge.rotation.x = -Math.PI / 2; edge.position.set(CENTER.x, 0.002, CENTER.z); scene.add(edge);

  // place target: a cyan outline square that jumps to a new pose every cycle
  const s = CUBE / 2 + 0.012;
  const target = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => new THREE.Vector3(a, 0, b))), new THREE.LineBasicMaterial({ color: 0x58e0d2 }));
  target.position.y = 0.003; scene.add(target);

  // a servo with its cyan horn on the rotating side; axis along local z
  const servoJoint = (w = 0.05, h = 0.04, d = 0.06) => { const g = new THREE.Group(); g.add(box(w, h, d, servo)); const hornM = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 20), horn); hornM.rotation.x = Math.PI / 2; hornM.position.z = d / 2 + 0.003; g.add(hornM); return g; };

  // base → pan (yaw) → shoulder lift → elbow flex → wrist flex → wrist roll → gripper; links point along local +x
  const base = new THREE.Group(); scene.add(base);
  base.add(box(0.15, 0.02, 0.13, printed).translateY(0.01));                    // clamp plate
  base.add(box(0.07, 0.05, 0.05, servo).translateY(0.045));                     // pan servo
  const yawG = new THREE.Group(); yawG.position.y = 0.07; base.add(yawG);
  yawG.add(mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.02, 32), printed).translateY(0.01));
  yawG.add(box(0.035, 0.08, 0.075, printed).translateX(-0.005).translateY(0.05)); // shoulder bracket
  const shoulderG = new THREE.Group(); shoulderG.position.y = ARM.shoulderH - 0.07; yawG.add(shoulderG);
  shoulderG.add(servoJoint());
  const upper = box(ARM.upper - 0.04, 0.03, 0.05, printed); upper.position.x = ARM.upper / 2; shoulderG.add(upper);
  for (const z of [-0.031, 0.031]) shoulderG.add(box(0.06, 0.045, 0.004, printed).translateZ(z).translateX(0.02)); // side cheeks
  const elbowG = new THREE.Group(); elbowG.position.x = ARM.upper; shoulderG.add(elbowG);
  elbowG.add(servoJoint(0.045, 0.036, 0.055));
  const fore = box(ARM.fore - 0.035, 0.026, 0.044, printed); fore.position.x = ARM.fore / 2; elbowG.add(fore);
  const wristG = new THREE.Group(); wristG.position.x = ARM.fore; elbowG.add(wristG);
  wristG.add(servoJoint(0.04, 0.032, 0.05));
  const rollG = new THREE.Group(); wristG.add(rollG);                           // wrist roll about the tool axis
  rollG.add(box(0.045, 0.034, 0.04, servo).translateX(0.04));                  // roll servo
  rollG.add(box(0.03, 0.05, 0.075, printed).translateX(ARM.tool - 0.06));      // gripper body
  const fixedJaw = box(0.06, 0.028, 0.01, printed); fixedJaw.position.set(ARM.tool - 0.02, 0, -(CUBE / 2 + 0.009)); rollG.add(fixedJaw);
  const movingJaw = box(0.06, 0.028, 0.01, printed); movingJaw.position.set(ARM.tool - 0.02, 0, 0); rollG.add(movingJaw);
  rollG.add(box(0.03, 0.02, 0.03, servo).translateX(ARM.tool - 0.065).translateZ(0.04)); // jaw servo

  // the cube
  const cube = mesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), new THREE.MeshStandardMaterial({ color: 0xff5a5a, roughness: 0.4 }));
  scene.add(cube);

  // task state: each cycle picks the cube where it is and places it at a fresh random pose
  const rng = reduced ? seeded(3) : Math.random;
  let pick = randomPose(rng), place = randomPose(rng, pick), cyc = makeCycle(pick, place), T = cycleTime(cyc);
  cube.position.set(pick.x, CUBE / 2, pick.z); cube.rotation.set(0, pick.yaw, 0);
  target.position.set(place.x, 0.003, place.z); target.rotation.y = place.yaw;

  const tip = new THREE.Vector3(), q = new THREE.Quaternion();
  let t = reduced ? T * 0.55 : 0, wasHeld = false, last = performance.now();
  function pose() {
    const st = stateAt(cyc, t);
    const j = solveArm(...st.p);
    yawG.rotation.y = j.yaw; shoulderG.rotation.z = j.shoulder; elbowG.rotation.z = j.elbow; wristG.rotation.z = j.wrist;
    rollG.rotation.x = st.roll;
    movingJaw.position.z = 0.058 - (0.058 - (CUBE / 2 + 0.009)) * st.grip; // one jaw moves, one is fixed (SO-101 style)
    if (st.held) {
      scene.updateMatrixWorld();
      rollG.localToWorld(tip.set(ARM.tool, 0, 0)); // the tool tip is the cube centre at the grasp height
      cube.position.copy(tip);
      cube.quaternion.copy(rollG.getWorldQuaternion(q));
    } else if (wasHeld) {
      cube.position.y = CUBE / 2; // set down on the table at the place pose
    }
    wasHeld = st.held;
  }
  function nextCycle() {
    pick = place; place = randomPose(rng, pick);
    cyc = makeCycle(pick, place); T = cycleTime(cyc);
    target.position.set(place.x, 0.003, place.z); target.rotation.y = place.yaw;
  }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el);
  resize();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (el.offsetParent && el.closest('.slide')?.classList.contains('active')) {
      if (!reduced) { t += dt; if (t >= T) { t -= T; nextCycle(); } }
      pose();
      controls.update();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  pose();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
