import { ArrowUpRight } from "lucide-react";

// Any image dropped into src/assets/projects/ named <project-id>.(jpg|png|webp)
// is picked up automatically — no code change needed.
const images = import.meta.glob("../assets/projects/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
});

const findImage = (id) =>
  Object.entries(images).find(([path]) => path.split("/").pop().split(".")[0] === id)?.[1];

export default function ProjectCard({ project, index }) {
  const src = findImage(project.id);
  const number = String(index + 1).padStart(2, "0");

  return (
    <article className="card" data-card="">
      <div className="card-media" data-cursor="view">
        {src ? (
          <img src={src} alt={`${project.title} preview`} loading="lazy" decoding="async" />
        ) : (
          <div className="card-slot" role="img" aria-label={`${project.title} preview placeholder`}>
            <span className="slot-file">src/assets/projects/{project.id}.jpg</span>
          </div>
        )}
      </div>

      <div className="card-copy">
        <div className="card-meta">
          <span className="card-number">{number}</span>
          <span>{project.tech}</span>
        </div>
        <h3>{project.title}</h3>
        <p className="card-context">{project.context}</p>
        <p>{project.description}</p>
        {project.href ? (
          <a className="link-arrow" href={project.href} target="_blank" rel="noreferrer">
            View project <ArrowUpRight size={16} />
          </a>
        ) : (
          <span className="card-private">Private — walkthrough on request</span>
        )}
      </div>
    </article>
  );
}
