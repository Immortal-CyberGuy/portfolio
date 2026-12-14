import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  BookOpen,
} from "lucide-react";
import type { Mode, View } from "./engine";
import { chapters, modes, nextMode } from "./chapters";
import { mailNodes, portals, samples, type Trace } from "./trace";
import {
  accents,
  projectNames,
  sources,
  steps,
  specs,
  trophies,
  photos,
} from "./data";

export function JourneyBar({
  mode,
  guided,
  go,
  step,
}: {
  mode: Mode;
  guided: boolean;
  go: (m: Mode, g: boolean) => void;
  step: (d: number) => void;
}) {
  const idx = modes.indexOf(mode),
    end = mode === "end",
    next = chapters[modes.indexOf(nextMode(mode))];
  const cue = end ? "Back to core" : guided ? next.cue : next.short;
  return (
    <div className="story-nav" aria-label="Chapter navigation" role="group">
      <button
        className="back-step"
        onClick={() => step(-1)}
        aria-label={"Back to " + chapters[idx - 1].title}
      >
        <ChevronLeft />
      </button>
      <div className="markers">
        {chapters.map(({ id, title }, i) => (
          <button
            key={id}
            aria-label={"Go to " + title}
            aria-current={idx === i ? "step" : undefined}
            className={i < idx ? "visited" : ""}
            onClick={() => go(id, guided)}
          >
            <i />
            <span>{title}</span>
          </button>
        ))}
      </div>
      <button className="advance" onClick={() => step(1)}>
        {cue} {end ? <RotateCcw /> : <ArrowRight />}
      </button>
    </div>
  );
}

export function StoryToggle({
  guided,
  toggle,
}: {
  guided: boolean;
  toggle: () => void;
}) {
  return (
    <button className="story-toggle" onClick={toggle}>
      {guided ? (
        <>
          <SlidersHorizontal />
          Open lab
        </>
      ) : (
        <>
          <BookOpen />
          Read story
        </>
      )}
    </button>
  );
}

