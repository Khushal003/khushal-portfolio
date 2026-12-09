import * as THREE from "three";

/* ───────────────────────── procedural textures ───────────────────────── */
const lcg = (seed) => { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

/** Worn yellow paint: base colour + dark chipped patches + fine scratches. Returns colour + roughness maps. */
function rustMaps() {
  const S = 512;
  const col = canvas(S, S), rgh = canvas(S, S);
  const c = col.getContext("2d"), r = rgh.getContext("2d");
  c.fillStyle = "#eab823"; c.fillRect(0, 0, S, S);
  r.fillStyle = "#6e6e6e"; r.fillRect(0, 0, S, S);

  // soft tonal variation
  const rnd0 = lcg(7);
  for (let i = 0; i < 260; i++) {
    const x = rnd0() * S, y = rnd0() * S, rad = 6 + rnd0() * 40;
    c.fillStyle = `rgba(${200 + rnd0() * 40},${150 + rnd0() * 40},20,${0.05 + rnd0() * 0.07})`;
    c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
  }

  // chipped patches (same geometry painted on both canvases)
  const patches = (ctx, fill, alpha) => {
    const rnd = lcg(31);
    for (let i = 0; i < 70; i++) {
      const cx = rnd() * S, cy = rnd() * S, n = 5 + Math.floor(rnd() * 10), spread = 10 + rnd() * 34;
      ctx.fillStyle = fill; ctx.globalAlpha = alpha * (0.65 + rnd() * 0.35);
      for (let k = 0; k < n; k++) {
        const x = cx + (rnd() - 0.5) * spread * 2, y = cy + (rnd() - 0.5) * spread * 2, rad = 2 + rnd() * 9;
        ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.5 + rnd() * 0.7), rnd() * 3, 0, 7); ctx.fill();
      }
    }
    // wear along the texture edges, where paint rubs off first
    for (let i = 0; i < 90; i++) {
      const edge = Math.floor(rnd() * 4), t = rnd() * S, d = rnd() * 14;
      const x = edge === 0 ? t : edge === 1 ? S - d : edge === 2 ? t : d;
      const y = edge === 0 ? d : edge === 1 ? t : edge === 2 ? S - d : t;
      ctx.beginPath(); ctx.arc(x, y, 2 + rnd() * 8, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  patches(c, "#2b2e32", 0.92);
  patches(r, "#e4e4e4", 1);

  // scratches
  const rnd = lcg(99);
  for (let i = 0; i < 120; i++) {
    const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI, len = 14 + rnd() * 70;
    c.strokeStyle = rnd() > 0.5 ? "rgba(70,55,20,.35)" : "rgba(255,226,120,.35)";
    c.lineWidth = 0.6 + rnd() * 0.8;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const rough = new THREE.CanvasTexture(rgh);
  [map, rough].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; });
  return { map, rough };
}

/** Brushed / pitted metal. Only used as a roughness variation. */
function patinaMap() {
  const S = 256, cv = canvas(S, S), c = cv.getContext("2d"), rnd = lcg(5);
  c.fillStyle = "#808080"; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const g = 90 + rnd() * 140;
    c.fillStyle = `rgba(${g},${g},${g},${0.15 + rnd() * 0.3})`;
    c.beginPath(); c.arc(rnd() * S, rnd() * S, 0.6 + rnd() * 5, 0, 7); c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Diagonal tread, used as a bump map on the tyre. */
function treadMap() {
  const cv = canvas(128, 64), c = cv.getContext("2d");
  c.fillStyle = "#777"; c.fillRect(0, 0, 128, 64);
  c.strokeStyle = "#111"; c.lineWidth = 9;
  for (let i = -1; i < 3; i++) {
    c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 32, 32); c.lineTo(i * 64, 64); c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 1);
  return t;
}

function makeMaterials() {
  const { map, rough } = rustMaps();
  const patina = patinaMap();
  const m = {
    yellow: new THREE.MeshStandardMaterial({ map, roughnessMap: rough, roughness: 1, metalness: 0.25, bumpMap: rough, bumpScale: 0.5 }),
    steel: new THREE.MeshStandardMaterial({ color: "#a2a9b0", metalness: 1, roughness: 0.45, roughnessMap: patina }),
    dark: new THREE.MeshStandardMaterial({ color: "#2d3035", metalness: 1, roughness: 0.4, roughnessMap: patina }),
    copper: new THREE.MeshStandardMaterial({ color: "#e0883a", metalness: 1, roughness: 0.3 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#17181b", roughness: 0.92, metalness: 0, bumpMap: treadMap(), bumpScale: 1.2 }),
    black: new THREE.MeshStandardMaterial({ color: "#0b0c0e", roughness: 0.22, metalness: 0.45 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#69b4e6", roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }),
    iris: new THREE.MeshStandardMaterial({ color: "#2f78ad", roughness: 0.3, metalness: 0.1 }),
    pupil: new THREE.MeshBasicMaterial({ color: "#05070a" }),
    shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
  };
  m.yellowDS = m.yellow.clone();
  m.yellowDS.side = THREE.DoubleSide;
  m.steelDS = m.steel.clone();
  m.steelDS.side = THREE.DoubleSide;
  return m;
}

/* ───────────────────────── model ───────────────────────── */
export const ROBOT_HEIGHT = 4.75; // world units, wheel bottom → eyebrow tips
export const ROBOT_WIDTH = 3.9;   // with both arms out

/**
 * Builds the robot. Origin = point where the wheel touches the floor.
 * Faces +Z. Returns the root group and handles to every part that gets animated.
 */
export function buildRobot() {
  const M = makeMaterials();
  const root = new THREE.Group();
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const cylX = (rt, rb, h, seg = 32) => new THREE.CylinderGeometry(rt, rb, h, seg).rotateZ(-Math.PI / 2); // axis along +X

  /* ── wheel + fender + mounts ── */
  const wheel = new THREE.Group();
  wheel.position.set(0, 0.55, 0);
  root.add(wheel);
  add(wheel, new THREE.CylinderGeometry(0.55, 0.55, 0.36, 56).rotateZ(Math.PI / 2), M.rubber);
  add(wheel, cylX(0.4, 0.4, 0.385, 40), M.steel);
  add(wheel, cylX(0.2, 0.2, 0.43, 24), M.dark);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    [-1, 1].forEach((s) => add(wheel, cylX(0.032, 0.032, 0.05, 10), M.dark, s * 0.205, Math.cos(a) * 0.3, Math.sin(a) * 0.3));
  }

  const fs = new THREE.Shape();
  fs.absarc(0, 0, 0.7, -0.4, Math.PI + 0.4, false);
  fs.absarc(0, 0, 0.64, Math.PI + 0.4, -0.4, true);
  const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.52, bevelEnabled: false, curveSegments: 40 });
  fg.translate(0, 0, -0.26);
  fg.rotateY(Math.PI / 2);
  add(root, fg, M.yellowDS, 0, 0.55, 0);

  add(root, new THREE.BoxGeometry(0.46, 0.3, 0.42), M.dark, 0, 1.2, 0);
  [-1, 1].forEach((s) => {
    add(root, cylX(0.17, 0.17, 0.16, 28), M.dark, s * 0.3, 1.18, 0);
    add(root, cylX(0.1, 0.1, 0.2, 20), M.steel, s * 0.3, 1.18, 0);
  });

  /* ── upper body (lean pivot) ── */
  const upper = new THREE.Group();
  upper.position.set(0, 1.2, 0);
  root.add(upper);

  // cube body: steel frame + yellow panels
  const BW = 1.5, BH = 1.25, BD = 1.25, by = 0.7;
  add(upper, new THREE.BoxGeometry(BW, BH, BD), M.steel, 0, by, 0);
  const panel = (w, h, d, x, y, z) => add(upper, new THREE.BoxGeometry(w, h, d), M.yellow, x, y, z);
  panel(1.32, 1.07, 0.06, 0, by, BD / 2 + 0.015);
  panel(1.32, 1.07, 0.06, 0, by, -BD / 2 - 0.015);
  panel(0.06, 1.07, 1.07, BW / 2 + 0.015, by, 0);
  panel(0.06, 1.07, 1.07, -BW / 2 - 0.015, by, 0);
  panel(1.32, 0.06, 1.07, 0, by + BH / 2 + 0.015, 0);
  add(upper, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12).rotateX(Math.PI / 2), M.dark, 0.5, by - 0.43, BD / 2 + 0.05); // rivet

  // shoulder ports
  [-1, 1].forEach((s) => {
    const x = s * (BW / 2 + 0.06);
    add(upper, new THREE.TorusGeometry(0.2, 0.05, 16, 36).rotateY(Math.PI / 2), M.steel, x, by + 0.02, 0);
    add(upper, cylX(0.17, 0.17, 0.08, 32), M.dark, x + s * 0.01, by + 0.02, 0);
  });

  // neck, floating collar, head base
  add(upper, new THREE.CylinderGeometry(0.06, 0.08, 0.34, 14), M.dark, 0, 1.48, 0);
  const collar = add(upper, new THREE.CylinderGeometry(0.74, 0.74, 0.16, 56, 1, true), M.steelDS, 0, 1.66, 0);
  collar.rotation.set(0.06, 0, 0.12);

  /* ── head ── */
  const head = new THREE.Group();
  head.position.set(0, 1.86, 0);
  upper.add(head);
  add(head, new THREE.CylinderGeometry(0.62, 0.7, 0.1, 44), M.steel, 0, 0.05, 0);
  add(head, new THREE.ConeGeometry(0.12, 0.2, 16).rotateX(Math.PI), M.steel, 0, -0.08, 0.05);
  add(head, new THREE.CylinderGeometry(0.78, 0.78, 1.0, 64), M.yellow, 0, 0.62, 0);
  add(head, new THREE.BoxGeometry(0.46, 0.3, 0.5), M.dark, -0.14, 1.1, 0.36);   // top notch
  add(head, new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16), M.steel, -0.14, 1.26, 0.38);
  add(head, cylX(0.13, 0.13, 0.08, 24), M.dark, 0.79, 0.34, 0.12);               // side bolt
  add(head, cylX(0.07, 0.07, 0.1, 18), M.steel, 0.8, 0.34, 0.12);

  // eyebrows on little rods
  const brows = new THREE.Group();
  brows.position.set(0, 1.28, 0.3);
  head.add(brows);
  const browL = add(brows, new THREE.BoxGeometry(0.98, 0.05, 0.2), M.black, -0.5, 0.2, 0);
  const browR = add(brows, new THREE.BoxGeometry(0.98, 0.05, 0.2), M.black, 0.42, 0.3, -0.06);
  browL.rotation.set(0.1, -0.3, 0.42);
  browR.rotation.set(0.05, 0.25, -0.12);
  add(brows, new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.dark, -0.2, 0.06, 0.08).rotation.z = 0.5;
  add(brows, new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.dark, 0.14, 0.12, 0.08).rotation.z = -0.4;

  // eyes
  const makeEye = (side) => {
    const g = new THREE.Group();
    const bezel = add(g, new THREE.TorusGeometry(0.27, 0.05, 18, 44), M.copper, 0, 0, 0.02);
    add(g, new THREE.RingGeometry(0.28, 0.36, 44), M.copper, 0, 0, 0.0);
    add(g, new THREE.BoxGeometry(0.12, 0.07, 0.035), M.copper, 0, 0.36, 0.0);
    add(g, new THREE.BoxGeometry(0.12, 0.07, 0.035), M.copper, 0, -0.36, 0.0);
    const ball = add(g, new THREE.SphereGeometry(0.27, 36, 24), M.glass, 0, 0, 0.0);
    ball.scale.set(1, 1, 0.5);
    const look = new THREE.Group();  // iris + pupil move together for gaze
    look.position.z = 0.14;
    g.add(look);
    add(look, new THREE.CircleGeometry(0.17, 36), M.iris, 0, 0, 0.0);
    add(look, new THREE.CircleGeometry(0.075, 28), M.pupil, 0, 0, 0.004);
    add(look, new THREE.CircleGeometry(0.03, 16), M.shine, 0.06, 0.06, 0.008);
    // sit on the curved front of the head, angled outward
    const ang = side * 0.46;
    g.position.set(Math.sin(ang) * 0.76, 0.72, Math.cos(ang) * 0.76);
    g.rotation.y = ang;
    head.add(g);
    return { group: g, look, bezel };
  };
  const eyeL = makeEye(-1), eyeR = makeEye(1);

  /* ── arms ── (built for +X, the left one is mirrored) */
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * (BW / 2 + 0.1), by + 0.02, 0);
    if (side < 0) arm.scale.x = -1;
    upper.add(arm);
    add(arm, cylX(0.055, 0.055, 0.62, 14), M.dark, 0.31, 0, 0);
    add(arm, new THREE.SphereGeometry(0.08, 18, 14), M.copper, 0.62, 0, 0);

    const fore = new THREE.Group();
    fore.position.set(0.62, 0, 0);
    arm.add(fore);
    add(fore, cylX(0.22, 0.27, 0.82, 36), M.yellow, 0.45, 0, 0);
    add(fore, cylX(0.29, 0.29, 0.14, 36), M.dark, 0.06, 0, 0);
    add(fore, cylX(0.245, 0.245, 0.12, 36), M.dark, 0.86, 0, 0);
    add(fore, new THREE.SphereGeometry(0.2, 24, 18), M.dark, 1.0, 0, 0);

    const hand = new THREE.Group();
    hand.position.set(1.06, 0, 0);
    fore.add(hand);
    add(hand, cylX(0.17, 0.2, 0.18, 24), M.steel, 0.12, 0, 0);
    add(hand, cylX(0.07, 0.07, 0.04, 16), M.black, 0.215, 0, 0);

    const fingers = [];
    for (let i = 0; i < 3; i++) {
      const base = new THREE.Group();
      base.position.set(0.2, 0, 0);
      base.rotation.x = (i / 3) * Math.PI * 2 + 0.5;
      hand.add(base);
      const f1 = new THREE.Group();
      base.add(f1);
      add(f1, new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12).translate(0, 0.11, 0), M.dark);
      add(f1, new THREE.SphereGeometry(0.055, 12, 10), M.steel, 0, 0.22, 0);
      const f2 = new THREE.Group();
      f2.position.y = 0.22;
      f1.add(f2);
      add(f2, new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12).translate(0, 0.1, 0), M.dark);
      add(f2, new THREE.SphereGeometry(0.045, 12, 10), M.steel, 0, 0.2, 0);
      fingers.push({ f1, f2, base });
    }
    return { arm, fore, hand, fingers };
  };
  const armR = makeArm(1), armL = makeArm(-1);

  return {
    root,
    parts: { wheel, upper, head, brows, browL, browR, eyeL, eyeR, armR, armL, collar },
    materials: M,
  };
}
