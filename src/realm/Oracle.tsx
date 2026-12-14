import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { lookup, background } from "../content";
import { atlas } from "./atlas";

export function readArchive(question: string) {
  const q = question.toLowerCase();
  const normalized = q
    .replace(/gyde xp/g, "gydexp")
    .replace(/dev snap/g, "devsnap")
    .replace(/legal setu/g, "legalsetu");
  if (
    /\b(hack.?a.?tone|codeblooded|code.?clash|algo.?verse|summer|series|[3] hackathons|three hackathons|ideathon|bharatveer|raahi|internship|intern|experience|gydexp|pms|email|crm|rag|devcomm|dhirah|jwt|razorpay|patchwitness|staywild|smartdialer|tarkskript)\b/.test(
      normalized,
    )
  )
    return lookup(normalized);
  if (/\b(linkedin|contact|reach|connect|résumé|resume|cv)\b/.test(q))
    return {
      title: "Contact",
      text: "Shubham’s GitHub, LinkedIn and résumé are collected on the recruiter page.",
      url: "/recruiter",
    };
  if (/\b(who is shubham|about shubham|introduce|background)\b/.test(q))
    return {
      title: "Shubham Garg",
      text: background,
      url: "/recruiter",
    };
  if (/\b(hunar\s*setu|workshop|vocational|vosk|fastapi)\b/.test(q)) {
    const h = atlas[0].items[2];
    return { title: h.name, text: h.description + " " + h.more, url: h.source };
  }
  const skill = atlas[3].items.find((e) => q.includes(e.name.toLowerCase()));
  if (skill && !/\b(awards?|hackathons?|projects?)\b/.test(q))
    return {
      title: skill.heading,
      text: skill.description,
      url: skill.route ?? skill.source,
    };
  const award = atlas[1].items.find((_, i) =>
    [/adobe|devsnap/, /summer/, /industrial|ideathon|bharatveer/][i].test(q),
  );
  if (award && /win|won|prize|award|victor|place|hackathon|ideathon/.test(q))
    return {
      title: award.name,
      text: award.description + " · " + award.heading + ". " + award.more,
      url: award.source || "/recruiter#awards",
    };
  const hit = lookup(
    q
      .replace(/gyde xp/g, "gydexp")
      .replace(/dev snap/g, "devsnap")
      .replace(/legal setu/g, "legalsetu")
      .replace(/experience|employment/g, "internship"),
  );
  if (hit?.title === "Selected work")
    return {
      title: hit.title,
      text: "DevSnap turns design layers into reusable styles. LegalSetu helps people read and fill legal documents. Other projects cover workshop training, trip planning and reproducible tests for AI coding agents.",
      url: "/recruiter#work",
    };
  return hit;
}
export function Oracle({ chime }: { chime: () => void }) {
  const [text, write] = useState(""),
    [query, ask] = useState("");
  const answer = query ? readArchive(query) : null;
  function submit(value: string) {
    write(value);
    ask(value.trim());
    chime();
  }
  return (
    <div className="oracle">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <label htmlFor="query">Ask about Shubham</label>
        <div>
          <input
            id="query"
            autoComplete="off"
            value={text}
            onChange={(e) => write(e.target.value)}
            maxLength={150}
            placeholder="What did he build at GydeXP?"
            required
          />
          <button aria-label="Ask" type="submit">
            <ArrowRight />
          </button>
        </div>
      </form>
      <div role="status">
        {query ? (
          answer ? (
            <>
              <h3>{answer.title}</h3>
              <p>{answer.text}</p>
              <a className="trace" href={answer.url}>
                View source <ArrowUpRight size={15} />
              </a>
            </>
          ) : (
            <p>
              I couldn’t find that in this portfolio. Try a project, skill or
              award.
            </p>
          )
        ) : (
          <p>
            Explore the projects, skills and awards recorded in this portfolio.
          </p>
        )}
      </div>
      <div className="ask-shortcuts">
        {["Summer 2025", "GitHub", "Awards", "Internship"].map((q) => (
          <button key={q} onClick={() => submit(q)}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
