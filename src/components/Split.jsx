// Splits text into words wrapped in a mask so GSAP can reveal them.
export default function Split({ as: Tag = "h2", text, className = "", intro = false }) {
  const words = text.split(" ");
  return (
    <Tag className={`split ${className}`} data-split="" {...(intro ? { "data-intro": "" } : {})} aria-label={text}>
      {words.map((w, i) => (
        <span className="word" aria-hidden="true" key={i}>
          <span className="word-in">{w}</span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
