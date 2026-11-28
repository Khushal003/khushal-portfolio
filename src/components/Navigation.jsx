import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { navLinks, profile } from "../data/content";

export default function Navigation({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* The header blends with whatever is behind it, so it stays readable on dark, light and the inverted work panel. */}
      <header className="nav">
        <a className="nav-brand" href="#home" aria-label="Back to top" onClick={() => setOpen(false)}>
          KK<span>.</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {navLinks.map((l) => (
            <a key={l.id} href={`#${l.id}`} data-nav={l.id}>{l.label}</a>
          ))}
        </nav>

        <div className="nav-actions">
          <span className="nav-status"><span className="status-dot" />Open to interesting work</span>
          <button
            className="pill pill-icon"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <a className="pill pill-solid nav-talk" href={`mailto:${profile.email}`}>Let’s talk</a>
          <button
            className="pill nav-menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`}>
        {navLinks.map((l) => (
          <a key={l.id} href={`#${l.id}`} data-nav={l.id} onClick={() => setOpen(false)}>{l.label}</a>
        ))}
        <a href={`mailto:${profile.email}`} className="mobile-menu-mail">{profile.email}</a>
      </div>
    </>
  );
}
