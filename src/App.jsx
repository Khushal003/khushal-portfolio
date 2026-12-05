import { useEffect, useRef } from "react";
import { initAnimations } from "./anim";
import { profile, navLinks, rotorWords, skillGroups, services, projects, timeline, steps } from "./data";
import photo from "./assets/khushal.webp";

const shots = import.meta.glob("./assets/projects/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
const shotFor = (id) =>
  Object.entries(shots).find(([p]) => p.split("/").pop().replace(/\.[^.]+$/, "") === id)?.[1];

const allSkills = skillGroups.flatMap((g) => g.items);
const pad = (n) => String(n).padStart(2, "0");

export default function App() {
  const root = useRef(null);
  useEffect(() => initAnimations(root.current), []);

  return (
    <div ref={root}>
      {/* ───────── Loader ───────── */}
      <div className="loader" data-loader>
        <span className="loader__name">{profile.name}</span>
        <div className="loader__bar"><i data-fill /></div>
        <span className="loader__pct"><b data-pct>0</b>%</span>
      </div>
      <div className="progress" aria-hidden="true"><i data-progress /></div>

      {/* ───────── Header + menu ───────── */}
      <header className="header" data-header>
        <a href="#top" className="header__logo" aria-label="Back to top">{profile.name}</a>
        <a href="#contact" className="header__cta">Let’s talk</a>
        <button className="burger" data-menu-toggle aria-expanded="false" aria-label="Open menu"><i /><i /></button>
      </header>
      <nav className="menu" data-menu aria-label="Main">
        {navLinks.map((l, i) => (
          <a key={l.id} href={`#${l.id}`} style={{ "--i": i }}><span>{pad(i + 1)}</span>{l.label}</a>
        ))}
        <p className="menu__foot">{profile.email}</p>
      </nav>

      <main>
        {/* ───────── Hero ───────── */}
        <section className="hero" id="top" data-hero>
          <div className="aurora" data-aurora aria-hidden="true">
            <span className="blob b1" data-depth="1"><i /></span>
            <span className="blob b2" data-depth=".6"><i /></span>
            <span className="blob b3" data-depth="1.4"><i /></span>
          </div>
          <div className="wrap hero__grid">
            <div className="hero__text" data-col="-8">
              <p className="eyebrow" data-hero-in="fade">{profile.role} · {profile.location}</p>
              <h1 data-anim="lines" data-hero-in="lines">Building fast, clean web apps — from first sketch to live.</h1>
              <p className="hero__rot" data-hero-in="fade">
                Currently working with{" "}
                <span className="rotor" data-rotor>
                  <span className="rotor__track">
                    {[...rotorWords, rotorWords[0]].map((w, i) => <span key={i}>{w}</span>)}
                  </span>
                </span>
              </p>
              <div className="hero__cta" data-hero-in="fade">
                <a className="btn" href="#work">See my work</a>
                <a className="btn btn--ghost" href="#contact">Get in touch</a>
              </div>
            </div>
          </div>
          <div className="wrap hero__foot" data-hero-in="fade">
            <span>Scroll ↓</span>
            <span>Nagpur · <b data-time>--:--</b> IST</span>
          </div>
        </section>

        {/* ───────── Marquee ───────── */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee__track" data-marquee>
            {[0, 1].map((k) => (
              <div className="marquee__set" key={k}>
                {allSkills.map((s) => <span key={s + k}>{s}<i>✦</i></span>)}
              </div>
            ))}
          </div>
        </div>

        {/* ───────── About ───────── */}
        <section className="sheet sheet--paper about" id="about">
          <div className="wrap about__grid">
            <div className="about__pic" data-anim="clip-up"><img src={photo} alt={profile.name} /></div>
            <div>
              <p className="eyebrow" data-anim="fade-up">About</p>
              <p className="about__big" data-words>
                I’m a full-stack developer from Nagpur who turns ideas into working products — MERN business apps, AI integrations and clean, usable interfaces. I care about tidy code, smooth motion and shipping things that actually work.
              </p>
              <dl className="facts">
                <div data-anim="fade-up"><dt>Based in</dt><dd>{profile.location}</dd></div>
                <div data-anim="fade-up"><dt>Now</dt><dd>NJ Soft Tech</dd></div>
                <div data-anim="fade-up"><dt>Degree</dt><dd>B.Tech, CSE</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* ───────── Services (accordion) ───────── */}
        <section className="sheet sheet--dark" id="services">
          <div className="wrap">
            <p className="eyebrow" data-anim="fade-up">What I do</p>
            <h2 className="h2" data-anim="lines">Pick your problem. I’ll build the whole stack.</h2>
            <div className="acc" data-acc>
              {services.map((s, i) => (
                <div className="acc__row" key={s.title} data-anim="fade-up">
                  <button className="acc__btn" aria-expanded="false">
                    <span>{pad(i + 1)}</span><h3>{s.title}</h3><i aria-hidden="true" />
                  </button>
                  <div className="acc__body"><div><p>{s.text}</p></div></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Skills (3D drum) ───────── */}
        <section className="sheet sheet--paper drum" id="skills" data-drum>
          <div className="drum__in wrap">
            <div className="drum__left">
              <p className="eyebrow">Skills</p>
              <h2 className="h2" data-anim="lines">Tools I build with.</h2>
              <ol className="drum__nav">
                {skillGroups.map((g, i) => <li key={g.label} data-drum-nav><span>{pad(i + 1)}</span>{g.label}</li>)}
              </ol>
            </div>
            <div className="drum__stage">
              <div className="drum__wheel" data-wheel>
                {skillGroups.map((g, i) => (
                  <div className="drum__panel" key={g.label} data-panel>
                    <p className="eyebrow">{pad(i + 1)} / {pad(skillGroups.length)}</p>
                    <h3>{g.label}</h3>
                    <p className="drum__tag">{g.tagline}</p>
                    <ul>{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Work (pinned stage) ───────── */}
        <section className="sheet sheet--dark stage" id="work" data-stage>
          <div className="wrap">
            <p className="eyebrow" data-anim="fade-up">Selected work</p>
            <h2 className="h2" data-anim="lines">Projects, built end to end.</h2>
            <div className="stage__grid">
              <aside className="stage__side">
                <div className="stage__no" data-stage-no>01</div>
                <ol className="stage__list">
                  {projects.map((p, i) => <li key={p.id} data-stage-item><span>{pad(i + 1)}</span>{p.title}</li>)}
                </ol>
                <div className="stage__ticks">{projects.map((p) => <i key={p.id} />)}</div>
              </aside>
              <div className="stage__shots">
                {projects.map((p, i) => {
                  const img = shotFor(p.id);
                  return (
                    <article className="shot" key={p.id} data-stage-shot>
                      <div className="shot__vis" data-anim="clip-up" style={{ "--h": 215 + i * 22 }}>
                        {img ? <img src={img} alt={p.title} /> : (<><span>{pad(i + 1)}</span><b>{p.tech}</b></>)}
                      </div>
                      <div className="shot__meta" data-anim="fade-up">
                        <p className="eyebrow">{p.context}</p>
                        <h3>{p.title}</h3>
                        <p>{p.description}</p>
                        {p.href && <a className="link" href={p.href} target="_blank" rel="noreferrer">View ↗</a>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Stats ───────── */}
        <section className="sheet sheet--white stats">
          <div className="wrap stats__grid">
            {[
              [projects.length, "Projects built"],
              [allSkills.length, "Technologies"],
              [2, "Teams worked with"],
            ].map(([n, l]) => (
              <div key={l} data-anim="fade-up">
                <b data-count={n}>0</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ───────── Background (hover-peek list) ───────── */}
        <section className="sheet sheet--paper list" id="background" data-list>
          <div className="wrap">
            <p className="eyebrow" data-anim="fade-up">Background</p>
            <h2 className="h2" data-anim="lines">Where I’ve worked and studied.</h2>
            <div className="list__rows">
              {timeline.map((t) => (
                <div className="row" key={t.title} data-row data-peek={t.text || t.place} data-anim="fade-up">
                  <span className="row__when">{t.when}</span>
                  <h3>{t.title}</h3>
                  <span className="row__place">{t.place}</span>
                  {t.text && <p className="row__text">{t.text}</p>}
                </div>
              ))}
            </div>
          </div>
          <div className="peek" data-peek-card aria-hidden="true" />
        </section>

        {/* ───────── Process ───────── */}
        <section className="sheet sheet--stone process" data-steps>
          <div className="wrap">
            <p className="eyebrow" data-anim="fade-up">Process</p>
            <h2 className="h2" data-anim="lines">From brief to live in four steps.</h2>
            <div className="process__line"><i data-line /></div>
            <div className="process__grid">
              {steps.map((s, i) => (
                <div className="step" key={s.title} data-step>
                  <span>{pad(i + 1)}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Contact ───────── */}
        <section className="sheet sheet--dark contact" id="contact">
          <div className="wrap">
            <p className="eyebrow" data-anim="fade-up">Contact</p>
            <h2 className="h2 h2--xl" data-anim="lines">Let’s build something worth shipping.</h2>
            <a className="contact__mail" href={`mailto:${profile.email}`} data-anim="fade-up">{profile.email}</a>
            <div className="contact__row" data-anim="fade-up">
              <button className="btn" data-copy={profile.email}>Copy email</button>
              <a className="btn btn--ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="btn btn--ghost" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <footer className="foot">
              <span>© {profile.year} {profile.name}</span>
              <span>{profile.location} · {profile.coords}</span>
              <a href="#top">Back to top ↑</a>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