type PlayerProps = {
  trace: Trace;
  v: View;
  act: (e: number | "play" | "pause") => void;
};
export function Player({ trace, v, act }: PlayerProps) {
  const end = v.i === trace.path.length - 1;
  return (
    <div className="trace-player">
      <button
        className="trace-play"
        aria-label={
          v.running ? "Pause trace" : end ? "Replay trace" : "Play trace"
        }
        onClick={() => act(v.running ? "pause" : "play")}
      >
        {v.running ? <Pause /> : end ? <RotateCcw /> : <Play />}
      </button>
      <div className="trace-steps">
        {trace.stages.map((point, i) => (
          <button
            key={point.name}
            aria-label={"Inspect " + point.name}
            title={point.name}
            aria-pressed={v.i === i}
            className={i < v.i ? "done" : ""}
            onClick={() => act(i)}
          >
            <i />
          </button>
        ))}
      </div>
      <small>
        {v.i + 1} / {trace.path.length}
      </small>
    </div>
  );
}
export function MailStory({
  trace,
  v,
  act,
  memory,
  change,
}: { memory: boolean; change: () => void } & PlayerProps) {
  const tenant = v.mode === "property",
    outcome = v.i === trace.path.length - 1,
    stage = trace.stages[v.i];
  const blocked = tenant ? trace.blocked : !memory;
  const label = tenant
    ? "02    /    GydeXP   ·   Backend"
    : "01    /    GydeXP   ·   SDE intern";
  return (
    <>
      <small>{label}</small>
      <h2>{tenant ? "Who can see room 204?" : "What does “it” mean?"}</h2>
      <p className="story-copy">
        {tenant
          ? "I designed a shared backend for hotels. Even if two hotels have a room 204, their guests must see only their own records."
          : "I built an email agent for hotels. It needed the earlier thread to understand this follow-up."}
      </p>
      <div className="story-input">
        <small>
          {tenant
            ? "Guest signed in at Hill House"
            : "Guest email   /   Hill House"}
        </small>
        {tenant
          ? "Read booking at " + (blocked ? "Lake House" : "Hill House")
          : "“" + samples[1] + "”"}
      </div>
      <Player {...{ v, act, trace }} />
      <div
        className="decision"
        aria-live="polite"
        data-denied={outcome && blocked}
      >
        {v.focus >= 0 ? (
          <>
            <small>Outside this route</small>
            <h3>{(tenant ? portals : mailNodes)[v.focus]}</h3>
            <p>
              This branch is inactive. Change the example to see which modules
              the request visits.
            </p>
          </>
        ) : (
          <div key={v.i} className="reveal-copy">
            <small>{outcome ? "Outcome" : stage.name}</small>
            <h3>
              {outcome && !tenant && !blocked
                ? "Draft ready for review"
                : stage.signal}
            </h3>
            <p>
              {v.i === 0
                ? tenant
                  ? "The same guest now asks to see their booking."
                  : "Which room does the guest want to keep?"
                : stage.detail}
            </p>
          </div>
        )}
      </div>
      <button className="branch-test" onClick={change}>
        {tenant
          ? blocked
            ? "Retry at Hill House"
            : "Try Lake House"
          : memory
            ? "Try without memory"
            : "Restore thread memory"}
        <ArrowRight />
      </button>
      <p className="note">Local simulation · Fictional hotel records</p>
    </>
  );
}
export function DesignStory({
  v,
  setPhase,
  setVariant,
}: {
  v: View;
  setPhase: (i: number) => void;
  setVariant: (i: number) => void;
}) {
  const phase = v.phase;
  return (
    <>
      <small>03 / Adobe Express · DevSnap</small>
      <h2>What gets lost in a handoff?</h2>
      <p className="story-copy">
        A guest omits the room. A screenshot omits the exact blue. My team built
        DevSnap to bring design values from Adobe Express into code.
      </p>
      <div className="story-input">
        <small>Sample design / Signal</small>
        <div className="swatches">
          {accents.map((a, i) => (
            <button
              key={a}
              aria-label={"Use " + a}
              aria-pressed={i === v.variant}
              style={{ backgroundColor: a }}
              onClick={() => {
                setVariant(i);
                setPhase(1);
              }}
            />
          ))}
          <code>{accents[v.variant]}</code>
        </div>
      </div>
      <div className="decision" key={phase}>
        <div className="reveal-copy">
          <small>
            Layer {phase + 1} / {steps[0].length}
          </small>
          <h3>
            {
              [
                "Inspect the design",
                "Read the fill",
                "Measure type",
                "Capture bounds",
                "Isolate the waveform",
                "Generate CSS",
              ][phase]
            }
          </h3>
          {phase === 5 ? (
            <pre>{specs(accents[v.variant], v.size)}</pre>
          ) : (
            <p>
              {
                [
                  "Pick a swatch or separate the layers to see the properties a screenshot leaves out.",
                  "The document tree supplies an exact color value. Pick a different swatch and the export changes with it.",
                  "The title uses Inter at " +
                    v.size +
                    " px with a weight of 600. Open the lab to change its size.",
                  "The Play control is 182 × 50 pixels. Its bounds travel with the rest of the design.",
                  "The waveform becomes a separate SVG that a developer can reuse.",
                ][phase]
              }
            </p>
          )}
        </div>
      </div>
      <div className="transport">
        <button className="run" onClick={() => setPhase((phase + 1) % 6)}>
          {phase === 0
            ? "Separate layers"
            : phase === 5
              ? "Reassemble"
              : steps[0][phase + 1]}{" "}
          <ChevronRight />
        </button>
        {phase > 0 && (
          <button
            aria-label="Previous layer"
            onClick={() => setPhase(phase - 1)}
          >
            <ChevronLeft />
          </button>
        )}
      </div>
      <a className="source" href={sources[0]}>
        Team submission <ArrowUpRight />
      </a>
    </>
  );
}
export function VaultStory({ v, open }: { v: View; open: () => void }) {
  const award = trophies[v.choice];
  return (
    <>
      <small>
        04 / {award.year} · {v.choice === 1 ? projectNames[1] : "DevSnap"}
      </small>
      <h2>
        {v.choice === 1 ? "A voice for LegalSetu" : "One day to build it."}
      </h2>
      <p className="story-copy">
        {v.choice === 1
          ? "At Hack-A-Tone, we had 72 hours to help people ask legal questions in their own language."
          : "At NSUT, the four of us had 24 hours to turn the handoff problem into a working Adobe Express add-on."}
      </p>
      <div className="story-input">
        <small>{award.name}</small>
        {v.phase ? (
          <div className="reveal-copy">
            <h3>{award.place}</h3>
            <p>
              {v.choice === 1
                ? "Team CodeBlooded won with a voice-first legal assistant."
                : "Our team won the developer category. The add-on let developers inspect exact design values and export reusable assets."}
            </p>
            {photos[v.choice] && (
              <a
                className="event-link"
                href={"/events/" + photos[v.choice] + ".jpg"}
              >
                <img
                  alt="Summer hackathon team"
                  src={"/events/" + photos[v.choice] + ".jpg"}
                />
              </a>
            )}
            <a href={award.url} className="source">
              {v.choice === 1 ? "Summer recap" : "Read Adobe’s recap"}{" "}
              <ArrowUpRight />
            </a>
          </div>
        ) : (
          <button className="run" onClick={open}>
            Reveal award <Layers />
          </button>
        )}
      </div>
    </>
  );
}
