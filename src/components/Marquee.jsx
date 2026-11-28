import { skillGroups } from "../data/content";

const all = skillGroups.flatMap((g) => g.items);

function Row({ items, dir, outline }) {
  const loop = [...items, ...items, ...items];
  return (
    <div className={`marquee-row ${outline ? "is-outline" : ""}`} data-marquee={dir}>
      {loop.map((s, i) => (
        <span key={i}>{s}<i /></span>
      ))}
    </div>
  );
}

// Decorative: two rows of skills sliding in opposite directions with scroll.
export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <Row items={all} dir={-1} />
      <Row items={[...all].reverse()} dir={1} outline />
    </div>
  );
}
