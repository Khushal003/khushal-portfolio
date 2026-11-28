import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import Split from "../components/Split";
import { profile } from "../data/content";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section className="scene contact" id="contact" data-scene="">
      <div className="contact-body">
        <Split as="p" text="Have something interesting in mind?" className="contact-kicker" />
        <Split text="Let’s make it happen." className="display contact-title" />
        <div className="contact-actions" data-fade="">
          <a className="mail-link" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="copy-btn" onClick={copy} aria-live="polite">
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-big" aria-hidden="true">Khushal Kamble</div>
        <div className="footer-row">
          <span>© {profile.year} Khushal Kamble</span>
          <span>{profile.location} · {profile.coords}</span>
          <nav aria-label="Social">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>
            <a href="#home">Back to top</a>
          </nav>
        </div>
      </footer>
    </section>
  );
}
