import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rig, KEYFRAMES } from "../state/rig";
import { playHeroIntro } from "./heroAnimations";

gsap.registerPlugin(ScrollTrigger);

/**
 * Builds every scroll-driven animation inside one gsap.matchMedia().
 * Everything created inside mm.add() is reverted automatically when the media
 * query changes or when mm.revert() is called, so React StrictMode's
 * mount → unmount → mount cycle never leaves duplicate triggers behind.
 */
export function createScrollAnimations(root) {
  const mm = gsap.matchMedia();

  mm.add(
    {
      desktop: "(min-width: 768px)",
      mobile: "(max-width: 767px)",
      reduce: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { mobile, reduce } = context.conditions;
      const frames = mobile ? KEYFRAMES.mobile : KEYFRAMES.desktop;
      const scenes = gsap.utils.toArray("[data-scene]", root);

      // Always: nav highlight + progress rail
      scenes.forEach((el) => {
        const id = el.id;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) =>
            document
              .querySelectorAll(`[data-nav="${id}"]`)
              .forEach((a) => a.classList.toggle("is-active", self.isActive)),
        });
      });

      gsap.to(".rail-fill", {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
      });

      if (reduce) {
        // No scrubbing, no intro. Camera simply cuts to each scene's pose.
        rig.intro = 1;
        scenes.forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 60%",
            onToggle: (self) => self.isActive && Object.assign(rig, frames[i]),
          });
        });
        Object.assign(rig, frames[0]);
        return undefined;
      }

      // Camera choreography: one scrubbed tween per transition.
      // fromTo with explicit start values keeps it correct when someone jumps
      // straight to a section via the nav.
      Object.assign(rig, frames[0]);
      for (let i = 0; i < scenes.length - 1; i++) {
        gsap.fromTo(
          rig,
          { ...frames[i] },
          {
            ...frames[i + 1],
            ease: "power1.inOut",
            immediateRender: false,
            scrollTrigger: {
              trigger: scenes[i + 1],
              start: "top bottom",
              end: "top 25%",
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      playHeroIntro(root);

      // Hero depth: the two name lines slide apart behind the portrait.
      const heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-photo", { yPercent: -5, scale: 1.05, transformOrigin: "50% 100%", ease: "none", scrollTrigger: heroScroll });
      gsap.to(".hero-name .word:first-child", { xPercent: -12, ease: "none", scrollTrigger: heroScroll });
      gsap.to(".hero-name .word:last-child", { xPercent: 12, ease: "none", scrollTrigger: heroScroll });

      // About: words light up with scroll; a line draws itself.
      gsap.utils.toArray("[data-scrub]", root).forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll(".sw"),
          { opacity: 0.16 },
          {
            opacity: 1, ease: "none", stagger: 0.12,
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          }
        );
      });
      gsap.fromTo(
        ".about-loop path",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".about", start: "top 80%", end: "bottom 30%", scrub: 1 } }
      );

      // Skills marquee rows slide in opposite directions.
      gsap.utils.toArray("[data-marquee]", root).forEach((row) => {
        const dir = Number(row.dataset.marquee);
        gsap.fromTo(
          row,
          { xPercent: dir < 0 ? 0 : -33 },
          { xPercent: dir < 0 ? -33 : 0, ease: "none", scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      // Work panel: a rounded card that opens up to fill the screen.
      gsap.fromTo(
        ".projects",
        { clipPath: "inset(12vh 5vw 0vw round 44px)" },
        {
          clipPath: "inset(0vh 0vw 0vw round 0px)",
          ease: "power2.inOut",
          scrollTrigger: { trigger: ".projects", start: "top 95%", end: "top 15%", scrub: true },
        }
      );

      // Headline reveals: words rise out of a mask, once.
      gsap.utils.toArray("[data-split]:not([data-intro])", root).forEach((el) => {
        gsap.from(el.querySelectorAll(".word-in"), {
          yPercent: 110,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Body copy and small details: a plain fade, nothing flashy.
      gsap.utils.toArray("[data-fade]", root).forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // Project cards: the preview frame opens with a clip, the image settles.
      gsap.utils.toArray("[data-card]", root).forEach((card) => {
        const media = card.querySelector(".card-media");
        const img = card.querySelector(".card-media > *");
        const copy = card.querySelectorAll(".card-copy > *");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card, start: "top 85%", once: true },
        });
        tl.from(media, { clipPath: "inset(0 0 100% 0)", duration: 1.4, ease: "expo.inOut" })
          .from(img, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0)
          .from(copy, { opacity: 0, duration: 1, ease: "power2.out", stagger: 0.08 }, 0.5);
      });

      return undefined;
    }
  );

  return mm;
}
