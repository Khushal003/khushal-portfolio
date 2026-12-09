import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

const pad = (n) => String(n).padStart(2, "0");

/**
 * Starts every animation on the page and returns a cleanup function.
 * Effects: Lenis smooth scroll · loader · hero intro · aurora mouse-parallax ·
 * hero column parallax · rotor words · marquee (speeds up on scroll) ·
 * line / fade-up / clip-up reveals · scroll-lit words · counters · accordion ·
 * skill cards (3D flip-in, tilt, glow) · giant scrubbed words · section accent colours · pinned project stage · hover-peek list · process line ·
 * full-screen menu · header hide/show · scroll progress · copy-email.
 */
export function initAnimations(root) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = root) => [...r.querySelectorAll(s)];
  const off = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
  let dead = false;

  const lenis = new Lenis({ smoothWheel: !reduce });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // locked until the loader is done

  const ctx = gsap.context(() => {}, root);

  const boot = () => {
    if (!reduce) document.documentElement.classList.add("js");

    /* ── Menu + anchor scrolling ─────────────────────────── */
    const menu = $("[data-menu]")[0];
    const burger = $("[data-menu-toggle]")[0];
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      open ? lenis.stop() : lenis.start();
    };
    on(burger, "click", () => setMenu(!menu.classList.contains("is-open")));
    on(root, "click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      const target = id === "top" ? 0 : document.getElementById(id);
      if (target == null) return;
      e.preventDefault();
      if (menu.classList.contains("is-open")) setMenu(false);
      lenis.scrollTo(target, { duration: reduce ? 0 : 1.4 });
      history.replaceState(null, "", "#" + id);
    });
    on(window, "keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });

    /* ── Header hide/show + scroll progress ─────────────── */
    const header = $("[data-header]")[0];
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (s) => header.classList.toggle("is-hidden", s.direction === 1 && s.scroll() > 240),
    });
    if (!reduce) {
      gsap.to($("[data-progress]")[0], { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
    }

    /* ── Clock ───────────────────────────────────────────── */
    const clock = $("[data-time]")[0];
    if (clock) {
      const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
      const u = () => (clock.textContent = f.format(new Date()));
      u();
      const id = setInterval(u, 20000);
      off.push(() => clearInterval(id));
    }

    /* ── Copy email ──────────────────────────────────────── */
    $("[data-copy]").forEach((b) =>
      on(b, "click", async () => {
        try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; }
        catch { b.textContent = "Select & copy ↑"; }
        const t = setTimeout(() => (b.textContent = "Copy email"), 1800);
        off.push(() => clearTimeout(t));
      })
    );

    /* ── Accordion (pure CSS height, JS toggles class) ───── */
    $("[data-acc-list]").forEach((acc) => {
      const rows = $(".acc__row", acc);
      const set = (row, open) => {
        row.classList.toggle("is-open", open);
        row.querySelector(".acc__btn").setAttribute("aria-expanded", String(open));
      };
      rows.forEach((r) =>
        on(r.querySelector(".acc__btn"), "click", () => {
          const was = r.classList.contains("is-open");
          rows.forEach((x) => set(x, x === r && !was));
          gsap.delayedCall(0.75, () => ScrollTrigger.refresh());
        })
      );
      set(rows[0], true);
    });

    /* ── Stage: active project follows scroll ────────────── */
    $("[data-stage]").forEach((sec) => {
      const shots = $("[data-stage-shot]", sec);
      const items = $("[data-stage-item]", sec);
      const ticks = $(".stage__ticks i", sec);
      const no = $("[data-stage-no]", sec)[0];
      let cur = -1;
      const act = (i) => {
        if (i === cur) return;
        cur = i;
        items.forEach((e, k) => e.classList.toggle("is-active", k === i));
        ticks.forEach((e, k) => e.classList.toggle("is-active", k === i));
        gsap.to(sec, { "--stage": ["#0b0a22", "#1c0a1b", "#06201f", "#201408"][i % 4], duration: 0.9, ease: "power2.out" });
        if (no) {
          no.textContent = pad(i + 1);
          if (!reduce) gsap.fromTo(no, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: "power3.out" });
        }
      };
      act(0);
      const io = new IntersectionObserver(
        (es) => es.forEach((e) => e.isIntersecting && act(shots.indexOf(e.target))),
        { rootMargin: "-45% 0px -45% 0px" }
      );
      shots.forEach((s) => io.observe(s));
      off.push(() => io.disconnect());
    });

    /* ── Hover-peek list ─────────────────────────────────── */
    if (fine && !reduce) {
      $("[data-list]").forEach((list) => {
        const card = $("[data-peek-card]", list)[0];
        const qx = gsap.quickTo(card, "x", { duration: 0.5, ease: "power3.out" });
        const qy = gsap.quickTo(card, "y", { duration: 0.5, ease: "power3.out" });
        $("[data-row]", list).forEach((row) => {
          on(row, "pointerenter", () => { card.textContent = row.dataset.peek; card.classList.add("is-on"); });
          on(row, "pointerleave", () => card.classList.remove("is-on"));
          on(row, "pointermove", (e) => {
            const r = list.getBoundingClientRect();
            qx(Math.min(e.clientX - r.left + 24, r.width - 360));
            qy(e.clientY - r.top + 24);
          });
        });
      });
    }

    /* ── Section accent colour: the cursor, bars, bubble and the robot's rim light all follow it ── */
    const rootEl = document.documentElement;
    const setAcc = (c) => {
      gsap.to(rootEl, { "--acc": c, duration: reduce ? 0 : 0.8, overwrite: "auto" });
      window.dispatchEvent(new CustomEvent("accent", { detail: c }));
    };
    $("[data-acc]").forEach((sec) =>
      ScrollTrigger.create({ trigger: sec, start: "top 55%", end: "bottom 55%", onToggle: (st) => st.isActive && setAcc(sec.dataset.acc) })
    );

    /* ── Everything below is skipped for reduced motion ──── */
    const heroFade = $('[data-hero-in="fade"]');
    const headerParts = $(".header__logo, .header__cta, .burger");
    const heroLines = [];

    if (reduce) {
      $("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
      $("[data-line]").forEach((l) => (l.style.transform = "scaleX(1)"));
    } else {
      /* Line reveals (SplitText) */
      $('[data-anim="lines"]').forEach((el) => {
        const s = SplitText.create(el, { type: "lines", mask: "lines" });
        gsap.set(s.lines, { yPercent: 110 });
        if (el.hasAttribute("data-hero-in")) heroLines.push(...s.lines);
        else
          ScrollTrigger.create({
            trigger: el, start: "top 88%", once: true,
            onEnter: () => gsap.to(s.lines, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.09 }),
          });
      });

      /* Scroll-lit words */
      $("[data-words]").forEach((el) => {
        const text = el.textContent.trim();
        el.setAttribute("aria-label", text);
        el.innerHTML = text.split(/\s+/).map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(" ");
        gsap.fromTo($(".word", el), { opacity: 0.18 }, {
          opacity: 1, ease: "none", stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
        });
      });

      /* Fade-up */
      const fu = $('[data-anim="fade-up"]');
      gsap.set(fu, { autoAlpha: 0, y: 40 });
      ScrollTrigger.batch(fu, {
        start: "top 90%", once: true,
        onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }),
      });

      /* Clip-up (images / cards) */
      $('[data-anim="clip-up"]').forEach((el) => {
        const img = el.querySelector("img");
        gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
        if (img) gsap.set(img, { scale: 1.25 });
        ScrollTrigger.create({
          trigger: el, start: "top 88%", once: true,
          onEnter: () => {
            gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.out" });
            if (img) gsap.to(img, { scale: 1, duration: 1.6, ease: "power3.out" });
          },
        });
      });

      /* Counters */
      $("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count), o = { v: 0 };
        ScrollTrigger.create({
          trigger: el, start: "top 90%", once: true,
          onEnter: () => gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) }),
        });
      });

      /* Marquee: infinite, speeds up while you scroll */
      let boost = 1;
      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: (s) => (boost = Math.max(boost, Math.min(5, 1 + Math.abs(s.getVelocity()) / 600))),
      });
      $("[data-marquee]").forEach((tr) => {
        const tw = gsap.to(tr, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
        const decay = () => { boost += (1 - boost) * 0.06; tw.timeScale(boost); };
        gsap.ticker.add(decay);
        off.push(() => gsap.ticker.remove(decay));
      });

      /* Hero: column parallax, aurora, rotor */
      const hero = $("[data-hero]")[0];
      $("[data-col]").forEach((c) =>
        gsap.to(c, { yPercent: Number(c.dataset.col), ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 } })
      );

      if (fine) {
        $("[data-aurora]").forEach((a) => {
          const items = $("[data-depth]", a).map((e) => ({
            d: Number(e.dataset.depth) || 0,
            x: gsap.quickTo(e, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(e, "y", { duration: 0.9, ease: "power3.out" }),
          }));
          on(hero, "pointermove", (e) => {
            const r = hero.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
            items.forEach((i) => { i.x(-px * i.d * 60); i.y(-py * i.d * 60); });
          });
        });
      }

      $("[data-rotor]").forEach((r) => {
        const tr = r.querySelector(".rotor__track"), n = tr.children.length;
        if (n < 3) return;
        const tl = gsap.timeline({ repeat: -1, delay: 2 });
        for (let i = 1; i < n; i++) tl.to(tr, { yPercent: (-100 * i) / n, duration: 0.9, ease: "power4.inOut" }, "+=1.6");
        tl.set(tr, { yPercent: 0 });
      });

      /* Process line */
      $("[data-steps]").forEach((sec) => {
        const line = $("[data-line]", sec)[0], st = $("[data-step]", sec);
        gsap.to(line, {
          scaleX: 1, ease: "none",
          scrollTrigger: {
            trigger: $(".process__grid", sec)[0], start: "top 75%", end: "bottom 60%", scrub: true,
            onUpdate: (s) => st.forEach((e, i) => e.classList.toggle("is-on", s.progress >= i / st.length + 0.02)),
          },
        });
      });

      /* Skills: cards fly in with a 3D flip, then tilt + glow under the cursor */
      $("[data-sgroup]").forEach((g) => {
        const cards = $("[data-scard]", g);
        gsap.set(cards, { autoAlpha: 0, y: 80, rotationX: -40, scale: 0.82, transformPerspective: 900, transformOrigin: "50% 100%" });
        ScrollTrigger.create({
          trigger: g, start: "top 82%", once: true,
          onEnter: () => gsap.to(cards, { autoAlpha: 1, y: 0, rotationX: 0, scale: 1, duration: 1.1, ease: "back.out(1.4)", stagger: { each: 0.08, from: "start" } }),
        });
      });
      if (fine) {
        $("[data-scard]").forEach((c) => {
          const rx = gsap.quickTo(c, "rotationX", { duration: 0.45, ease: "power3.out" });
          const ry = gsap.quickTo(c, "rotationY", { duration: 0.45, ease: "power3.out" });
          const logo = c.querySelector(".scard__logo");
          on(c, "pointermove", (e) => {
            const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            ry((px - 0.5) * 24); rx(-(py - 0.5) * 24);
            c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
          });
          on(c, "pointerenter", () => gsap.fromTo(logo, { rotate: -16, scale: 0.8 }, { rotate: 0, scale: 1.08, duration: 0.8, ease: "elastic.out(1,.45)", overwrite: true }));
          on(c, "pointerleave", () => { rx(0); ry(0); gsap.to(logo, { scale: 1, duration: 0.4 }); });
        });
      }

      /* Giant outlined words slide sideways while you scroll past */
      $("[data-xscrub]").forEach((el) => {
        const dir = Number(el.dataset.xscrub) || 1;
        gsap.fromTo(el, { xPercent: dir > 0 ? 0 : -34 }, {
          xPercent: dir > 0 ? -34 : 0, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      /* Image parallax */
      $("[data-parallax]").forEach((img) =>
        gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
      );

      /* Headings: a coloured underline sweeps in under every h2 */
      $(".h2").forEach((h) =>
        ScrollTrigger.create({ trigger: h, start: "top 85%", once: true, onEnter: () => h.classList.add("is-in") })
      );
    }

    /* ── Loader → hero intro ─────────────────────────────── */
    const loader = $("[data-loader]")[0];
    if (!reduce) {
      gsap.set(heroFade, { autoAlpha: 0, y: 30 });
      gsap.set(headerParts, { autoAlpha: 0 });
    }
    const intro = () => {
      window.__kkIntro = true; // tells the 3D robot he can drop in
      window.dispatchEvent(new Event("kk-intro"));
      if (reduce) return;
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .to(heroLines, { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.1 }, 0)
        .to(heroFade, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.2)
        .fromTo(headerParts, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.5);
    };
    const done = () => {
      loader.style.display = "none";
      lenis.start();
      ScrollTrigger.refresh();
      try { sessionStorage.setItem("kk-loader", "1"); } catch {}
    };
    let seen = false;
    try { seen = sessionStorage.getItem("kk-loader") === "1"; } catch {}

    if (reduce || seen) {
      loader.style.display = "none";
      lenis.start();
      intro();
    } else {
      const pct = $("[data-pct]")[0], fill = $("[data-fill]")[0], o = { v: 0 };
      const upd = () => { pct.textContent = Math.round(o.v); fill.style.transform = `scaleX(${o.v / 100})`; };
      let loaded = document.readyState === "complete";
      if (!loaded) on(window, "load", () => (loaded = true));
      const finish = () =>
        gsap.to(o, {
          v: 100, duration: 0.45, ease: "power2.inOut", onUpdate: upd,
          onComplete: () => {
            gsap.delayedCall(0.55, intro);
            gsap.to(loader, { yPercent: -100, duration: 1, ease: "power4.inOut", onComplete: done });
          },
        });
      const wait = () => (loaded ? finish() : gsap.delayedCall(0.1, wait));
      gsap.to(o, { v: 90, duration: 1.4, ease: "power2.out", onUpdate: upd, onComplete: wait });
    }

    on(window, "load", () => ScrollTrigger.refresh());
    ScrollTrigger.refresh();
  };

  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    if (dead) return;
    try {
      ctx.add(boot);
    } catch (err) {
      console.error(err); // never leave the page locked
      const l = root.querySelector("[data-loader]");
      if (l) l.style.display = "none";
      lenis.start();
    }
  });

  return () => {
    dead = true;
    off.forEach((f) => f());
    gsap.ticker.remove(tick);
    lenis.destroy();
    ctx.revert();
    document.documentElement.classList.remove("js");
  };
}
