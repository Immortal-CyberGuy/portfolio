import { useState } from "react";
import { LockKeyhole, Mail, RotateCcw } from "lucide-react";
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
function EmailExample() {
  const [missing, setMissing] = useState(0);
  return (
    <div className="demo-grid">
      <div className="paper">
        <small>
          <Mail size={16} aria-hidden="true" /> Guest email
        </small>
        <h3>Re: My stay at Cedar House</h3>
        <div className="hotel-thread">
          <strong>Mira · Earlier</strong>
          <p>We’re in a twin room. Could we keep it for a longer stay?</p>
        </div>
        <div>
          <strong>Mira · Latest reply</strong>
          <p>
            How much would it cost to keep it{" "}
            <mark>{missing ? "a little longer" : "until 15 July"}</mark>?
          </p>
        </div>
        <div role="group" aria-label="Change the latest reply">
          <Switches
            items={["Known dates", "Missing date"]}
            value={missing}
            set={setMissing}
          />
        </div>
        <div className="hotel-response" aria-live="polite" aria-atomic="true">
          <strong>{missing ? "Human review" : "Draft reply"}</strong>
          <p>
            {missing
              ? "Low confidence. Ask Mira for her checkout date before quoting a price."
              : "Hi Mira, your twin room is available for one more night at ₹4,200. Shall we extend your stay to 15 July?"}
          </p>
        </div>
      </div>
      <div>
        <h3>What the email agent checks</h3>
        <ol className="hotel-trace">
          <li>
            <strong>Conversation memory · Redis</strong>
            <p>
              The earlier email tells the agent that “it” means the same twin
              room.
            </p>
          </li>
          <li>
            <strong>Property policy · RAG</strong>
            <p>
              The agent retrieves Cedar House’s rule. Guests must approve the
              extra night’s rate before any change.
            </p>
          </li>
          <li>
            <strong>Guest profile · CRM</strong>
            <p>Mira’s email address links the thread to booking CH-204.</p>
          </li>
          <li>
            <strong>Reservation · PMS</strong>
            <p aria-live="polite">
              The booking runs from 12 to 14 July.{" "}
              {missing
                ? "Without a new checkout date, the agent can’t check the full stay."
                : "The room is available on 14 July at ₹4,200."}
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}

const stays = [
  {
    hotel: "Hill House",
    booking: "HH-018",
    dates: "6–8 October",
    deposit: "₹1,800",
  },
  {
    hotel: "Lake House",
    booking: "LH-051",
    dates: "8–11 October",
    deposit: "₹2,400",
  },
];
type Deposit = "due" | "reminded" | "paid";

function PropertyExample() {
  const [role, setRole] = useState(0);
  const [property, setProperty] = useState(0);
  const [deposits, setDeposits] = useState<Deposit[]>(() =>
    stays.map(() => "due"),
  );
  const staff = role === 1;
  const restricted = staff && property !== 0;
  const stay = stays[property];
  const status = deposits[property];
  const paid = status === "paid";
  const reminded = status === "reminded";

  function updateDeposit() {
    if (restricted || paid || (staff && reminded)) return;
    setDeposits((current) =>
      current.map((state, i) =>
        i === property ? (staff ? "reminded" : "paid") : state,
      ),
    );
  }

  return (
    <div className="demo-grid">
      <div>
        <h3>One guest, two properties</h3>
        <p>
          Arun has a booking at each hotel. The staff account belongs to Hill
          House. Try sending a reminder as staff, then switch to Arun’s view.
        </p>
        <fieldset>
          <legend>View as</legend>
          <Switches
            items={["Guest", "Hotel staff"]}
            value={role}
            set={setRole}
          />
        </fieldset>
        <fieldset>
          <legend>Property</legend>
          <Switches
            items={stays.map((stay) => stay.hotel)}
            value={property}
            set={setProperty}
          />
        </fieldset>
        <button
          className="hotel-reset"
          onClick={() => setDeposits(stays.map(() => "due"))}
        >
          <RotateCcw size={15} aria-hidden="true" /> Reset both bookings
        </button>
      </div>
      <div className="hotel-booking">
        <div aria-live="polite" aria-atomic="true">
          <small>
            {stay.hotel} / {staff ? "Front desk" : "My stay"}
          </small>
          {restricted ? (
            <>
              <h3>
                <LockKeyhole size={22} aria-hidden="true" /> Access restricted
              </h3>
              <p>
                Hill House staff can only manage their own property. Switch to
                the guest view or select Hill House.
              </p>
            </>
          ) : (
            <>
              <h3>{paid ? "Booking confirmed" : "Room on hold"}</h3>
              <dl>
                <div>
                  <dt>{staff ? "Guest" : "Reservation"}</dt>
                  <dd>
                    {staff ? "Arun · " : ""}
                    {stay.booking}
                  </dd>
                </div>
                <div>
                  <dt>Stay</dt>
                  <dd>{stay.dates}</dd>
                </div>
                <div>
                  <dt>Deposit</dt>
                  <dd>
                    {stay.deposit} {paid ? "paid" : "due"}
                  </dd>
                </div>
              </dl>
              <p>
                {paid
                  ? "The hotel emailed Arun a receipt and booking confirmation."
                  : reminded
                    ? "Arun received a WhatsApp reminder to pay the deposit."
                    : "The hotel will confirm this booking when Arun pays the deposit."}
              </p>
            </>
          )}
        </div>
        {!restricted && (
          <button
            className="button primary"
            onClick={updateDeposit}
            disabled={paid || (staff && reminded)}
          >
            {paid
              ? "Deposit paid"
              : staff
                ? reminded
                  ? "Reminder sent"
                  : "Send reminder"
                : "Simulate payment"}
          </button>
        )}
      </div>
    </div>
  );
}

function HotelDemo() {
  return (
    <section className="demo interactive hotel-demo" id="demo">
      <div className="kicker">01 / Email agent · Sample data</div>
      <h2>When should a person step in?</h2>
      <p>
        Change a guest’s reply to see how the agent handles uncertainty. Both
        examples use fictional bookings. Messages and payments stay in this
        simulation.
      </p>
      <EmailExample />
      <div className="kicker" id="deposits">02 / Property management</div>
      <h2>Who can manage a booking?</h2>
      <PropertyExample />
    </section>
  );
}

export function Demo({ id }: { id: string }) {
  if (id === "gydexp") return <HotelDemo />;
  return (
    <section className="demo interactive" id="demo">
      <div className="kicker">Illustrative demo · sample data</div>
      <h2>
        {id === "devsnap" ? "Inspect a design layer" : "From clause to form"}
      </h2>
      <div className="demo-grid">
        {id === "devsnap" ? <DesignDemo /> : <LegalDemo />}
      </div>
    </section>
  );
}
