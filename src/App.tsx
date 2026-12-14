import { useState, useEffect, useRef } from "react";
import { Realm } from "./realm/Realm";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  PanelTop,
  Box,
  Menu,
  X,
  Github,
  Linkedin,
  Download,
  FileText,
  Search,
  Plus,
  ChevronRight,
} from "lucide-react";
import { profile as me, work, awards, lookup, type Project } from "./content";
import { Model } from "./Exhibit";
import { Demo } from "./Demo";

function Socials() {
  return (
    <div className="socials">
      <a href={me.github}>
        <Github size={19} />
        GitHub
        <ArrowUpRight />
      </a>
      <a href={me.linkedin}>
        <Linkedin size={18} />
        LinkedIn
        <ArrowUpRight />
      </a>
    </div>
  );
}
function Header({ path, project }: { path: string; project?: Project }) {
  const [menu, toggle] = useState(false),
    recruiter = path === "/recruiter";
  const modeLink = recruiter
    ? "/"
    : "/recruiter" + (project ? "#" + project.id : "");
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (menu) document.querySelector<HTMLAnchorElement>("#nav a")?.focus();
  }, [menu]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          btn.current?.focus();
        }
      }}
    >
      <div className="wrap nav">
        <a className="brand" href="/" aria-label="Shubham Garg home">
          <img src="/sg.svg" width="68" height="40" alt="" />
        </a>
        <nav
          aria-label="Main"
          id="nav"
          className={menu ? "show" : ""}
          onClick={() => toggle(false)}
        >
          <a href="/recruiter#work">Work</a>
          <a href="/recruiter#experience">Experience</a>
          <a href="/recruiter#about">About</a>
          <a className="small-contact" href="#contact">
            Contact
          </a>
        </nav>
        <div className="nav-right">
          <a className="mode" href={modeLink}>
            {recruiter ? <Box /> : <PanelTop />}
            {recruiter ? "The Realm" : "Recruiter view"}
          </a>
          <a className="contact-btn" href="#contact">
            Get in touch <ArrowUpRight />
          </a>
          <button
            ref={btn}
            className="hamburger interactive"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-controls="nav"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Skills() {
  const [skill, set] = useState("");
  const skills = [...new Set(work.flatMap((p) => p.skills))];
  return (
    <div id="skills">
      <h3>Skills in practice</h3>
      <div className="choices">
        {skills.map((s) => (
          <button
            key={s}
            aria-pressed={s === skill}
            onClick={() => set(skill === s ? "" : s)}
          >
            {s}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="skill-links">
        {skill ? (
          <>
            <strong>{skill}</strong>
            {work
              .filter((p) => p.skills.includes(skill))
              .map((p) => (
                <a key={p.id} href={p.path}>
                  {p.name} <ArrowUpRight />
                </a>
              ))}
          </>
        ) : (
          <span className="interactive">
            Select a technology to find the work behind it.
          </span>
        )}
      </div>
    </div>
  );
}
function Recruiter() {
  return (
    <div className="wrap overview compact">
      <div className="quick">
        <div className="kicker">Recruiter view</div>
        <h1>{me.name}</h1>
        <p>Software engineer · {me.intro}</p>
        <div className="inline">
          <a
            className="button primary"
            href="/Shubham-Garg-Resume.pdf"
            download
          >
            <Download />
            Download résumé
          </a>
          <Socials />
        </div>
        <div className="jump">
          {[
            "Work",
            "Experience",
            "Education",
            "Skills",
            "Awards",
            "Contact",
          ].map((n) => (
            <a key={n} href={"#" + n.toLowerCase()}>
              {n}
            </a>
          ))}
        </div>
      </div>
      <section id="work" className="block">
        <div className="section-title">
          <div className="kicker">01 / Projects</div>
          <h2>Selected work</h2>
        </div>
        {work
          .filter((p) => p.path.startsWith("/work/"))
          .map((p) => (
            <a key={p.id} className="work-row" id={p.id} href={p.path}>
              <div>
                <div className="micro">
                  {p.kind} / {p.year}
                </div>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
                <p>{p.contribution}</p>
                <div className="tags">{p.skills.slice(0, 4).join("  /  ")}</div>
              </div>
              <span className="circle">
                <ArrowUpRight />
              </span>
            </a>
          ))}
      </section>
      <section className="block split" id="experience">
        <div>
          <div className="kicker">02 / Experience</div>
          <h2>GydeXP</h2>
          <div className="micro">{me.dates}</div>
        </div>
        <div id="gydexp">
          <h3>{me.role}</h3>
          <p>{work[2].contribution}</p>
          <p>{work[2].decision}</p>
          <a className="textlink" href={work[2].path}>
            Explore both systems <ArrowUpRight />
          </a>
        </div>
      </section>
      <section id="about" className="block split">
        <div>
          <div className="kicker">03 / About</div>
          <h2>About me</h2>
        </div>
        <div>
          <p className="big">
            I’m interested in what happens between a request and a result. Which
            details should software remember? When should it ask a person for
            help?
          </p>
          <p>
            Those questions shaped my work on guest email at GydeXP. With
            DevSnap and LegalSetu, I worked on a related problem — getting
            details from a design or a document into a form someone else can
            use.
          </p>
          <div id="education">
            <h3>{me.education}</h3>
            <p>{me.period}</p>
          </div>
          <Skills />
          <a className="textlink" href={me.leetcode}>
            Competitive programming on LeetCode <ArrowUpRight />
          </a>
        </div>
      </section>
      <section className="block split" id="awards">
        <div>
          <div className="kicker">04 / Recognition</div>
          <h2>Milestones</h2>
        </div>
        <div>
          {awards.map((a) => (
            <details open key={a.name}>
              <summary>
                <span className="micro">{a.year}</span>
                <strong>{a.name}</strong>
                <Plus />
              </summary>
              <p>
                <b>{a.place}</b>
                <br />
                {a.desc}
              </p>
              {a.url && (
                <a className="textlink" href={a.url}>
                  Award details <ArrowUpRight />
                </a>
              )}
            </details>
          ))}
        </div>
      </section>
      <Questions />
    </div>
  );
}
function Questions() {
  const [q, set] = useState("");
  const answer = lookup(q);
  return (
    <section className="block split interactive">
      <div>
        <div className="kicker">05 / Quick answers</div>
        <h2>Find a detail</h2>
      </div>
      <div>
        <label className="search">
          <Search />
          <input
            aria-label="Search portfolio facts"
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="Try “What did you build at GydeXP?”"
            maxLength={180}
          />
        </label>
        <div className="choices">
          {["Internship", "Skills", "Hackathons", "Projects"].map((s) => (
            <button key={s} onClick={() => set(s)}>
              {s}
            </button>
          ))}
        </div>
        <div role="status">
          {q.trim() ? (
            answer ? (
              <>
                <p>{answer.text}</p>
                <a className="textlink" href={answer.url}>
                  {answer.title}
                  <ArrowUpRight />
                </a>
              </>
            ) : (
              <p>
                I couldn’t match that to a portfolio entry.{" "}
                <a href="#contact">Get in touch</a>
              </p>
            )
          ) : (
            <p>
              Search the facts on this site. Your query stays in this browser.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
function Case({ p }: { p: Project }) {
  const n = work.indexOf(p),
    next = work[(n + 1) % work.length];
  const [step, set] = useState(0);
  useEffect(() => {
    const change = () => {
      const i = p.steps.findIndex(
        (_, j) => location.hash === "#step-" + (j + 1),
      );
      if (i >= 0) set(i);
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [p]);
  return (
    <article className="wrap case">
      <a className="back" href={"/recruiter#" + p.id}>
        {p.id === "gydexp" ? "Experience" : "Work"} <ChevronRight size={15} />{" "}
        {p.name}
      </a>
      <section className="case-head">
        <div>
          <div className="kicker">
            {p.kind} / {p.year}
          </div>
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          <p>{p.summary}</p>
          <div className="inline">
            {p.links.map(([l, url]) => (
              <a className="textlink" key={l} href={url}>
                {l}
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
        <Model
          index={n}
          choose={(i) => {
            location.hash = "step-" + (i + 1);
            set(i);
          }}
        />
        <a className="button primary interactive try" href="#demo">
          Try the demo <ArrowDown />
        </a>
      </section>
      <section className="block split">
        <div>
          <div className="kicker">{n === 2 ? me.dates : "Team project"}</div>
          <h2>My role</h2>
        </div>
        <div>
          <p className="big">{p.contribution}</p>
          <p>{p.outcome}</p>
          <div className="tags">{p.skills.join("  /  ")}</div>
        </div>
      </section>
      <section className="block split">
        <div>
          <div className="kicker">Architecture</div>
          <h2>How it works</h2>
        </div>
        <div>
          <p>{p.problem}</p>
          <p>{p.decision}</p>
          {n === 2 && (
            <>
              <h3>Property management</h3>
              <p>
                I used Node.js, TypeScript, Sequelize and PostgreSQL to separate
                property workflows by role. Socket.IO handled live updates. The
                system connected Azure Blob Storage, Twilio WhatsApp, Nodemailer
                and Razorpay.
              </p>
            </>
          )}
          <small>
            {n === 2
              ? "Conceptual illustration using fictional data."
              : "Illustrative workflow based on the project."}
          </small>
        </div>
      </section>
      <div className="steps">
        {p.steps.map((s, j) => (
          <a
            aria-current={step === j ? "step" : undefined}
            id={"step-" + (j + 1)}
            key={s}
            href={"#step-" + (j + 1)}
            onClick={() => set(j)}
          >
            <div className="micro">0{j + 1} / 03</div>
            <h3>{s}</h3>
            <p>{p.detail[j]}</p>
          </a>
        ))}
      </div>
      <Demo key={p.id} id={p.id} />
      <a className="next block" href={next.path}>
        Next · {next.name}
        <ArrowRight />
      </a>
    </article>
  );
}
function Resume() {
  return (
    <article className="resume wrap">
      <div className="inline">
        <h1>{me.name}</h1>
        <a className="button primary" href="/Shubham-Garg-Resume.pdf" download>
          <Download />
          Download PDF
        </a>
      </div>
      <Socials />
      <p>
        Software engineer · {me.education} · {me.period}
      </p>
      <h2 id="experience">Experience</h2>
      <h3>
        {me.company} · {me.role} · {me.dates}
      </h3>
      <p>{work[2].contribution}</p>
      <p>{work[2].decision}</p>
      <p>
        Built tenant-aware reservation, payment and communication services with
        TypeScript, Express, Sequelize, PostgreSQL and Socket.IO.
      </p>
      <h2>Selected projects</h2>
      {work.slice(0, 2).map((p) => (
        <div key={p.id}>
          <h3>
            <a href={p.links[0][1]}>{p.name} ↗</a> · {p.kind}
          </h3>
          <p>
            {p.summary} {p.contribution}
          </p>
        </div>
      ))}
      <h2>Recognition</h2>
      {awards.map((a) => (
        <p key={a.name}>
          <strong>
            {a.year} · {a.name}
          </strong>{" "}
          — {a.place}
        </p>
      ))}
      <h2>Technical skills</h2>
      <p>
        Java, JavaScript, TypeScript, SQL, React, Next.js, Node.js, Express,
        PostgreSQL, MySQL, MongoDB, Redis, Socket.IO, Azure, Firebase, AWS S3,
        Git
      </p>
    </article>
  );
}
export function App({ path }: { path: string }) {
  if (path === "/") return <Realm />;
  const p = work.find((a) => a.path === path);
  const page =
    path === "/recruiter" ? (
      <Recruiter />
    ) : p ? (
      <Case p={p} />
    ) : path === "/resume" ? (
      <Resume />
    ) : (
      <div className="wrap quick">
        <h1>Page not found</h1>
        <a href="/recruiter">Back to recruiter view</a>
      </div>
    );
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header path={path} project={p} />
      <main id="main">{page}</main>
      <footer id="contact">
        <div className="wrap">
          <div className="kicker">Contact</div>
          <h2>
            <a href={me.linkedin}>
              Get in touch <ArrowUpRight />
            </a>
          </h2>
          <div className="inline">
            <Socials />
            <a href="/resume">
              Résumé <FileText size={16} />
            </a>
            <a className="top" href="#main">
              Back to top <ArrowUp size={16} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
