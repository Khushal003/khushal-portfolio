import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { buildRobot, ROBOT_HEIGHT, ROBOT_WIDTH } from "./robot";
import { createPlanes } from "./planes";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PALETTE = ["#ffc933", "#ff7a2f", "#ff4d8d", "#8b5cf6", "#19d3c5", "#3b82ff"];

/** Arm / hand poses. rs, rf = right shoulder / forearm; ls, lf = left. wave = how much the forearm waves. */
const POSES = {
  wave:    { rs: 0.55, rf: 1.0, ls: -0.3, lf: -0.1, splay: 0.8, wave: 1 },
  present: { rs: -0.2, rf: 0.1, ls: 0.45, lf: 0.55, splay: 0.6, wave: 0 },
  point:   { rs: 0.15, rf: 0.4, ls: -0.45, lf: -0.1, splay: 0.2, wave: 0 },
  think:   { rs: -0.35, rf: -0.1, ls: 0.5, lf: 1.4, splay: 0.4, wave: 0 },
  cheer:   { rs: 0.8, rf: 0.9, ls: 0.8, lf: 0.9, splay: 0.9, wave: 0.7 },
  rest:    { rs: -0.45, rf: -0.15, ls: -0.45, lf: -0.15, splay: 0.35, wave: 0 },
};

