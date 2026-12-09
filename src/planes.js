import * as THREE from "three";
import gsap from "gsap";

const VERT = /* glsl */ `
uniform float uVel, uHover, uTime;
uniform vec2 uMouse;
varying vec2 vUv;
varying float vWave;
void main(){
  vUv = uv;
  vec3 p = position;
  float d = distance(uv, uMouse);
  float ripple = sin(d * 20.0 - uTime * 4.0) * exp(-d * 4.5) * uHover * 0.05;
  float bow = sin(uv.y * 3.14159) * uVel * 0.35;
  p.z += ripple + bow;
  p.x += sin(uv.y * 6.0 + uTime) * uVel * 0.03;
  vWave = ripple;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uAspect, uProg, uHover, uVel, uTime;
uniform vec2 uMouse;
varying vec2 vUv;
varying float vWave;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

void main(){
  float pa = uRes.x / uRes.y;
  vec2 s = pa > uAspect ? vec2(1.0, uAspect / pa) : vec2(pa / uAspect, 1.0);
  vec2 uv = (vUv - 0.5) * s + 0.5;
  uv = (uv - 0.5) / (1.0 + uHover * 0.07 + (1.0 - uProg) * 0.25) + 0.5;
  uv += normalize(vUv - uMouse + 1e-4) * vWave * 1.6;

  float sp = abs(uVel) * 0.03 + uHover * 0.004 + (1.0 - uProg) * 0.02;
  vec3 col = vec3(texture2D(uTex, uv + vec2(sp, 0.0)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(sp, 0.0)).b);

  float t = vUv.y * 0.7 + noise(vUv * 6.0) * 0.3;
  float edge = uProg * 1.2;
  float rev = 1.0 - smoothstep(edge - 0.07, edge, t);
  float front = smoothstep(0.0, 0.08, edge - t) ;
  col += (1.0 - front) * rev * vec3(0.35, 0.28, 0.1);

  vec2 p = (vUv - 0.5) * uRes;
  float mask = 1.0 - smoothstep(-1.0, 1.0, sdBox(p, uRes * 0.5, 26.0));
  gl_FragColor = vec4(col * (1.0 + uHover * 0.07), mask * rev);
  #include <colorspace_fragment>
}`;

/** Placeholder artwork for projects without a screenshot (mirrors the CSS gradient card). */
function fallbackTexture(hue, no, label) {
  const W = 1280, H = 800, cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, `hsl(${hue} 70% 14%)`);
  g.addColorStop(1, `hsl(${hue + 24} 75% 34%)`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(W * 0.8, H * 0.12, 0, W * 0.8, H * 0.12, W * 0.55);
  r.addColorStop(0, `hsla(${hue + 40} 95% 62% / .6)`);
  r.addColorStop(1, "transparent");
  c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,.88)";
  c.font = "500 150px 'Space Grotesk', sans-serif";
  c.fillText(no, 70, 220);
  c.font = "500 30px 'JetBrains Mono', monospace";
  c.fillText(String(label).toUpperCase(), 70, H - 70);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * One textured plane per `[data-gl]` element. The plane is matched to the element's box every frame,
 * so the DOM stays the source of truth for layout and the GL layer only supplies the pixels.
 */
export function createPlanes(scene, els) {
  const loader = new THREE.TextureLoader();
  const items = els.map((el) => {
    const uniforms = {
      uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uAspect: { value: 1.6 },
      uProg: { value: 0 }, uHover: { value: 0 }, uVel: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 28, 28), mat);
    mesh.visible = false;
    scene.add(mesh);
    const item = { el, mesh, uniforms, ready: false, shown: false, hoverT: 0, hover: 0, tx: 0, ty: 0 };

    const src = el.dataset.glSrc;
    const done = (tex) => {
      uniforms.uTex.value = tex;
      uniforms.uAspect.value = tex.image.width / tex.image.height;
      item.ready = true;
      el.classList.add("is-gl");
      el.dispatchEvent(new CustomEvent("gl-ready", { bubbles: true }));
    };
    if (src) {
      loader.load(src, (tex) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; done(tex); }, undefined, () =>
        done(fallbackTexture(Number(el.dataset.glHue) || 220, el.dataset.glNo || "", el.dataset.glLabel || "")));
    } else {
      done(fallbackTexture(Number(el.dataset.glHue) || 220, el.dataset.glNo || "", el.dataset.glLabel || ""));
    }

    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting && !item.shown) {
          item.shown = true;
          gsap.to(uniforms.uProg, { value: 1, duration: 1.7, ease: "power3.inOut" });
        }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    item.io = io;
    return item;
  });

  return {
    count: items.length,
    update({ W, H, k, time, vel, mx, my, reduce }) {
      items.forEach((it) => {
        const r = it.el.getBoundingClientRect();
        const off = r.bottom < -120 || r.top > H + 120 || !it.ready;
        it.mesh.visible = !off;
        if (off) return;
        const u = it.uniforms;
        it.mesh.position.set((r.left + r.width / 2 - W / 2) * k, -(r.top + r.height / 2 - H / 2) * k, -0.3);
        it.mesh.scale.set(r.width * k, r.height * k, 1);
        u.uRes.value.set(r.width, r.height);
        u.uTime.value = time;
        u.uVel.value += (vel - u.uVel.value) * 0.15;
        const inside = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
        it.hoverT = inside ? 1 : 0;
        it.hover += (it.hoverT - it.hover) * (reduce ? 1 : 0.1);
        u.uHover.value = it.hover;
        if (inside) {
          const nx = (mx - r.left) / r.width, ny = 1 - (my - r.top) / r.height;
          u.uMouse.value.set(nx, ny);
          it.tx = (nx - 0.5) * 0.3; it.ty = -(ny - 0.5) * 0.22;
        } else { it.tx = 0; it.ty = 0; }
        it.mesh.rotation.y += (it.tx - it.mesh.rotation.y) * 0.1;
        it.mesh.rotation.x += (it.ty - it.mesh.rotation.x) * 0.1;
      });
    },
    dispose() {
      items.forEach((it) => {
        it.io.disconnect();
        scene.remove(it.mesh);
        it.mesh.geometry.dispose();
        it.mesh.material.dispose();
        it.uniforms.uTex.value?.dispose?.();
      });
    },
  };
}
