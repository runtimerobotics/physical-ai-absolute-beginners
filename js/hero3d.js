// Cover-page 3D scene: a stylised 6+1-DoF desktop arm (reBot-style) doing pick and place on a loop.
// Joint angles come from inverse kinematics (arm-ik.js); drag to orbit. Renders only while the cover is visible.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ARM, CUBE, PICK, PLACE, CYCLE_TIME, solveArm, stateAt } from './arm-ik.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function initHero(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  camera.position.set(1.28, 0.98, 1.12); // far enough that the whole round platform stays in frame
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.12, 0.12, -0.06);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 0.55;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.35;

  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x0b1020, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(0.9, 1.8, 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -0.8, right: 0.8, top: 0.8, bottom: -0.8, near: 0.5, far: 4 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x58e0d2, 0.9);
  rim.position.set(-1, 0.6, -0.8);
  scene.add(rim);

  // materials
  const body = new THREE.MeshStandardMaterial({ color: 0xe6eaf2, roughness: 0.45, metalness: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b2336, roughness: 0.55, metalness: 0.35 });
  const motor = new THREE.MeshStandardMaterial({ color: 0x3a4459, roughness: 0.4, metalness: 0.6 });
  const accent = new THREE.MeshStandardMaterial({ color: 0x58e0d2, emissive: 0x1a6b63, roughness: 0.3 });
  const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const mesh = (geo, mat) => shadowed(new THREE.Mesh(geo, mat));

  // table, pick marker and tray
  const table = new THREE.Mesh(new THREE.CircleGeometry(0.46, 72), new THREE.MeshStandardMaterial({ color: 0x16203a, roughness: 0.9 })); // round platform that stays fully in view
  table.rotation.x = -Math.PI / 2;
  table.position.set(0.12, 0, -0.06); // centred under the work area (= orbit target), so it stays in frame while rotating
  table.receiveShadow = true;
  scene.add(table);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.458, 0.466, 96), new THREE.MeshBasicMaterial({ color: 0x58e0d2, transparent: true, opacity: 0.5 }));
  edge.rotation.x = -Math.PI / 2; edge.position.set(0.12, 0.002, -0.06); scene.add(edge);
  const grid = new THREE.PolarGridHelper(0.46, 8, 4, 72, 0x2a3550, 0x223052);
  grid.position.set(0.12, 0.001, -0.06);
  scene.add(grid);
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.047, 48), new THREE.MeshBasicMaterial({ color: 0x58e0d2 }));
  marker.rotation.x = -Math.PI / 2;
  marker.position.set(PICK.x, 0.002, PICK.z);
  scene.add(marker);
  const tray = new THREE.Group();
  tray.position.set(PLACE.x, 0, PLACE.z);
  tray.add(mesh(new THREE.BoxGeometry(0.17, 0.008, 0.17), dark).translateY(0.004));
  const trayRim = new THREE.MeshStandardMaterial({ color: 0x6aa8ff, roughness: 0.5 });
  for (const [x, z, w, d] of [[0.085, 0, 0.01, 0.17], [-0.085, 0, 0.01, 0.17], [0, 0.085, 0.17, 0.01], [0, -0.085, 0.17, 0.01]]) tray.add(mesh(new THREE.BoxGeometry(w, 0.03, d), trayRim).translateX(x).translateY(0.015).translateZ(z));
  scene.add(tray);

  // the arm: base → yaw → shoulder → elbow → wrist → gripper (links point along local +x)
  const ring = (r) => mesh(new THREE.TorusGeometry(r, 0.006, 10, 40), accent);
  const jointMotor = (r, h) => { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(r, r, h, 32), motor); c.rotation.x = Math.PI / 2; g.add(c); const a = ring(r * 0.9); a.position.z = h / 2 + 0.001; g.add(a); const b = ring(r * 0.9); b.position.z = -h / 2 - 0.001; g.add(b); return g; };
  const base = new THREE.Group();
  scene.add(base);
  base.add(mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.04, 40), dark).translateY(0.02));
  const yawG = new THREE.Group();
  yawG.position.y = 0.04;
  base.add(yawG);
  yawG.add(mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.1, 40), body).translateY(0.05));
  const yawRing = ring(0.072); yawRing.rotation.x = Math.PI / 2; yawRing.position.y = 0.1; yawG.add(yawRing);
  const shoulderG = new THREE.Group();
  shoulderG.position.y = ARM.shoulderH - 0.04;
  yawG.add(shoulderG);
  shoulderG.add(jointMotor(0.05, 0.1));
  shoulderG.add(mesh(new THREE.BoxGeometry(ARM.upper, 0.052, 0.062), body).translateX(ARM.upper / 2));
  const elbowG = new THREE.Group();
  elbowG.position.x = ARM.upper;
  shoulderG.add(elbowG);
  elbowG.add(jointMotor(0.043, 0.085));
  elbowG.add(mesh(new THREE.BoxGeometry(ARM.fore, 0.045, 0.052), body).translateX(ARM.fore / 2));
  const wristG = new THREE.Group();
  wristG.position.x = ARM.fore;
  elbowG.add(wristG);
  wristG.add(jointMotor(0.034, 0.07));
  const roll = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 28), motor); roll.rotation.z = Math.PI / 2; roll.position.x = 0.035; wristG.add(roll);
  wristG.add(mesh(new THREE.BoxGeometry(0.02, 0.05, 0.11), dark).translateX(ARM.tool - 0.055));
  const fingers = [-1, 1].map((side) => { const f = mesh(new THREE.BoxGeometry(0.055, 0.03, 0.012), body); f.position.set(ARM.tool - 0.018, 0, side * 0.04); f.userData.side = side; wristG.add(f); return f; });

  // the cube
  const cube = mesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), new THREE.MeshStandardMaterial({ color: 0xff5a5a, roughness: 0.4 }));
  scene.add(cube);
  const atPick = () => cube.position.set(PICK.x, CUBE / 2, PICK.z);
  atPick();

  const tip = new THREE.Vector3();
  let t = reduced ? CYCLE_TIME * 0.42 : 0, lastT = 0, wasHeld = false, appear = 1, last = performance.now();
  function pose(time) {
    const s = stateAt(time);
    const q = solveArm(...s.p);
    yawG.rotation.y = q.yaw;
    shoulderG.rotation.z = q.shoulder;
    elbowG.rotation.z = q.elbow;
    wristG.rotation.z = q.wrist;
    const gap = 0.04 - (0.04 - (CUBE / 2 + 0.006)) * s.grip;
    fingers.forEach((f) => (f.position.z = f.userData.side * gap));
    const cycleT = time % CYCLE_TIME;
    if (cycleT < lastT) { atPick(); appear = 0; } // new cycle: a fresh cube appears on the marker
    lastT = cycleT;
    if (s.held) {
      scene.updateMatrixWorld();
      wristG.localToWorld(tip.set(ARM.tool, 0, 0)); // the tool tip is the cube centre at the grasp height
      cube.position.copy(tip);
      cube.rotation.y = q.yaw;
    } else if (wasHeld) {
      cube.position.y = 0.008 + CUBE / 2; // released into the tray
    }
    wasHeld = s.held;
    appear = Math.min(1, appear + 0.06);
    cube.scale.setScalar(0.2 + 0.8 * appear);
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
      if (!reduced) t += dt;
      pose(t);
      controls.update();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  pose(t);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
