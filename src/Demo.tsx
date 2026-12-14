import { useState } from "react";
import { ArrowRight } from "lucide-react";
function Switches({
  items,
  value,
  set,
}: {
  items: string[];
  value: number;
  set: (n: number) => void;
}) {
  return (
    <div className="choices">
      {items.map((s, i) => (
        <button key={s} aria-pressed={value === i} onClick={() => set(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
const layers = [
  { name: "Headline", color: "ink", px: 48 },
  { name: "Date", color: "ink", px: 14 },
  { name: "Mark", color: "signal", px: 0 },
];
const colors: Record<string, string> = { ink: "#18191a", signal: "#ff5019" };
function DesignDemo() {
  const [selected, set] = useState(0),
    l = layers[selected];
  const related = layers.filter((a) => a.color === l.color);
  return (
    <>
      <div className="poster">
        {layers.map((a, i) => (
          <button
            key={a.name}
            aria-label={i === 2 ? "Select Mark" : undefined}
            aria-pressed={i === selected}
            className={a.color === l.color ? "linked" : ""}
            onClick={() => set(i)}
          >
            {["Open Studio", "SATURDAY  /  10 AM", "✳"][i]}
          </button>
        ))}
      </div>
      <div>
        <Switches
          items={layers.map((a) => a.name)}
          value={selected}
          set={set}
        />
        <div aria-live="polite">
          <h3>
            {related.length === 2
              ? "Two layers, one color"
              : "A separate accent"}
          </h3>
          <p>
            {related.length === 2
              ? "The headline and date share the same ink. Both can use one CSS variable."
              : "The mark uses its own color. Changing the ink leaves this layer alone."}
          </p>
          <pre>
            {"--" +
              l.color +
              ": " +
              colors[l.color] +
              ";\n\n." +
              l.name.toLowerCase() +
              " {\n  color: var(--" +
              l.color +
              ");" +
              (l.px ? "\n  font-size: " + l.px + "px;" : "") +
              "\n}"}
          </pre>
        </div>
      </div>
    </>
  );
}
function LegalDemo() {
  const [lang, set] = useState(0),
    [field, select] = useState(0);
  const fields = [
    ["Monthly rent", "मासिक किराया", "₹12,000"],
    ["Lease term", "किराये की अवधि", "12 months"],
  ];
  return (
    <>
      <div className="paper">
        <small>01 / SAMPLE AGREEMENT</small>
        <h3>Rental agreement</h3>
        <p>
          The tenant will pay{" "}
          <mark className={field === 0 ? "selected" : ""}>
            ₹12,000 per month
          </mark>{" "}
          for a term of{" "}
          <mark className={field === 1 ? "selected" : ""}>12 months</mark>.
        </p>
        <Switches items={["Rent", "Term"]} value={field} set={select} />
      </div>
      <div>
        <Switches items={["English", "हिन्दी"]} value={lang} set={set} />
        <h3>Review the field</h3>
        <p>
          Choose a term from the example. Compare the original clause with the
          proposed form entry.
        </p>
        <div className="entry" aria-live="polite">
          <span lang={lang ? "hi" : "en"}>{fields[field][lang]}</span>
          <strong>{fields[field][2]}</strong>
        </div>
      </div>
    </>
  );
}
function HotelDemo() {
  const [missing, set] = useState(0),
    [role, setRole] = useState(0);
  return (
    <>
      <div className="paper">
        <small>GUEST THREAD / SAMPLE</small>
        <h3>Re: My stay</h3>
        <p>
          “Could I extend my stay {missing ? "a little longer" : "by one night"}
          ?”
        </p>
        <Switches
          items={["Known dates", "Missing date"]}
          value={missing}
          set={set}
        />
        <p aria-live="polite">
          <ArrowRight size={16} />{" "}
          {missing
            ? "Human review · confirm departure date"
            : "Draft reply · check availability first"}
        </p>
      </div>
      <div>
        <Switches items={["Guest", "Hotel staff"]} value={role} set={setRole} />
        <div aria-live="polite">
          <h3>{role ? "Property queue" : "My reservation"}</h3>
          <p>
            {role
              ? "Staff can review requests for their assigned property. Other hotels’ reservations stay out of this view."
              : "A guest sees their own stay and the status of the change request."}
          </p>
          <div className="entry">
            <span>Property A · Room 12</span>
            <strong>
              {role
                ? missing
                  ? "Clarify dates"
                  : "Review draft"
                : "Request pending"}
            </strong>
          </div>
        </div>
      </div>
    </>
  );
}
export function Demo({ id }: { id: string }) {
  return (
    <section className="demo interactive" id="demo">
      <div className="kicker">Illustrative demo · sample data</div>
      <h2>
        {id === "devsnap"
          ? "Inspect a design layer"
          : id === "legalsetu"
            ? "From clause to form"
            : "When should a person step in?"}
      </h2>
      <div className="demo-grid">
        {id === "devsnap" ? (
          <DesignDemo />
        ) : id === "legalsetu" ? (
          <LegalDemo />
        ) : (
          <HotelDemo />
        )}
      </div>
    </section>
  );
}
