import { ArrowDown, ArrowUpRight } from "lucide-react";
import Split from "../components/Split";
import { profile } from "../data/content";
// import portrait from "../assets/khushal.webp";

// Depth sandwich: 3D canvas  →  huge name  →  portrait cut-out  →  UI.
export default function Hero() {
  return (
    <section className="scene hero" id="home" data-scene="">
      <Split as="h1" className="hero-name" text="KHUSHAL KAMBLE" intro />
{/* 
      <img
        className="hero-photo"
        src={portrait}
        width="1000"
        height="933"
        alt="Portrait of Khushal Kamble"
        fetchPriority="high"
        decoding="async"
      /> */}

      <div className="hero-top" data-intro-meta="">
        <span>Portfolio ’{profile.year.slice(2)}</span>
        <span>{profile.location}</span>
      </div>

      <div className="hero-main">
        <p className="hero-role" data-intro-meta="">Full-stack developer / digital builder</p>
        <Split as="p" className="hero-tagline" text="Building what’s next." intro />
        <p className="hero-lede" data-intro-meta="">
          I create thoughtful digital experiences by combining engineering, design and a curiosity for what’s possible.
        </p>
        <a className="link-arrow" href="#work" data-intro-meta="">
          Explore my work <ArrowUpRight size={16} />
        </a>
      </div>

      <div className="hero-bottom" data-intro-meta="">
        <span className="hero-scroll"><ArrowDown size={14} /> Scroll to explore</span>
        <span>{profile.coords}</span>
      </div>
    </section>
  );
}
