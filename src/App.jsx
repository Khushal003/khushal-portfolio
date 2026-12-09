import { useEffect, useRef } from "react";
import { initAnimations } from "./anim";
import { initCursor } from "./cursor";
import { skillIcons } from "./skillIcons";
import { profile, navLinks, rotorWords, skillGroups, services, projects, timeline, steps } from "./data";
import photo from "./assets/khushal.webp";

const shots = import.meta.glob("./assets/projects/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
const shotFor = (id) =>
  Object.entries(shots).find(([p]) => p.split("/").pop().replace(/\.[^.]+$/, "") === id)?.[1];

const allSkills = skillGroups.flatMap((g) => g.items);
const pad = (n) => String(n).padStart(2, "0");
const HUES = [265, 330, 170, 30, 200];

/** An empty box the 3D robot rolls to. Layout decides where he stands; `pose`, `face` and `say` decide how. */
function BotSlot({ pose, face, say, side, burst, className = "" }) {
  return (
    <div
      className={`bot-slot ${className}`}
      data-bot={pose}
      data-face={face}
      data-say={say}
      data-sayside={side}
      {...(burst ? { "data-burst": "" } : {})}
      aria-hidden="true"
    />
  );
}

function SkillCard({ name, group, index }) {
  const ic = skillIcons[name];
  return (
    <article className="scard" data-scard style={{ "--c": ic?.color || "#8b5cf6", "--i": index }}>
      <span className="scard__glow" aria-hidden="true" />
      <span className="scard__logo">
        {ic ? (
          <svg viewBox="0 0 24 24" role="img" aria-label={`${name} logo`}><path d={ic.d} /></svg>
        ) : (
          <b>{name.slice(0, 2)}</b>
        )}
      </span>
      <h4>{name}</h4>
      <span className="scard__tag">{group}</span>
    </article>
  );
}

export default function App() {
  const root = useRef(null);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stopAnim = initAnimations(root.current);
    const stopCursor = initCursor({ reduce });
    let stage = null, dead = false;
    // three.js is loaded on its own so the page is usable even if WebGL or the download fails
    import("./stage.js")
      .then((m) => { if (!dead) stage = m.createStage({ reduce }); })
      .catch((e) => console.warn("3D stage unavailable:", e));
    return () => { dead = true; stage?.destroy(); stopCursor(); stopAnim(); };
  }, []);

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
        <section className="hero" id="top" data-hero data-acc="#7cc4ff">
          <div className="aurora" data-aurora aria-hidden="true">
            <span className="blob b1" data-depth="1"><i /></span>
            <span className="blob b2" data-depth=".6"><i /></span>
            <span className="blob b3" data-depth="1.4"><i /></span>
            <span className="blob b4" data-depth="1.2"><i /></span>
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
            <BotSlot className="bot-slot--hero" pose="wave" face="-0.45" say="Hi! I’m Khushal’s robot. Scroll down and I’ll tag along 👇" side="-1" />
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
        <section className="sheet sheet--sun about" id="about" data-acc="#ff7a2f">
          <div className="wrap about__grid">
            <div className="about__pic" data-anim="clip-up" data-cursor="Hi 👋"><img src={photo} alt={profile.name} data-parallax /></div>
            <div className="about__col">
              <p className="eyebrow" data-anim="fade-up">About</p>
              <p className="about__big" data-words>
                I’m a full-stack developer from Nagpur who turns ideas into working products — MERN business apps, AI integrations and clean, usable interfaces. I care about tidy code, smooth motion and shipping things that actually work.
              </p>
              <dl className="facts">
                <div data-anim="fade-up"><dt>Based in</dt><dd>{profile.location}</dd></div>
                <div data-anim="fade-up"><dt>Now</dt><dd>NJ Soft Tech</dd></div>
                <div data-anim="fade-up"><dt>Degree</dt><dd>B.Tech, CSE</dd></div>
              </dl>
              <BotSlot className="bot-slot--about" pose="present" face="-0.3" say="He builds MERN apps and adds AI to real business tools." side="1" />
            </div>
          </div>
        </section>

        {/* ───────── Services (accordion) ───────── */}
        <section className="sheet sheet--ink services" id="services" data-acc="#ff4d8d">
          <div className="glow glow--pink" aria-hidden="true" /><div className="glow glow--violet" aria-hidden="true" />
          <div className="wrap services__grid">
            <div>
              <p className="eyebrow" data-anim="fade-up">What I do</p>
              <h2 className="h2" data-anim="lines">Pick your problem. I’ll build the whole stack.</h2>
              <div className="acc" data-acc-list>
                {services.map((s, i) => (
                  <div className="acc__row" key={s.title} data-anim="fade-up" style={{ "--rc": ["#ffc933", "#ff4d8d", "#19d3c5", "#8b5cf6"][i % 4] }}>
                    <button className="acc__btn" aria-expanded="false">
                      <span>{pad(i + 1)}</span><h3>{s.title}</h3><i aria-hidden="true" />
                    </button>
                    <div className="acc__body"><div><p>{s.text}</p></div></div>
                  </div>
                ))}
              </div>
            </div>
            <BotSlot className="bot-slot--services" pose="point" face="-0.4" say="Frontend, backend, AI, design — all covered." side="-1" />
          </div>
        </section>

        {/* ───────── Work (WebGL project stage) ───────── */}
        <section className="sheet sheet--dark stage" id="work" data-stage data-acc="#8b5cf6">
          <div className="giant" data-xscrub aria-hidden="true">SELECTED WORK ✦ SELECTED WORK ✦ SELECTED WORK ✦</div>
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
                <BotSlot className="bot-slot--work" pose="think" face="0.5" say="Real projects. Hover the pictures — they ripple!" side="1" />
              </aside>
              <div className="stage__shots">
                {projects.map((p, i) => {
                  const img = shotFor(p.id);
                  return (
                    <article className="shot" key={p.id} data-stage-shot data-hue={HUES[i % HUES.length]}>
                      <div
                        className="shot__vis"
                        data-gl
                        data-gl-src={img || ""}
                        data-gl-hue={HUES[i % HUES.length]}
                        data-gl-no={pad(i + 1)}
                        data-gl-label={p.tech}
                        data-cursor="View"
                        style={{ "--h": HUES[i % HUES.length] }}
                      >
                        {img ? <img src={img} alt={p.title} /> : (<><span>{pad(i + 1)}</span><b>{p.tech}</b></>)}
                      </div>
                      <div className="shot__meta" data-anim="fade-up">
                        <p className="eyebrow">{p.context}</p>
                        <h3>{p.title}</h3>
                        <p>{p.description}</p>
                        <span className="chip">{p.tech}</span>
                        {p.href && <a className="link" href={p.href} target="_blank" rel="noreferrer">View ↗</a>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Skills (logo cards) ───────── */}
        <section className="sheet sheet--mint skills" id="skills" data-acc="#19d3c5">
          <div className="giant giant--dark" data-xscrub="-1" aria-hidden="true">TOOLKIT ✦ TOOLKIT ✦ TOOLKIT ✦ TOOLKIT ✦</div>
          <div className="wrap">
            <div className="skills__head">
              <div>
                <p className="eyebrow">Skills</p>
                <h2 className="h2" data-anim="lines">Tools I build with.</h2>
                <p className="skills__lede" data-anim="fade-up">Hover a card — they tilt, glow and follow your cursor.</p>
              </div>
              <BotSlot className="bot-slot--skills" pose="cheer" face="-0.35" say="Tools of the trade. Tap a card and watch it tilt!" side="-1" />
            </div>
            {skillGroups.map((g, gi) => (
              <div className="sgroup" key={g.label} data-sgroup>
                <div className="sgroup__head" data-anim="fade-up">
                  <span>{pad(gi + 1)}</span>
                  <h3>{g.label}</h3>
                  <p>{g.tagline}</p>
                </div>
                <div className="sgrid">
                  {g.items.map((it, i) => <SkillCard key={it} name={it} group={g.label} index={i} />)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ───────── Stats ───────── */}
        <section className="sheet sheet--yellow stats" data-acc="#ff4d8d">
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
        <section className="sheet sheet--peach list" id="background" data-list data-acc="#ff7a2f">
          <div className="wrap">
            <div className="head-row">
              <div>
                <p className="eyebrow" data-anim="fade-up">Background</p>
                <h2 className="h2" data-anim="lines">Where I’ve worked and studied.</h2>
              </div>
              <BotSlot className="bot-slot--bg" pose="present" face="-0.35" say="From B.Tech to a full-time dev role." side="-1" />
            </div>
            <div className="list__rows">
              {timeline.map((t, i) => (
                <div className="row" key={t.title} data-row data-peek={t.text || t.place} data-anim="fade-up" style={{ "--rc": ["#ff7a2f", "#ff4d8d", "#8b5cf6"][i % 3] }}>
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
        <section className="sheet sheet--lilac process" data-steps data-acc="#8b5cf6">
          <div className="wrap">
            <div className="head-row">
              <div>
                <p className="eyebrow" data-anim="fade-up">Process</p>
                <h2 className="h2" data-anim="lines">From brief to live in four steps.</h2>
              </div>
              <BotSlot className="bot-slot--process" pose="point" face="-0.35" say="Four steps. Zero chaos." side="-1" />
            </div>
            <div className="process__line"><i data-line /></div>
            <div className="process__grid">
              {steps.map((s, i) => (
                <div className="step" key={s.title} data-step style={{ "--rc": ["#ff7a2f", "#ff4d8d", "#8b5cf6", "#19d3c5"][i % 4] }}>
                  <span>{pad(i + 1)}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Contact ───────── */}
        <section className="sheet sheet--ink contact" id="contact" data-acc="#ffc933">
          <div className="glow glow--yellow" aria-hidden="true" /><div className="glow glow--teal" aria-hidden="true" />
          <div className="wrap contact__grid">
            <div>
              <p className="eyebrow" data-anim="fade-up">Contact</p>
              <h2 className="h2 h2--xl" data-anim="lines">Let’s build something worth shipping.</h2>
              <a className="contact__mail" href={`mailto:${profile.email}`} data-anim="fade-up">{profile.email}</a>
              <div className="contact__row" data-anim="fade-up">
                <button className="btn" data-copy={profile.email}>Copy email</button>
                <a className="btn btn--ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
                <a className="btn btn--ghost" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              </div>
            </div>
            <BotSlot className="bot-slot--contact" pose="cheer" face="-0.3" say="Say hello! Click me for confetti 🎉" side="-1" burst />
          </div>
          <div className="wrap">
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