function blobTexture() {
  const cv = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
  const c = cv.getContext("2d");
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

export function createStage({ reduce = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    console.warn("WebGL unavailable, skipping the 3D stage.", e);
    return null;
  }
  const canvas = renderer.domElement;
  canvas.className = "stage-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const CAM_Z = 14;
  camera.position.z = CAM_Z;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  /* lights: warm key, accent-coloured rim (changes per section), pink fill */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445066, 0.55));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(-4, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7cc4ff, 2.6);
  rim.position.set(6, 3, -4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xff4d8d, 40, 0, 2);
  fill.position.set(-4, -1, 4);
  scene.add(fill);

  /* ── robot ── */
  const bot = buildRobot();
  const holder = new THREE.Group();
  const mover = new THREE.Group();
  holder.add(mover);
  mover.add(bot.root);
  bot.root.position.y = -ROBOT_HEIGHT / 2;
  scene.add(holder);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, opacity: 0.55 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(2.6, 2.6, 1);
  shadow.position.y = -ROBOT_HEIGHT / 2 + 0.02;
  holder.add(shadow);
  const P = bot.parts;

  /* ── dust (coloured specks that drift, repel from the cursor and parallax with scroll) ── */
  const DUST = matchMedia("(max-width: 900px)").matches ? 90 : 220;
  const dGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(DUST * 3), dCol = new Float32Array(DUST * 3);
  const dust = [];
  const tc = new THREE.Color();
  for (let i = 0; i < DUST; i++) {
    const z = -4 + Math.random() * 6;
    dust.push({ x: (Math.random() - 0.5) * 18, y: Math.random() * 14, z, sp: 0.1 + Math.random() * 0.25, par: 0.15 + (z + 4) / 10 * 0.7, ox: 0, oy: 0, ph: Math.random() * 6 });
    tc.set(PALETTE[i % PALETTE.length]);
    dCol.set([tc.r, tc.g, tc.b], i * 3);
  }
  dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute("color", new THREE.BufferAttribute(dCol, 3));
  const dustPts = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.075, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false }));
  dustPts.frustumCulled = false;
  scene.add(dustPts);

  /* ── hero floaters (scroll away with the hero) ── */
  const floaters = new THREE.Group();
  const fl = (geo, color, x, y, z, s) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.22 }));
    m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { x, y, sp: 0.3 + Math.random() * 0.5, ph: Math.random() * 6 };
    floaters.add(m);
    return m;
  };
  fl(new THREE.TorusGeometry(0.6, 0.2, 20, 48), "#ffc933", 5.6, 3.0, -1, 0.8);
  fl(new THREE.OctahedronGeometry(0.7), "#ff4d8d", 6.4, -1.2, -0.5, 0.7);
  fl(new THREE.IcosahedronGeometry(0.6, 0), "#19d3c5", 2.4, -3.4, -1.5, 0.8);
  fl(new THREE.TorusKnotGeometry(0.4, 0.13, 90, 12), "#8b5cf6", -6.3, -3.1, -1, 0.9);
  fl(new THREE.TetrahedronGeometry(0.55), "#ff7a2f", -1.2, 3.7, -2, 0.7);
  scene.add(floaters);

  /* ── confetti ── */
  const CONF = 130;
  const conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.17, 0.02), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), CONF);
  conf.frustumCulled = false;
  const confData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < CONF; i++) {
    tc.set(PALETTE[i % PALETTE.length]);
    conf.setColorAt(i, tc);
    confData.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), rv: new THREE.Vector3(), life: 0 });
    dummy.scale.setScalar(0); dummy.updateMatrix(); conf.setMatrixAt(i, dummy.matrix);
  }
  scene.add(conf);
  let confCursor = 0;
  const burst = (origin, n = 70) => {
    for (let i = 0; i < n; i++) {
      const c = confData[confCursor++ % CONF];
      c.life = 1.8 + Math.random() * 1.2;
      c.p.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4, 0));
      c.v.set((Math.random() - 0.5) * 6, 3 + Math.random() * 4.5, (Math.random() - 0.3) * 3);
      c.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      c.rv.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12);
    }
  };

  /* ── DOM speech bubble ── */
  const bubble = document.createElement("div");
  bubble.className = "bot-say";
  bubble.setAttribute("aria-hidden", "true");
  bubble.innerHTML = "<span></span>";
  document.body.appendChild(bubble);
  const bubbleText = bubble.firstChild;
  let bubbleMsg = "", bubbleSide = 1, bubbleShow = 0;
  const say = (msg) => {
    if (msg === bubbleMsg) return;
    bubbleMsg = msg;
    gsap.killTweensOf(bubbleText);
    gsap.to(bubbleText, { autoAlpha: 0, y: 6, duration: 0.18, onComplete: () => { bubbleText.textContent = msg; gsap.to(bubbleText, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }); } });
  };

  /* ── project planes ── */
  const glEls = [...document.querySelectorAll("[data-gl]")];
  const planes = glEls.length ? createPlanes(scene, glEls) : null;

  /* ── state ── */
  let W = innerWidth, H = innerHeight, k = 1;
  const resize = () => {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    k = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z) / H; // px → world units at z = 0
  };
  resize();
  window.addEventListener("resize", resize);

  const S = { px: W * 0.7, py: H * 0.5, scale: 1, face: -0.45, vx: 0, vy: 0, first: true };
  const pv = { ...POSES.wave };
  let pose = POSES.wave;
  const extra = { spin: 0, jump: 0 };
  const intro = { k: reduce ? 1 : 0 };
  let started = reduce;
  const start = () => {
    if (started) return;
    started = true;
    gsap.to(intro, { k: 1, duration: 1.6, ease: "back.out(1.4)" });
  };
  const onIntro = () => start();
  window.addEventListener("kk-intro", onIntro);
  const introTimer = setTimeout(start, 7000);
  if (window.__kkIntro) start();

  const mouse = { x: -999, y: -999, nx: 0, ny: 0, moved: false };
  const onMove = (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = (e.clientX / W) * 2 - 1; mouse.ny = -((e.clientY / H) * 2 - 1);
    mouse.moved = true;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const ray = new THREE.Raycaster();
  const v2 = new THREE.Vector2();
  const v3 = new THREE.Vector3();
  let hovering = false;
  const hitTest = () => {
    v2.set(mouse.nx, mouse.ny);
    ray.setFromCamera(v2, camera);
    return ray.intersectObject(mover, true).length > 0;
  };
  const headWorld = () => P.head.getWorldPosition(v3.set(0, 0, 0)).clone();

  let tricking = false;
  const trick = () => {
    if (tricking) return;
    tricking = true;
    burst(headWorld(), 80);
    say("Beep boop! Hi there 👋");
    gsap.timeline({ onComplete: () => { tricking = false; extra.spin = 0; } })
      .to(extra, { jump: 1, duration: 0.28, ease: "power2.out" }, 0)
      .to(extra, { spin: Math.PI * 2, duration: 0.95, ease: "power2.inOut" }, 0)
      .to(extra, { jump: 0, duration: 0.55, ease: "bounce.out" }, 0.28);
  };
  const onDown = () => { if (started && hitTest()) trick(); };
  window.addEventListener("pointerdown", onDown);

  /* ── slots: the robot rolls to whichever [data-bot] box is nearest the middle of the screen ── */
  const slots = [...document.querySelectorAll("[data-bot]")];
  let active = null;
  const choose = () => {
    let best = null, bd = Infinity;
    for (const s of slots) {
      const r = s.getBoundingClientRect();
      if (!r.width) continue;
      let d = Math.abs(r.top + r.height / 2 - H * 0.5);
      if (s === active) d -= 80; // hysteresis so it doesn't flip-flop
      if (d < bd) { bd = d; best = s; }
    }
    if (best && best !== active) {
      active = best;
      const d = active.dataset;
      pose = POSES[d.bot] || POSES.rest;
      bubbleSide = d.sayside ? Number(d.sayside) : 0;
      if (d.say) say(d.say);
      if (d.burst !== undefined && started) burst(headWorld(), 90);
    }
    return active;
  };

  /* ── frame loop ── */
  let raf = 0, last = performance.now(), time = 0, lastY = scrollY, smVel = 0, blinkT = 2, blinkP = 1, gaze = { x: 0, y: 0 }, mx0 = -1, my0 = -1;
  const dummyObj = new THREE.Object3D();

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now; time += dt;

    const sy = scrollY;
    smVel += (clamp((sy - lastY) / Math.max(dt, 0.001) / 2500, -1, 1) - smVel) * 0.12;
    lastY = sy;

    /* where is the robot going? */
    const slot = choose();
    if (slot) {
      const r = slot.getBoundingClientRect();
      const tx = clamp(r.left + r.width / 2, W * 0.07, W * 0.93);
      const ty = clamp(r.top + r.height / 2, H * 0.2, H * 0.8);
      const ts = Math.min((r.height * 0.98) / ROBOT_HEIGHT, (r.width * 0.98) / ROBOT_WIDTH) * k;
      const f = reduce || S.first ? 1 : 1 - Math.exp(-dt * 5.2);
      const nx = S.px + (tx - S.px) * f, ny = S.py + (ty - S.py) * f;
      const dx = nx - S.px, dy = ny - S.py;
      S.px = nx; S.py = ny;
      S.vx += (dx / dt - S.vx) * 0.2; S.vy += (dy / dt - S.vy) * 0.2;
      S.scale += (ts - S.scale) * (reduce || S.first ? 1 : 0.1);
      const tf = (parseFloat(slot.dataset.face) || -0.4) + clamp(S.vx / 2200, -0.7, 0.7);
      S.face += (tf - S.face) * (reduce ? 1 : 0.08);
      // wheel rolls with the distance travelled (pixels → world units → radians)
      const dist = (dy * 0.9 + dx * 0.25) * k;
      P.wheel.rotation.x += dist / (0.55 * Math.max(S.scale, 0.01));
      S.first = false;
    }

    /* robot transform */
    const sp = Math.hypot(S.vx, S.vy);
    const excite = reduce ? 0 : clamp(sp / 1400, 0, 1);
    const ik = intro.k;
    holder.visible = ik > 0.001;
    holder.scale.setScalar(Math.max(S.scale * ik, 0.0001));
    holder.position.set((S.px - W / 2) * k, -(S.py - H / 2) * k + extra.jump * ROBOT_HEIGHT * 0.2 * S.scale, 0);
    mover.rotation.y = S.face + extra.spin + (1 - ik) * Math.PI * 3;
    P.upper.rotation.z += (clamp(-S.vx / 2600, -0.3, 0.3) - P.upper.rotation.z) * 0.12;
    P.upper.rotation.x += (clamp(S.vy / 3200, -0.25, 0.25) - P.upper.rotation.x) * 0.12;
    P.upper.position.y = 1.2 + (reduce ? 0 : Math.sin(time * 2.1) * 0.035);
    shadow.scale.setScalar(2.6 - Math.min(extra.jump, 1) * 0.6);

    /* head + gaze */
    if (mouse.moved) { mx0 = mouse.nx; my0 = mouse.ny; }
    const lookX = mx0 === -1 ? 0 : mx0, lookY = my0 === -1 ? 0 : my0;
    P.head.rotation.y += (clamp(lookX * 0.55 - S.face * 0.4, -0.7, 0.7) - P.head.rotation.y) * 0.08;
    P.head.rotation.x += (clamp(-lookY * 0.28, -0.3, 0.3) - P.head.rotation.x) * 0.08;
    P.head.rotation.z = reduce ? 0 : Math.sin(time * 1.3) * 0.03 - S.vx / 9000;
    gaze.x += (clamp(lookX * 0.1, -0.09, 0.09) - gaze.x) * 0.15;
    gaze.y += (clamp(lookY * 0.09, -0.08, 0.08) - gaze.y) * 0.15;
    [P.eyeL, P.eyeR].forEach((e) => e.look.position.set(gaze.x, gaze.y, 0.14));

    blinkT -= dt;
    if (blinkT < 0 && blinkP >= 1) { blinkP = 0; blinkT = 2 + Math.random() * 3.5; }
    if (blinkP < 1) blinkP += dt * 9;
    const lid = 1 - Math.sin(clamp(blinkP, 0, 1) * Math.PI) * 0.92;
    P.eyeL.group.scale.y = P.eyeR.group.scale.y = lid;

    /* eyebrows react to speed */
    P.brows.position.y = 1.28 + excite * 0.1 + (reduce ? 0 : Math.sin(time * 3) * 0.01);
    P.browL.rotation.z = 0.42 - excite * 0.28;
    P.browR.rotation.z = -0.12 + excite * 0.3;
    P.collar.rotation.y += dt * 0.8;

    /* arms */
    const lp = reduce ? 1 : 0.07;
    for (const key2 of ["rs", "rf", "ls", "lf", "splay", "wave"]) pv[key2] += ((pose[key2] ?? 0) - pv[key2]) * lp;
    const sway = reduce ? 0 : Math.sin(time * 1.7) * 0.05;
    const wv = reduce ? 0 : Math.sin(time * 6.5) * 0.34 * pv.wave;
    P.armR.arm.rotation.z = pv.rs + sway;
    P.armR.fore.rotation.z = pv.rf + wv;
    P.armL.arm.rotation.z = pv.ls - sway;
    P.armL.fore.rotation.z = pv.lf + (reduce ? 0 : Math.sin(time * 6.5 + 1.2) * 0.2 * pv.wave);
    const sprd = pv.splay + (reduce ? 0 : Math.sin(time * 3) * 0.08);
    [P.armR, P.armL].forEach((a) => a.fingers.forEach((f, i) => {
      f.f1.rotation.z = -(0.7 + (1 - clamp(sprd, 0, 1)) * 0.7);
      f.f2.rotation.z = -(0.2 + (1 - clamp(sprd, 0, 1)) * 0.6 + Math.sin(time * 2 + i) * 0.03);
    }));

    /* cursor hover on the robot → tell the cursor module */
    if (mouse.moved && started) {
      const h = hitTest();
      if (h !== hovering) {
        hovering = h;
        document.documentElement.toggleAttribute("data-bot-hover", h);
        window.dispatchEvent(new CustomEvent("bot-hover", { detail: h }));
      }
      mouse.moved = false;
    }

    /* speech bubble follows the head; hides while the robot is travelling */
    const hp = headWorld().project(camera);
    const bx = (hp.x * 0.5 + 0.5) * W, by = (-hp.y * 0.5 + 0.5) * H;
    const side = bubbleSide || (bx > W / 2 ? -1 : 1);
    bubbleShow += ((sp < 260 && started && W > 700 && bubbleMsg ? 1 : 0) - bubbleShow) * 0.12;
    const off = (S.scale / k) * 1.0; // px per model unit ≈ distance from head centre to the bubble
    bubble.style.opacity = String(bubbleShow > 0.02 ? bubbleShow : 0);
    bubble.style.transform = `translate3d(${bx + side * (off + 20)}px, ${by - 20}px, 0) translate(${side < 0 ? "-100%" : "0"}, -100%)`;
    bubble.dataset.side = String(side);

    /* dust */
    const t = time;
    const wmx = (mouse.x - W / 2) * k, wmy = -(mouse.y - H / 2) * k;
    const span = 14;
    for (let i = 0; i < DUST; i++) {
      const d = dust[i];
      const yy = ((d.y + (reduce ? 0 : t * d.sp) + sy * k * d.par) % span + span) % span - span / 2;
      let xx = d.x + (reduce ? 0 : Math.sin(t * 0.3 + d.ph) * 0.25);
      const ddx = xx + d.ox - wmx, ddy = yy + d.oy - wmy;
      const dd = Math.hypot(ddx, ddy);
      if (dd < 1.5 && !reduce) { d.ox += (ddx / (dd + 0.01)) * 0.05; d.oy += (ddy / (dd + 0.01)) * 0.05; }
      d.ox *= 0.96; d.oy *= 0.96;
      dPos[i * 3] = xx + d.ox; dPos[i * 3 + 1] = yy + d.oy; dPos[i * 3 + 2] = d.z;
    }
    dGeo.attributes.position.needsUpdate = true;

    /* hero floaters ride up with the page */
    const showF = W > 900 && sy < H * 1.3;
    floaters.visible = showF;
    if (showF) {
      floaters.position.y = sy * k;
      floaters.children.forEach((m) => {
        m.rotation.x += dt * 0.5 * m.userData.sp; m.rotation.y += dt * 0.7 * m.userData.sp;
        m.position.y = m.userData.y + (reduce ? 0 : Math.sin(t * m.userData.sp + m.userData.ph) * 0.25) - mouse.ny * 0.15 * (m.position.z - 2);
        m.position.x = m.userData.x + mouse.nx * 0.12 * (m.position.z - 2);
      });
    }

    /* confetti */
    for (let i = 0; i < CONF; i++) {
      const c = confData[i];
      if (c.life > 0) {
        c.life -= dt;
        c.v.y -= 7 * dt; c.v.multiplyScalar(1 - dt * 0.4);
        c.p.addScaledVector(c.v, dt);
        c.r.addScaledVector(c.rv, dt);
        dummyObj.position.copy(c.p); dummyObj.rotation.set(c.r.x, c.r.y, c.r.z);
        dummyObj.scale.setScalar(clamp(c.life / 0.4, 0, 1));
        dummyObj.updateMatrix(); conf.setMatrixAt(i, dummyObj.matrix);
        if (c.life <= 0) { dummyObj.scale.setScalar(0); dummyObj.updateMatrix(); conf.setMatrixAt(i, dummyObj.matrix); }
      }
    }
    conf.instanceMatrix.needsUpdate = true;

    planes?.update({ W, H, k, time, vel: smVel, mx: mouse.x, my: mouse.y, reduce });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  const setAccent = (hex) => {
    const c = new THREE.Color(hex);
    gsap.to(rim.color, { r: c.r, g: c.g, b: c.b, duration: 0.9 });
  };
  const onAccent = (e) => setAccent(e.detail);
  window.addEventListener("accent", onAccent);

  return {
    setAccent,
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(introTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("kk-intro", onIntro);
      window.removeEventListener("accent", onAccent);
      planes?.dispose();
      scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose?.()); });
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
      bubble.remove();
      document.documentElement.removeAttribute("data-bot-hover");
    },
  };
}
