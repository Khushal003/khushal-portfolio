// Paragraph whose words light up as you scroll past it.
export default function ScrubText({ text, className = "" }) {
  return (
    <p className={`scrub ${className}`} data-scrub="" aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span className="sw" aria-hidden="true" key={i}>{w} </span>
      ))}
    </p>
  );
}
