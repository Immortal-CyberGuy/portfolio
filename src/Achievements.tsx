import { ArrowUpRight } from "lucide-react";
import { awards, summer, summerLink } from "./content";

function Award({
  award,
  source,
}: {
  award: (typeof awards)[number];
  source: string;
}) {
  return (
    <div>
      <div className="micro">{award.year}</div>
      <h3>{award.name.split(" · ")[0]}</h3>
      <strong>{award.place}</strong>
      <p>{award.desc}</p>
      <a className="textlink" href={award.url}>
        {source} <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  );
}

export function Achievements() {
  return (
    <section className="block" id="awards" aria-labelledby="awards-title">
      <div className="split">
        <div>
          <div className="kicker">04 / Recognition</div>
          <h2 id="awards-title">Milestones</h2>
        </div>
        <Award award={awards[0]} source="Read Adobe’s recap" />
      </div>

      <article className="split">
        <Award award={awards[2]} source="My Ideathon post" />
        <div className="event-photos">
          <figure>
            <img
              src="/events/bharatveer.jpg"
              width="800"
              height="600"
              loading="lazy"
              alt="Four teammates behind a row of laptops showing their freight platform."
            />
            <figcaption>
              Team BharatVeer at our Raahi demo table. Tanisha Kundra joined
              Ansh, Srishti and me for this project.
            </figcaption>
          </figure>
          <figure>
            <img
              src="/events/ceremony.jpg"
              width="1080"
              height="719"
              loading="lazy"
              alt="BharatVeer receiving the second runner-up cheque on stage."
            />
            <figcaption>The award ceremony in New Delhi.</figcaption>
          </figure>
        </div>
      </article>

      <article id="summer2025" aria-labelledby="summer-title">
        <div>
          <div className="micro">Summer 2025</div>
          <h3 id="summer-title">Three hackathons in one summer</h3>
          <figure>
            <img
              src="/events/summer-team.jpg"
              width="800"
              height="600"
              loading="lazy"
              alt="Three teammates taking a selfie in a busy competition room."
            />
            <figcaption>
              Shubham Garg, Ansh Sharma and Srishti Ahuja.
            </figcaption>
          </figure>
        </div>
        <div>
          <ol>
            {summer.map((event) => (
              <li key={event.name}>
                <div className="micro">{event.date}</div>
                <h4>{event.name}</h4>
                <strong>{event.place}</strong>
                <p>{event.desc}</p>
              </li>
            ))}
          </ol>
          <a className="textlink" href={summerLink}>
            Read my summer recap <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </article>
    </section>
  );
}
