import { useLayoutEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Experience from "./scenes/Experience";
import Navigation from "./components/Navigation";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Projects from "./sections/Projects";
import Background from "./sections/Experience";
import Contact from "./sections/Contact";
import Marquee from "./components/Marquee";
import CustomCursor from "./components/CustomCursor";
import useTheme from "./hooks/useTheme";
import useResponsive from "./hooks/useResponsive";
import { createScrollAnimations } from "./animations/scrollAnimations";

export default function App() {
  const story = useRef(null);
  const { isMobile, reducedMotion, finePointer } = useResponsive();
  const { theme, toggle } = useTheme();

  // Build all scroll animations once; revert on unmount (StrictMode-safe).
  useLayoutEffect(() => {
    const mm = createScrollAnimations(story.current);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return (
    <>
      <Experience isMobile={isMobile} reducedMotion={reducedMotion} finePointer={finePointer} />
      <div className="vignette" aria-hidden="true" />
      <div className="rail" aria-hidden="true"><span className="rail-fill" /></div>
      {finePointer && <CustomCursor />}
      <Navigation theme={theme} onToggleTheme={toggle} />
      <main className="story" ref={story}>
        <Hero />
        <About />
        <Skills />
        <Marquee />
        <Projects />
        <Background />
        <Contact />
      </main>
    </>
  );
}
