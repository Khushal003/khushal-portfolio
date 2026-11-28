import { useEffect, useState } from "react";

const QUERIES = {
  isMobile: "(max-width: 767px)",
  isTablet: "(min-width: 768px) and (max-width: 1099px)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(pointer: fine)",
};

const read = () =>
  Object.fromEntries(
    Object.entries(QUERIES).map(([key, q]) => [key, window.matchMedia(q).matches])
  );

export default function useResponsive() {
  const [state, setState] = useState(read);

  useEffect(() => {
    const lists = Object.values(QUERIES).map((q) => window.matchMedia(q));
    const update = () => setState(read());
    lists.forEach((l) => l.addEventListener("change", update));
    return () => lists.forEach((l) => l.removeEventListener("change", update));
  }, []);

  return state;
}
