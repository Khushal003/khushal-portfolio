import Split from "../components/Split";
import { timeline } from "../data/content";

export default function Experience() {
  return (
    <section className="scene scene-left background" id="background" data-scene="">
      <div className="scene-body">
        <Split text="Where I’ve learned and built." className="display" />
        <ol className="timeline" data-fade="">
          {timeline.map((t) => (
            <li key={t.title}>
              <span className="tl-when">{t.when}</span>
              <div>
                <h3>{t.title}</h3>
                <p className="tl-place">{t.place}</p>
                {t.text && <p>{t.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
