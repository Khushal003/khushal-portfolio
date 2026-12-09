import gsap from "gsap";

const PALETTE = ["#ffc933", "#ff7a2f", "#ff4d8d", "#8b5cf6", "#19d3c5", "#3b82ff"];

/**
 * Custom cursor: a dot that follows instantly, a ring that trails it, a colourful particle trail,
 * click bursts, context labels (`data-cursor="View"`) and magnetic buttons (`.btn`, `[data-magnetic]`).
 * Does nothing on touch devices.
 */
export function initCursor({ reduce = false } = {}) {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};

  const off = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };

  const root = document.createElement("div");
  root.className = "cur";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = '<i class="cur__dot"></i><i class="cur__ring"><b></b></i>';
  const cv = document.createElement("canvas");
  cv.className = "cur-trail";
  document.body.append(cv, root);
  document.documentElement.classList.add("has-cursor");

  const dot = root.querySelector(".cur__dot"), ring = root.querySelector(".cur__ring"), label = ring.querySelector("b");
  gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
  const dx = gsap.quickTo(dot, "x", { duration: 0.06, ease: "none" }), dy = gsap.quickTo(dot, "y", { duration: 0.06, ease: "none" });
  const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" }), ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

  /* ── particle trail ── */
  const ctx = cv.getContext("2d");
  let W = 0, H = 0;
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  size();
  on(window, "resize", size);
  const parts = [];
  let ci = 0, lastX = -1, lastY = -1;
  const spawn = (x, y, n, power) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = Math.random() * power;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.2, life: 1, decay: 0.018 + Math.random() * 0.02, r: 2 + Math.random() * 4, c: PALETTE[ci++ % PALETTE.length] });
    }
  };
  const draw = () => {
    if (!parts.length) { if (W) ctx.clearRect(0, 0, W, H); return; }
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= p.decay; p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life * 0.85;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  gsap.ticker.add(draw);
  off.push(() => gsap.ticker.remove(draw));

  /* ── movement ── */
  let shown = false;
  on(window, "pointermove", (e) => {
    if (!shown) { shown = true; root.classList.add("is-on"); gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); }
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    if (!reduce && (lastX < 0 || Math.hypot(e.clientX - lastX, e.clientY - lastY) > 9)) {
      spawn(e.clientX, e.clientY, 1, 0.8);
      lastX = e.clientX; lastY = e.clientY;
    }
  }, { passive: true });
  on(document.documentElement, "pointerleave", () => root.classList.remove("is-on"));
  on(document.documentElement, "pointerenter", () => shown && root.classList.add("is-on"));

  /* ── hover states ── */
  let botHover = false, target = null;
  const refresh = () => {
    const t = target;
    const text = t?.closest("[data-cursor]")?.dataset.cursor || (botHover ? "Click me" : "");
    const link = t?.closest("a, button, summary, [data-hover]");
    root.classList.toggle("is-label", Boolean(text));
    root.classList.toggle("is-link", Boolean(link) && !text);
    if (text) label.textContent = text;
  };
  on(document, "pointerover", (e) => { target = e.target; refresh(); });
  on(window, "bot-hover", (e) => { botHover = e.detail; refresh(); });
  on(window, "pointerdown", (e) => { root.classList.add("is-down"); if (!reduce) spawn(e.clientX, e.clientY, 16, 4.5); });
  on(window, "pointerup", () => root.classList.remove("is-down"));

  /* ── magnetic elements ── */
  const mags = [...document.querySelectorAll(".btn, .header__cta, .burger, .header__logo, [data-magnetic]")].map((el) => ({
    el, qx: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }), qy: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" }), on: false,
  }));
  if (!reduce) {
    on(window, "pointermove", (e) => {
      for (const m of mags) {
        const r = m.el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const near = Math.abs(e.clientX - cx) < r.width / 2 + 38 && Math.abs(e.clientY - cy) < r.height / 2 + 38;
        if (near) { m.qx((e.clientX - cx) * 0.32); m.qy((e.clientY - cy) * 0.4); m.on = true; }
        else if (m.on) { m.qx(0); m.qy(0); m.on = false; }
      }
    }, { passive: true });
  }

  return () => {
    off.forEach((f) => f());
    root.remove(); cv.remove();
    document.documentElement.classList.remove("has-cursor");
  };
}
