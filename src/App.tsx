import { useState, useEffect, useRef } from "react";
import { System } from "./system/System";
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
  ChevronRight,
} from "lucide-react";
import { Achievements } from "./Achievements";
import {
  profile as me,
  work,
  awards,
  lookup,
  type Project,
  builds,
  background,
} from "./content";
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
            {recruiter ? "The System" : "Recruiter view"}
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
  const sources = [
    ...work,
    ...builds.map((b) => ({ ...b, path: b.url, id: b.name })),
  ];
  const skills = [...new Set(sources.flatMap((p) => p.skills))];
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
            {sources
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
            "GitHub",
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
                  {p.id === "gydexp"
                    ? me.role + " · " + me.dates
                    : p.kind + " / " + p.year}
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
      <section className="block split" id="github">
        <div>
          <div className="kicker">Public repositories</div>
          <h2>On GitHub</h2>
          <a className="textlink" href={me.github + "?tab=repositories"}>
            All repositories <ArrowUpRight />
          </a>
        </div>
        <div>
          {builds.map((b) => (
            <article key={b.repo} className="project-note">
              <div className="micro">{b.tag}</div>
              <h3>
                <a href={b.url}>
                  {b.name} <ArrowUpRight size={20} />
                </a>
              </h3>
              <p>{b.summary}</p>
              <div className="tags">{b.skills.join(" / ")}</div>
            </article>
          ))}
        </div>
      </section>
      <section className="block split" id="experience">
        <div>
          <div className="kicker">02 / Experience</div>
          <h2>GydeXP</h2>
          <div className="micro">{me.dates}</div>
        </div>
        <div id="gydexp">
          <h3>Software Development Engineer Intern</h3>
          <h4>Hotel email agent</h4>
          <p>{work[2].contribution}</p>
          <p>{work[2].decision}</p>
          <h4>Property management platform</h4>
          <p>{work[2].outcome}</p>
          <p>
            I integrated Razorpay for payments, Socket.IO for live updates,
            Twilio WhatsApp and Nodemailer for messages, and Azure Blob Storage
            for files.
          </p>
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
          <p className="big">{background}</p>
          <p>
            In July 2025, GydeXP founder Aakarshan Saxena mentored our team at
            Hack-A-Tone as we built a voice-first tool for legal assistance. The
            following month I joined GydeXP as an SDE intern.
          </p>
          <p>
            At NSUT, my activities include DevComm and Dhirah, the campus
            spiritual society. I speak Hindi and English and know elementary
            French.
          </p>
          <a className="textlink" href={me.linkedin}>
            LinkedIn profile <ArrowUpRight />
          </a>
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
      <Achievements />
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
          {n === 2 && <h3 id="email">01 · Hotel email agent</h3>}
          <p>{p.problem}</p>
          <p>{p.decision}</p>
          {n === 2 && (
            <>
              <p>
                The LLM could draft a reply using those details, qualify a lead
                or prepare a follow-up. When the evidence was insufficient, the
                agent sent the thread to staff. Try removing the date in the
                example below to see why.
              </p>
              <h3 id="property">02 · Multi-tenant property management</h3>
              <p>
                The same reservation looks different to a guest, a front desk
                employee and a hotel chain. I built backend services for each
                role, with JWT-based authorization limiting which property’s
                records and actions were available.
              </p>
              <p>
                I connected reservation and payment workflows to Razorpay and
                used Socket.IO to deliver changes in real time. I integrated
                Twilio WhatsApp and Nodemailer for guest messages and Azure Blob
                Storage for files.
              </p>
              <p>
                In the booking example, a guest can view two stays. A staff
                member can send a payment reminder for one hotel and cannot open
                the other hotel’s reservation.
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
      <div className="resume-links">
        <Socials />
        <a href={me.leetcode}>LeetCode ↗</a>
      </div>
      <p>
        {me.education}
        <br />
        {me.period}
      </p>
      <h2 id="experience">Experience</h2>
      <h3>
        {me.company} · {me.role} · {me.dates}
      </h3>
      <p>
        <strong>AI email agent.</strong> Built a reservation and guest-service
        pipeline with Redis thread memory, retrieval-augmented generation and
        PMS/CRM APIs. Automated lead qualification, response drafting and
        follow-ups, routing uncertain requests to staff.
      </p>
      <p>
        <strong>Multi-tenant property management.</strong> Designed role-based
        services for guests, staff, hotels and chains using Node.js, TypeScript,
        Express, Sequelize and PostgreSQL. Integrated JWT authorization,
        Razorpay payments, Socket.IO updates, Twilio WhatsApp, Nodemailer and
        Azure Blob Storage.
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
      <h3>
        <a href={builds[0].url}>PatchWitness ↗</a> · AI evaluation
      </h3>
      <p>
        Team Maggi’s Innodata AI Hackathon project turns the Python library
        Click into five coding tasks with reference patches and replayable
        failures.
      </p>
      <h3>
        <a href={builds[1].url}>HunarSetu ↗</a> · Workshop training
      </h3>
      <p>
        Voice-guided lessons in Hindi and Indian English use FastAPI and
        WebSockets. Workers can resume at the last confirmed task even if they
        listened ahead.
      </p>
      <h2>Recognition</h2>
      <p>
        <strong>2026 · Adobe Express.</strong> {awards[0].place} for DevSnap at
        NSUT.
      </p>
      <p>
        <strong>2025 · Summer hackathons.</strong> Special jury award at
        CodeClash 2.0, fifth at AlgoVerse and first at Hack-A-Tone with GydeXP
        and ARIES, IIT Delhi.
      </p>
      <p>
        <strong>2025 · Industrial Ideathon.</strong> Team BharatVeer placed
        third in Problem Statement 1 with Raahi, a freight pooling platform.
      </p>
      <h2>Technical skills</h2>
      <p>
        Java, Python, JavaScript, TypeScript, SQL, React, Next.js, Node.js,
        Express, PostgreSQL, MySQL, MongoDB, Redis, Socket.IO, Azure, Firebase,
        AWS S3, Git
      </p>
    </article>
  );
}
export function App({ path }: { path: string }) {
  if (path === "/") return <System />;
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
