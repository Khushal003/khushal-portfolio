import Split from "../components/Split";
import { skillGroups } from "../data/content";

export default function Skills() {
  return (
    <section className="scene scene-right skills" id="skills" data-scene="">
      <div className="scene-body">
        <Split text="Creative engineering, end to end." className="display" />
        <div className="skill-groups" data-fade="">
          {skillGroups.map((g) => (
            <div className="skill-group" key={g.label}>
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
