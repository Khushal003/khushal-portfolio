import Split from "../components/Split";
import ProjectCard from "../components/ProjectCard";
import { projects, profile } from "../data/content";

export default function Projects() {
  return (
    <section className="scene projects" id="work" data-scene="">
      <header className="projects-head">
        <Split text="Selected work" className="display" />
        <a className="link-arrow" href={profile.github} target="_blank" rel="noreferrer" data-fade="">
          More on GitHub
        </a>
      </header>
      <div className="card-grid">
        {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
      </div>
    </section>
  );
}
