import { useEffect, useRef } from "react";
import gsap from "gsap";

// A small dot that trails the pointer and swells over interactive things.
export default function CustomCursor() {
  const dot = useRef(null);

  useEffect(() => {
    const el = dot.current;
    gsap.set(el, { xPercent: -50, yPercent: -50 });
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });

    const move = (e) => {
      el.classList.add("is-on");
      x(e.clientX);
      y(e.clientY);
      const t = e.target.closest?.("[data-cursor], a, button");
      el.classList.toggle("is-view", !!t?.closest?.("[data-cursor='view']"));
      el.classList.toggle("is-link", !!t && !el.classList.contains("is-view"));
    };
    const leave = () => el.classList.remove("is-on");

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(el);
    };
  }, []);

  return <div className="cursor" ref={dot} aria-hidden="true" />;
}
