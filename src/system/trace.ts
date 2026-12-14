export type Stage = { name: string; detail: string; signal: string };
export type Trace = { stages: Stage[]; path: number[]; blocked: boolean };
export const samples = [
  "Could I reserve a double room for 2 nights from 12 May?",
  "Can we keep it until Friday?",
  "Can you change it for me?",
  "What time is breakfast?",
];
export const mailNodes = [
  "Inbox",
  "Intent",
  "Redis",
  "Retrieval",
  "PMS",
  "CRM",
  "Language model",
  "Confidence",
  "Draft",
  "Staff review",
];
export function mailTrace(input: string, remembered: boolean): Trace {
  const s = input.trim().toLowerCase();
  const service = /breakfast|wi-?fi|check[ -]?in time/.test(s);
  const follow =
    /\b(extend|extension|keep|another|until|again|it|change|same)\b/.test(s);
  const book = /reserv|book|room|stay|availability|available/.test(s);
  const intent = service
    ? "Guest service"
    : follow
      ? "Follow-up"
      : book
        ? "Reservation"
        : "Unknown";
  const date = s.match(
    /\b(?:(?:[0-2]?[1-9]|[12]0|3[01]) (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:mon|tues|wednes|thurs|fri|satur|sun)day|tomorrow|tonight)\b/i,
  )?.[0];
  const nights = Number(s.match(/\b(\d{1,2}) nights?\b/)?.[1] ?? 0);
  const missing =
    follow && !remembered
      ? "No earlier booking in this thread"
      : !book && !follow
        ? "Unrecognized request"
        : !date
          ? "Missing date"
          : !follow && !nights
            ? "Missing length of stay"
            : nights > 5
              ? "Only five nights available"
              : "";
  const unsafe =
    /refund|cancel|complain|problem|dispute|wrong|not |don't|urgent/.test(s);
  const reason = unsafe
    ? "Sensitive or conflicting request"
    : service
      ? ""
      : missing;
  const blocked = !!reason;
  const policy = s.includes("breakfast")
    ? "Breakfast runs from 7 to 10 am in the courtyard."
    : /wi-?fi/.test(s)
      ? "Wi-Fi access codes are available at reception."
      : "Check-in starts at 2 pm.";
  const stages: Stage[] = [],
    path: number[] = [];
  function step(i: number, signal: string, detail: string) {
    path.push(i);
    stages.push({ name: mailNodes[i], signal, detail });
  }
  step(0, "Received", input);
  step(
    1,
    intent,
    "Keyword matching stands in for classification. " +
      (follow
        ? "A reference to an earlier message needs context."
        : service
          ? "Look up a guest policy."
          : "Check the type of request before querying a hotel."),
  );
  step(
    2,
    remembered ? "Thread found" : "New thread",
    remembered
      ? "Redis sample · Room 204, checkout Thursday. Resolve “it” to this stay."
      : "No saved conversation. Do not infer an existing booking.",
  );
  if (service || follow || book)
    step(
      3,
      service ? "Service policy" : "Stay policy",
      service
        ? policy
        : "Retrieved sample policy · Extensions and new stays need an available room and a definite checkout.",
    );
  if (!service && (follow || book)) {
    step(
      4,
      missing ? "Unresolved" : "Inventory match",
      missing
        ? missing + ". Availability cannot be confirmed."
        : "Simulated inventory · " +
            (follow
              ? "Room 204 can be held until " + date
              : "Double available from " +
                date +
                " for " +
                nights +
                " night(s)") +
            ". No reservation written.",
    );
    step(
      5,
      remembered ? "Known guest" : "New lead",
      remembered
        ? "CRM matches the sample guest record to the active thread."
        : "No previous record. Keep the inquiry as a new lead.",
    );
  }
  const draft = service
    ? policy
    : follow
      ? "Room 204 is available until " + date + ". Shall I extend your stay?"
      : "We have a double from " +
        date +
        " for " +
        nights +
        " night(s). Would you like us to hold it?";
  step(
    6,
    "Local stand-in",
    blocked
      ? "A reply would need unsupported details. Flag the gap for review."
      : "A template combines the retrieved facts and request. Preview · “" +
          draft +
          "”",
  );
  step(
    7,
    blocked ? "Low confidence" : "Checks passed",
    blocked
      ? reason + ". Hold the reply for staff."
      : "All required fields for this sample are present. This rule models a confidence gate.",
  );
  if (blocked)
    step(
      9,
      "Escalated",
      reason + ". Ask a staff member to clarify before taking action.",
    );
  else step(8, "Unsent draft", draft);
  return { stages, path, blocked };
}
export type Clock = { i: number; running: boolean };
export const properties = ["Hill House", "Lake House"];
export const portals = [
  "Guest portal",
  "Staff portal",
  "JWT",
  "Hill service",
  "Role check",
  "Lake service",
  "Hill DB",
  "Socket.IO",
  "Lake DB",
];
export function propertyTrace(
  session: number,
  request: number,
  staff: boolean,
  remind: boolean,
): Trace {
  const stages: Stage[] = [],
    path: number[] = [];
  function visit(i: number, signal: string, detail: string) {
    stages.push({ name: portals[i], signal, detail });
    path.push(i);
  }
  const tenant = properties[session],
    target = properties[request],
    role = staff ? "Staff" : "Guest";
  visit(
    staff ? 1 : 0,
    role + " session",
    (remind ? "Send a deposit reminder" : "Read reservation status") +
      " at " +
      target +
      ".",
  );
  visit(
    2,
    "Simulated token",
    "Signed-in property · " +
      tenant +
      ". Role · " +
      role +
      ". A shared API uses these claims to scope the request.",
  );
  const reason =
    session !== request
      ? "Property mismatch. The request stops before a database query."
      : !staff && remind
        ? "Only staff may send a reminder. No guest record was accessed."
        : "";
  visit(
    4,
    reason ? "Access denied" : "Access granted",
    reason ||
      "Property matches. " +
        (staff
          ? "Staff can access bookings at this hotel."
          : "A guest can read their own booking."),
  );
  if (reason) return { stages, path, blocked: true };
  visit(
    request ? 5 : 3,
    "Node.js / Express",
    "The shared handler scopes the Sequelize query to " +
      target +
      (staff ? "." : " and the signed-in guest."),
  );
  const records = [
    { id: "HH-018", state: "Room 204 · Deposit pending" },
    { id: "LH-051", state: "Confirmed" },
  ];
  const row = records[request];
  visit(
    request ? 8 : 6,
    "PostgreSQL",
    row.id +
      " · " +
      row.state +
      ". Each lane represents a logical tenant scope in this example.",
  );
  visit(
    7,
    remind && request === 0 ? "Reminder queued" : "Status returned",
    remind
      ? request
        ? "Already paid. Suppress the reminder and update the staff portal."
        : "Queue a sample Twilio WhatsApp reminder. Publish the status only to the property's Socket.IO room."
      : "Return " +
          row.id +
          " to the requesting portal. " +
          (request
            ? "Lake House can see only its own record."
            : "The guest can see room 204 at Hill House. No other hotel’s records were returned."),
  );
  return { stages, path, blocked: false };
}
export function advance(
  clock: Clock,
  event: "play" | "tick" | "pause" | "reset" | number,
  n: number,
): Clock {
  if (typeof event === "number")
    return { i: Math.max(0, Math.min(n - 1, event)), running: false };
  if (event === "play")
    return { i: clock.i >= n - 1 ? 0 : clock.i, running: true };
  if (event === "tick" && clock.running)
    return { i: Math.min(n - 1, clock.i + 1), running: clock.i + 1 < n - 1 };
  return { i: event === "reset" ? 0 : clock.i, running: false };
}
