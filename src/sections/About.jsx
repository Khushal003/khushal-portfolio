import Split from "../components/Split";
import ScrubText from "../components/ScrubText";

export default function About() {
  return (
    <section className="scene scene-left about" id="about" data-scene="">
      <svg className="about-loop" viewBox="0 0 600 600" fill="none" aria-hidden="true">
        <path
          pathLength="1"
          d="M70 430 C 40 140, 500 40, 540 250 S 380 570, 250 440 S 170 170, 350 190 S 540 420, 430 530"
        />
      </svg>
      <div className="scene-body">
        <Split text="Turning complex ideas into simple experiences." className="display" />
        <ScrubText
          className="lede"
          text="I’m a full-stack developer interested in building useful, reliable and engaging web applications. I enjoy working across the stack, from interface development to backend logic and APIs."
        />
      </div>
    </section>
  );
}
