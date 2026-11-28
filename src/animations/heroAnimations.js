import gsap from "gsap";
import { rig } from "../state/rig";

// One orchestrated opening: the sculpture settles in, then the hero type rises.
export function playHeroIntro(root) {
  const words = root.querySelectorAll("[data-intro] .word-in");
  const meta = root.querySelectorAll("[data-intro-meta]");

  gsap.set(words, { yPercent: 110 });
  gsap.set(meta, { opacity: 0 });
  gsap.set(".hero-photo", { opacity: 0 });

  const tl = gsap.timeline({ delay: 0.25 });
  tl.to(rig, { intro: 1, duration: 3, ease: "power3.out" }, 0)
    .to(words, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 }, 0.7)
    .to(".hero-photo", { opacity: 1, duration: 1.8, ease: "power2.out" }, 0.5)
    .to(meta, { opacity: 1, duration: 1.2, ease: "power2.out", stagger: 0.08 }, 1.4);
  return tl;
}
