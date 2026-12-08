import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api.ts";
import { reduce } from "../../shared/sandbox/engine.ts";
import { getMission, missionComplete, publicMissions } from "../../shared/sandbox/missions.ts";
import { missionScore } from "../../shared/sandbox/score.ts";
import type { Action, AreaId, SandboxState, StepType } from "../../shared/sandbox/types.ts";
import { areas } from "../../shared/sandbox/types.ts";
import { ErrorNote, Loading } from "../ui.tsx";

type Attempt = { missionId: string; best: number; tries: number };
type Load = { state: SandboxState; attempts: Attempt[] };

type Box = {
  state: SandboxState;
  dispatch: (action: Action) => void;
  hintTarget: string | null;
};

const SandboxContext = createContext<Box | null>(null);

function useBox(): Box {
  const value = useContext(SandboxContext);
  if (!value) throw new Error("Practice workspace is missing.");
  return value;
}

function ring(hintTarget: string | null, id: string): string {
  return hintTarget === id ? "sheet hint-ring" : "sheet";
}

export function SandboxHome() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Load>("/api/sandbox")
      .then((data) => setAttempts(data.attempts))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open the workspace."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!attempts) return <Loading label="Opening the practice workspace…" />;
  const best = new Map(attempts.map((item) => [item.missionId, item.best]));
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Practice environment</p>
        <h1>Learn the workspace by using it.</h1>
        <p className="lede">
          Harbor Studio is sample data inside a practice account. Nothing here sends a real text, takes a payment, or changes a client.
        </p>
      </header>
      <div className="actions">
        <Link className="btn" to="/sandbox/dashboard">
          Explore freely
        </Link>
      </div>
      {areas.map((area) => (
        <section key={area.id}>
          <div className="section-head">
            <h2>{area.label}</h2>
            <Link to={`/sandbox/${area.id}`}>Open</Link>
          </div>
          <div className="card-grid">
            {publicMissions()
              .filter((mission) => mission.area === area.id)
              .map((mission) => (
                <Link key={mission.id} className="feature-card" to={`/sandbox/${mission.steps[0]?.screen ?? area.id}?mission=${mission.id}`}>
                  <h2>{mission.title}</h2>
                  <p>{mission.summary}</p>
                  <small>{best.has(mission.id) ? `Best ${best.get(mission.id)}` : "Not finished yet"}</small>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function SandboxWorkspace() {
  const { area } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const missionId = params.get("mission");
  const mission = missionId ? getMission(missionId) : undefined;
  const screen = areas.some((item) => item.id === area) ? (area as AreaId) : "dashboard";
  const [state, setState] = useState<SandboxState | null>(null);
  const [error, setError] = useState("");
  const [hintId, setHintId] = useState<string | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [started] = useState(() => Date.now());
  const [score, setScore] = useState<number | null>(null);
  const saved = useRef("");
  const posted = useRef(false);

  useEffect(() => {
    api<Load>("/api/sandbox")
      .then((data) => {
        saved.current = JSON.stringify(data.state);
        setState(data.state);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the workspace."));
  }, []);

  useEffect(() => {
    if (!state) return;
    const json = JSON.stringify(state);
    if (json === saved.current) return;
    const timer = setTimeout(() => {
      saved.current = json;
      void api("/api/sandbox", { method: "PUT", body: JSON.stringify({ state }) }).catch(() => undefined);
    }, 400);
    return () => clearTimeout(timer);
  }, [state]);

  const finished = Boolean(mission && state && missionComplete(mission, state));
  const current = mission && state ? mission.steps.find((step) => !step.check(state)) : undefined;

  useEffect(() => {
    if (!mission) return;
    void api("/api/sandbox/runs", {
      method: "POST",
      body: JSON.stringify({ missionId: mission.id, hints: hints.length, mistakes }),
    }).catch(() => undefined);
  }, [mission, hints.length, mistakes]);

  useEffect(() => {
    if (!mission || !state || !finished || posted.current) return;
    posted.current = true;
    const seconds = Math.max(1, Math.round((Date.now() - started) / 1000));
    const local = missionScore({ hints: hints.length, mistakes, seconds, targetSeconds: mission.targetSeconds });
    setScore(local);
    void api<{ score: number }>("/api/sandbox/missions", {
      method: "POST",
      body: JSON.stringify({ missionId: mission.id, seconds, hints: hints.length, mistakes, state }),
    })
      .then((result) => setScore(result.score))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not save the score."));
  }, [finished, mission, state, hints.length, mistakes, started]);

  function dispatch(action: Action) {
    setState((currentState) => (currentState ? reduce(currentState, action) : currentState));
  }

  async function reset() {
    if (!window.confirm("Reset Harbor Studio to the sample data? Mission scores you already earned stay on your profile.")) return;
    const data = await api<{ state: SandboxState }>("/api/sandbox/reset", { method: "POST" });
    saved.current = JSON.stringify(data.state);
    setState(data.state);
  }

  if (error && !state) return <ErrorNote message={error} />;
  if (!state) return <Loading label="Loading Harbor Studio…" />;

  const hintTarget = hintId && current?.id === hintId ? current.hintTarget : null;
  const doneSteps = mission ? mission.steps.filter((step) => step.check(state)).length : 0;

  return (
    <SandboxContext.Provider value={{ state, dispatch, hintTarget }}>
      <div className="sandbox">
        <aside className="sandbox-nav" aria-label="Practice workspace">
          <p className="sandbox-brand">Harbor Studio</p>
          {areas.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === screen ? "active" : undefined}
              data-testid={`area-${item.id}`}
              onClick={() => navigate(mission ? `/sandbox/${item.id}?mission=${mission.id}` : `/sandbox/${item.id}`)}
            >
              {item.label}
            </button>
          ))}
        </aside>
        <div className="sandbox-main">
          <div className="practice-banner">Practice environment. Sample data only. This is not a live client account.</div>
          {mission ? (
            <div className="mission-bar">
              <div>
                <p className="eyebrow">Mission · {doneSteps}/{mission.steps.length}</p>
                <strong>{mission.title}</strong>
                {current ? <p>{current.instruction}</p> : <p>Every step is done.</p>}
                {hintId === current?.id ? <p className="hint-copy">{current.hint}</p> : null}
                {current && current.screen !== screen ? (
                  <button type="button" className="text-button" onClick={() => navigate(`/sandbox/${current.screen}?mission=${mission.id}`)}>
                    This step is on {areas.find((item) => item.id === current.screen)?.label}. Go there.
                  </button>
                ) : null}
              </div>
              <div className="actions">
                {current ? (
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      setHintId(current.id);
                      setHints((list) => (list.includes(current.id) ? list : [...list, current.id]));
                    }}
                  >
                    Show hint
                  </button>
                ) : null}
                {current ? (
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      if (!current.check(state)) setMistakes((count) => count + 1);
                    }}
                  >
                    Check step
                  </button>
                ) : null}
                <Link className="text-button" to="/sandbox">
                  All missions
                </Link>
              </div>
            </div>
          ) : (
            <div className="mission-bar quiet-bar">
              <span>Free explore. No mission is scoring this session.</span>
              <Link to="/sandbox">Pick a mission</Link>
            </div>
          )}
          {finished && mission ? (
            <section className="mission-done" data-testid="mission-complete">
              <p className="eyebrow">Mission complete</p>
              <h2>{mission.title}</h2>
              <p className="score-line" data-testid="mission-score">
                {score ?? "…"}
              </p>
              <p>
                {hints.length} hints · {mistakes} early checks
              </p>
              <div className="actions">
                <Link className="btn" to="/sandbox">
                  Next mission
                </Link>
                <Link className="btn secondary" to="/team">
                  Team board
                </Link>
              </div>
            </section>
          ) : null}
          {error ? <ErrorNote message={error} /> : null}
          <Screen area={screen} />
          <div className="sandbox-foot">
            <button type="button" className="text-button" onClick={() => void reset()}>
              Reset sample data
            </button>
          </div>
        </div>
      </div>
    </SandboxContext.Provider>
  );
}

function Screen({ area }: { area: AreaId }) {
  switch (area) {
    case "dashboard":
      return <DashboardScreen />;
    case "conversations":
      return <ConversationScreen />;
    case "calling":
      return <CallingScreen />;
    case "calendars":
      return <CalendarScreen />;
    case "contacts":
      return <ContactScreen />;
    case "opportunities":
      return <OpportunityScreen />;
    case "payments":
      return <PaymentScreen />;
    case "marketing":
      return <MarketingScreen />;
    case "automation":
      return <AutomationScreen />;
    case "sites":
      return <SitesScreen />;
    case "memberships":
      return <MembershipScreen />;
    case "reputation":
      return <ReputationScreen />;
    case "reporting":
      return <ReportingScreen />;
    case "settings":
      return <SettingsScreen />;
  }
}

function nameOf(state: SandboxState, id: string): string {
  const contact = state.contacts.find((item) => item.id === id);
  return contact ? `${contact.firstName} ${contact.lastName}` : "Unknown";
}

function DashboardScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const unread = state.threads.filter((thread) => thread.unread).length;
  const openDeals = state.opportunities.filter((opp) => opp.status === "open").length;
  return (
    <div className="work">
      <header className="work-head">
        <h2>Dashboard</h2>
        <label className={hintTarget === "dash-range" ? "hint-ring" : undefined} data-hint="dash-range">
          Range
          <select value={state.dashboard.range} onChange={(event) => dispatch({ type: "setRange", range: event.target.value as SandboxState["dashboard"]["range"] })}>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </label>
      </header>
      <div className="stat-row">
        <article className="stat">
          <span>New leads</span>
          <strong>{state.contacts.length}</strong>
          <button type="button" className={hintTarget === "pin-new-leads" ? "text-button hint-ring" : "text-button"} data-hint="pin-new-leads" onClick={() => dispatch({ type: "pinCard", cardId: "new-leads" })}>
            {state.dashboard.pinned.includes("new-leads") ? "Pinned" : "Pin"}
          </button>
        </article>
        <article className="stat">
          <span>Open deals</span>
          <strong>{openDeals}</strong>
        </article>
        <article className="stat">
          <span>Unread</span>
          <strong>{unread}</strong>
        </article>
      </div>
      <section className="sheet">
        <h3>Tasks</h3>
        <ul className="task-list">
          {state.dashboard.tasks.map((task) => (
            <li key={task.id}>
              <label data-hint={task.id} className={hintTarget === task.id ? "hint-ring" : undefined}>
                <input type="checkbox" checked={task.done} onChange={() => dispatch({ type: "toggleTask", taskId: task.id })} />
                <span>{task.title}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ConversationScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const [threadId, setThreadId] = useState(state.threads[0]?.id ?? "");
  const thread = state.threads.find((item) => item.id === threadId) ?? state.threads[0];
  return (
    <div className="work split-work">
      <aside className="sheet">
        <h2>Conversations</h2>
        {state.threads.map((item) => (
          <button key={item.id} type="button" className={item.id === thread?.id ? "row-btn active" : "row-btn"} onClick={() => setThreadId(item.id)}>
            {nameOf(state, item.contactId)} · {item.channel}
            {item.unread ? " · unread" : ""}
          </button>
        ))}
        <form
          className={ring(hintTarget, "template-form")}
          data-hint="template-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            dispatch({
              type: "createTemplate",
              name: String(form.get("name") ?? ""),
              channel: "sms",
              body: String(form.get("body") ?? ""),
            });
            event.currentTarget.reset();
          }}
        >
          <h3>SMS template</h3>
          <input name="name" placeholder="Template name" required />
          <textarea name="body" placeholder="Body" required />
          <button className="btn" type="submit">
            Save template
          </button>
        </form>
      </aside>
      {thread ? (
        <section className="sheet">
          <h3>
            {nameOf(state, thread.contactId)} · {thread.channel}
          </h3>
          {thread.messages.map((message) => (
            <p key={message.id} className={message.direction === "out" ? "out-line" : "in-line"}>
              {message.body}
            </p>
          ))}
          <form
            className={ring(hintTarget, "reply-box")}
            data-hint="reply-box"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              dispatch({ type: "sendMessage", threadId: thread.id, body: String(form.get("body") ?? "") });
              event.currentTarget.reset();
            }}
          >
            <textarea name="body" placeholder={thread.channel === "sms" ? "Text reply" : "Email reply"} required />
            <button className="btn" type="submit">
              Send {thread.channel}
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}

function CalendarScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Calendars</h2>
      <form
        className={ring(hintTarget, "calendar-form")}
        data-hint="calendar-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createCalendar",
            name: String(form.get("name") ?? ""),
            duration: Number(form.get("duration") ?? 0),
            location: String(form.get("location") ?? "Phone"),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>New calendar</h3>
        <input name="name" placeholder="Name" required />
        <input name="duration" type="number" min={5} placeholder="Minutes" required />
        <select name="location" defaultValue="Phone">
          <option>Phone</option>
          <option>Zoom</option>
          <option>Office</option>
        </select>
        <button className="btn" type="submit">
          Create calendar
        </button>
      </form>
      <ul className="plain-list">
        {state.calendars.map((calendar) => (
          <li key={calendar.id}>
            <strong>{calendar.name}</strong>
            <small>
              {calendar.duration} min · {calendar.location}
            </small>
          </li>
        ))}
      </ul>
      <form
        className={ring(hintTarget, "book-form")}
        data-hint="book-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "bookAppointment",
            calendarId: String(form.get("calendarId") ?? ""),
            contactId: String(form.get("contactId") ?? ""),
            start: String(form.get("start") ?? ""),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Book</h3>
        <select name="calendarId" required defaultValue="">
          <option value="" disabled>
            Calendar
          </option>
          {state.calendars.map((calendar) => (
            <option key={calendar.id} value={calendar.id}>
              {calendar.name}
            </option>
          ))}
        </select>
        <select name="contactId" required defaultValue="">
          <option value="" disabled>
            Contact
          </option>
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <input name="start" placeholder="Thursday 7:30am" required />
        <button className="btn" type="submit">
          Book appointment
        </button>
      </form>
      <ul className="plain-list">
        {state.appointments.map((appt) => (
          <li key={appt.id} data-hint="appt-status" className={hintTarget === "appt-status" ? "hint-ring" : undefined}>
            <strong>
              {nameOf(state, appt.contactId)} · {appt.start}
            </strong>
            <select value={appt.status} onChange={(event) => dispatch({ type: "setAppointmentStatus", appointmentId: appt.id, status: event.target.value as SandboxState["appointments"][number]["status"] })}>
              <option value="booked">Booked</option>
              <option value="confirmed">Confirmed</option>
              <option value="showed">Showed</option>
              <option value="noshow">No-show</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CallingScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const calling = state.calling;
  const jordanCall = [...calling.calls].reverse().find((call) => call.contactId === "contact-jordan");
  return (
    <div className="work">
      <header className="work-head">
        <h2>Calling</h2>
        <p className="quiet">Practice controls. Nothing here dials a real number.</p>
      </header>
      <label className={ring(hintTarget, "call-from")} data-hint="call-from">
        Calling From
        <select value={calling.fromNumberId} onChange={(event) => dispatch({ type: "setCallingFrom", numberId: event.target.value })}>
          <option value="">Choose a number</option>
          {state.phoneNumbers.map((phone) => (
            <option key={phone.id} value={phone.id}>
              {phone.label} · {phone.number}
            </option>
          ))}
        </select>
      </label>
      <form
        className={ring(hintTarget, "call-dialer")}
        data-hint="call-dialer"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "placeCall", contactId: String(form.get("contactId") ?? ""), origin: "dialer" });
        }}
      >
        <h3>Web dialer</h3>
        <select name="contactId" required defaultValue="contact-jordan">
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <button className="btn" type="submit">
          Dial
        </button>
      </form>
      <form
        className={ring(hintTarget, "call-contact")}
        data-hint="call-contact"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "placeCall", contactId: String(form.get("contactId") ?? ""), origin: "contact" });
        }}
      >
        <h3>Call on this contact</h3>
        <select name="contactId" required defaultValue="contact-jordan">
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <button className="btn secondary" type="submit">
          Call
        </button>
      </form>
      <section className={ring(hintTarget, "call-queue")} data-hint="call-queue">
        <h3>Manual Actions</h3>
        <ul className="task-list">
          {calling.queue.map((item) => (
            <li key={item.id}>
              <span>
                {nameOf(state, item.contactId)}
                {item.done ? " · done" : item.started ? " · in progress" : ""}
              </span>
              <button className="btn secondary" type="button" onClick={() => dispatch({ type: "startQueue", queueId: item.id })}>
                Let's Start
              </button>
              <button className="btn secondary" type="button" onClick={() => dispatch({ type: "completeQueue", queueId: item.id })}>
                Done
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className={ring(hintTarget, "call-device")} data-hint="call-device">
        <h3>HighLevel mobile app</h3>
        <p className="quiet">LeadConnector is the same app family.</p>
        <button className="btn secondary" type="button" onClick={() => dispatch({ type: "setDevice", device: "mobile" })}>
          {calling.device === "mobile" ? "On the phone" : "Switch to the phone"}
        </button>
        <button
          className={hintTarget === "call-mobile" ? "btn hint-ring" : "btn"}
          data-hint="call-mobile"
          type="button"
          onClick={() => dispatch({ type: "placeCall", contactId: "contact-jordan", origin: "mobile" })}
        >
          Call Jordan
        </button>
      </section>
      <section className="sheet">
        <h3>Where the call rings</h3>
        <button className={ring(hintTarget, "call-outbound")} data-hint="call-outbound" type="button" onClick={() => dispatch({ type: "setOutboundBrowser" })}>
          {calling.outbound === "browser" ? "Outbound: browser softphone" : "Use the browser softphone"}
        </button>
        <form
          className={ring(hintTarget, "call-forward")}
          data-hint="call-forward"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            dispatch({ type: "setForwardNumber", number: String(form.get("number") ?? "") });
          }}
        >
          <input name="number" placeholder="Forward inbound to 555-0199" required />
          <button className="btn secondary" type="submit">
            Save forwarding
          </button>
        </form>
      </section>
      <form
        className={ring(hintTarget, "call-missed")}
        data-hint="call-missed"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "setMissedText", message: String(form.get("message") ?? "") });
        }}
      >
        <h3>Missed-call text back</h3>
        <input name="message" placeholder="Sorry we missed you" required />
        <button className="btn secondary" type="submit">
          Save text
        </button>
      </form>
      <form
        className={ring(hintTarget, "call-greeting")}
        data-hint="call-greeting"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "setVoicemailGreeting", name: String(form.get("name") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Voicemail greeting</h3>
        <input name="name" placeholder="Harbor greeting" required />
        <button className="btn secondary" type="submit">
          Save greeting
        </button>
      </form>
      <form
        className={ring(hintTarget, "call-drop")}
        data-hint="call-drop"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "saveVoicemailDrop", name: String(form.get("name") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Voicemail drop draft</h3>
        <input name="name" placeholder="Practice drop" required />
        <button className="btn secondary" type="submit">
          Save draft
        </button>
      </form>
      <form
        className={ring(hintTarget, "call-recording")}
        data-hint="call-recording"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "setRecording", announcement: String(form.get("announcement") ?? "") });
        }}
      >
        <h3>Call recording</h3>
        <input name="announcement" placeholder="This call is recorded" required />
        <button className="btn secondary" type="submit">
          Turn recording on
        </button>
      </form>
      {jordanCall ? (
        <form
          className={ring(hintTarget, "call-disposition")}
          data-hint="call-disposition"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            dispatch({ type: "setDisposition", callId: jordanCall.id, disposition: String(form.get("disposition") ?? "") });
          }}
        >
          <h3>Disposition</h3>
          <select name="disposition" required defaultValue="Follow Up">
            <option>Follow Up</option>
            <option>Qualified</option>
            <option>Not Interested</option>
          </select>
          <button className="btn secondary" type="submit">
            Save disposition
          </button>
        </form>
      ) : null}
      {jordanCall ? (
        <form
          className={ring(hintTarget, "call-follow-up")}
          data-hint="call-follow-up"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            dispatch({
              type: "setCallFollowUp",
              callId: jordanCall.id,
              note: String(form.get("note") ?? ""),
              task: String(form.get("task") ?? ""),
            });
          }}
        >
          <h3>After the call</h3>
          <input name="note" placeholder="next step is a demo" required />
          <input name="task" placeholder="callback Thursday" required />
          <button className="btn secondary" type="submit">
            Save note and task
          </button>
        </form>
      ) : null}
    </div>
  );
}

function ContactScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const [picked, setPicked] = useState<string[]>([]);
  function toggle(id: string) {
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }
  return (
    <div className="work">
      <h2>Contacts</h2>
      <form
        className={ring(hintTarget, "contact-book")}
        data-hint="contact-book"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "bookFromContact",
            contactId: String(form.get("contactId") ?? ""),
            calendarId: String(form.get("calendarId") ?? ""),
            start: String(form.get("start") ?? ""),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Book on this contact</h3>
        <p className="quiet">Appointments → + Add. This does not open the Calendars page.</p>
        <select name="contactId" required defaultValue="">
          <option value="" disabled>
            Contact
          </option>
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <select name="calendarId" required defaultValue="">
          <option value="" disabled>
            Calendar
          </option>
          {state.calendars.map((calendar) => (
            <option key={calendar.id} value={calendar.id}>
              {calendar.name}
            </option>
          ))}
        </select>
        <input name="start" placeholder="Tuesday 10:00am" required />
        <button className="btn" type="submit">
          Add appointment
        </button>
      </form>
      <ul className="task-list" data-hint="contact-book-status">
        {state.appointments
          .filter((appt) => appt.source === "contact")
          .map((appt) => (
            <li key={appt.id} className={hintTarget === "contact-book-status" ? "hint-ring" : undefined}>
              <span>
                {nameOf(state, appt.contactId)} · {appt.start}
              </span>
              <select
                value={appt.status}
                onChange={(event) =>
                  dispatch({
                    type: "setAppointmentStatus",
                    appointmentId: appt.id,
                    status: event.target.value as SandboxState["appointments"][number]["status"],
                  })
                }
              >
                <option value="booked">Booked</option>
                <option value="confirmed">Confirmed</option>
                <option value="showed">Showed</option>
                <option value="noshow">No-show</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </li>
          ))}
      </ul>
      <form
        className={ring(hintTarget, "contact-form")}
        data-hint="contact-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const tags = String(form.get("tags") ?? "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);
          dispatch({
            type: "createContact",
            firstName: String(form.get("first") ?? ""),
            lastName: String(form.get("last") ?? ""),
            email: String(form.get("email") ?? ""),
            phone: String(form.get("phone") ?? ""),
            company: String(form.get("company") ?? ""),
            tags,
          });
          event.currentTarget.reset();
        }}
      >
        <h3>New contact</h3>
        <input name="first" placeholder="First name" required />
        <input name="last" placeholder="Last name" required />
        <input name="email" placeholder="Email" />
        <input name="phone" placeholder="Phone" />
        <input name="company" placeholder="Company" />
        <input name="tags" placeholder="Tags, comma separated" />
        <button className="btn" type="submit">
          Create contact
        </button>
      </form>
      <form
        className={ring(hintTarget, "contact-tag")}
        data-hint="contact-tag"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "addTag", contactId: String(form.get("contactId") ?? ""), tag: String(form.get("tag") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Tag one contact</h3>
        <select name="contactId" required defaultValue="">
          <option value="" disabled>
            Contact
          </option>
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <input name="tag" placeholder="hot-lead" required />
        <button className="btn secondary" type="submit">
          Add tag
        </button>
      </form>
      <form
        className={ring(hintTarget, "bulk-tag")}
        data-hint="bulk-tag"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "bulkTag", contactIds: picked, tag: String(form.get("tag") ?? "") });
        }}
      >
        <h3>Bulk tag selected</h3>
        <input name="tag" placeholder="status-nurture" required />
        <button className="btn secondary" type="submit">
          Tag {picked.length} selected
        </button>
      </form>
      <form
        className={ring(hintTarget, "list-form")}
        data-hint="list-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createSmartList", name: String(form.get("name") ?? ""), tag: String(form.get("tag") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Smart list</h3>
        <input name="name" placeholder="List name" required />
        <input name="tag" placeholder="Filter tag" required />
        <button className="btn secondary" type="submit">
          Save list
        </button>
      </form>
      <form
        className="sheet"
        onSubmit={(event) => {
          event.preventDefault();
          const text = String(new FormData(event.currentTarget).get("rows") ?? "");
          const rows = text
            .split("\n")
            .map((line) => line.split(",").map((part) => part.trim()))
            .filter((parts) => parts.length >= 2 && parts[0] && parts[1])
            .map((parts) => ({ firstName: parts[0] ?? "", lastName: parts[1] ?? "", email: parts[2] ?? "", phone: parts[3] ?? "" }));
          dispatch({ type: "importContacts", rows });
          event.currentTarget.reset();
        }}
      >
        <h3>Import</h3>
        <textarea name="rows" placeholder={"First, Last, Email, Phone"} />
        <button className="btn secondary" type="submit">
          Import rows
        </button>
      </form>
      <ul className="plain-list">
        {state.contacts.map((contact) => (
          <li key={contact.id}>
            <label>
              <input type="checkbox" checked={picked.includes(contact.id)} onChange={() => toggle(contact.id)} />
              <strong>
                {contact.firstName} {contact.lastName}
              </strong>
              <small>
                {contact.company} · {contact.tags.join(", ") || "no tags"}
              </small>
            </label>
          </li>
        ))}
      </ul>
      {state.smartLists.length > 0 ? (
        <p className="quiet">Lists: {state.smartLists.map((list) => `${list.name} (${list.tag})`).join(", ")}</p>
      ) : null}
    </div>
  );
}

function OpportunityScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Opportunities</h2>
      <p className="quiet">Sales pipeline</p>
      <form
        className={ring(hintTarget, "deal-form")}
        data-hint="deal-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createOpportunity",
            contactId: String(form.get("contactId") ?? ""),
            name: String(form.get("name") ?? ""),
            stageId: String(form.get("stageId") ?? ""),
            value: Number(form.get("value") ?? 0),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>New deal</h3>
        <select name="contactId" required defaultValue="">
          <option value="" disabled>
            Contact
          </option>
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <input name="name" placeholder="Deal name" required />
        <select name="stageId" defaultValue="stage-booked">
          {state.stages.map((stage) => (
            <option key={stage.id} value={stage.id}>
              {stage.name}
            </option>
          ))}
        </select>
        <input name="value" type="number" min={0} placeholder="Value" required />
        <button className="btn" type="submit">
          Add deal
        </button>
      </form>
      <div className="kanban">
        {state.stages.map((stage) => (
          <section key={stage.id} className="kanban-col">
            <h3>{stage.name}</h3>
            {state.opportunities
              .filter((opp) => opp.stageId === stage.id)
              .map((opp) => (
                <article key={opp.id} className={hintTarget === opp.id ? "deal hint-ring" : "deal"} data-hint={opp.id}>
                  <strong>{opp.name}</strong>
                  <small>{nameOf(state, opp.contactId)}</small>
                  <label>
                    Value
                    <input
                      type="number"
                      value={opp.value}
                      onChange={(event) =>
                        dispatch({ type: "moveOpportunity", opportunityId: opp.id, stageId: opp.stageId, value: Number(event.target.value) })
                      }
                    />
                  </label>
                  <select value={opp.stageId} onChange={(event) => dispatch({ type: "moveOpportunity", opportunityId: opp.id, stageId: event.target.value, value: opp.value })}>
                    {state.stages.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function PaymentScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Payments</h2>
      <form
        className={ring(hintTarget, "product-form")}
        data-hint="product-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createProduct", name: String(form.get("name") ?? ""), price: Number(form.get("price") ?? 0) });
          event.currentTarget.reset();
        }}
      >
        <h3>Product</h3>
        <input name="name" placeholder="Product name" required />
        <input name="price" type="number" min={1} placeholder="Price" required />
        <button className="btn" type="submit">
          Save product
        </button>
      </form>
      <ul className="plain-list">
        {state.products.map((product) => (
          <li key={product.id}>
            <strong>{product.name}</strong>
            <small>${product.price}</small>
          </li>
        ))}
      </ul>
      <form
        className={ring(hintTarget, "invoice-form")}
        data-hint="invoice-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createInvoice",
            contactId: String(form.get("contactId") ?? ""),
            productId: String(form.get("productId") ?? ""),
            status: String(form.get("status") ?? "sent") as "draft" | "sent" | "paid",
          });
        }}
      >
        <h3>Invoice</h3>
        <select name="contactId" required defaultValue="">
          <option value="" disabled>
            Contact
          </option>
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <select name="productId" required defaultValue="">
          <option value="" disabled>
            Product
          </option>
          {state.products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue="sent">
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
        </select>
        <button className="btn" type="submit">
          Create invoice
        </button>
      </form>
      <form
        className={ring(hintTarget, "link-form")}
        data-hint="link-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createPaymentLink", name: String(form.get("name") ?? ""), productId: String(form.get("productId") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Payment link</h3>
        <input name="name" placeholder="Link name" required />
        <select name="productId" required defaultValue="">
          <option value="" disabled>
            Product
          </option>
          {state.products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
        <button className="btn secondary" type="submit">
          Create link
        </button>
      </form>
    </div>
  );
}

function MarketingScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Marketing</h2>
      <form
        className={ring(hintTarget, "campaign-form")}
        data-hint="campaign-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createCampaign",
            name: String(form.get("name") ?? ""),
            subject: String(form.get("subject") ?? ""),
            audienceTag: String(form.get("tag") ?? ""),
            status: String(form.get("status") ?? "draft") as "draft" | "scheduled",
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Email campaign</h3>
        <input name="name" placeholder="Campaign name" required />
        <input name="subject" placeholder="Subject" required />
        <input name="tag" placeholder="Audience tag" required />
        <select name="status" defaultValue="scheduled">
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
        <button className="btn" type="submit">
          Save campaign
        </button>
      </form>
      <form
        className={ring(hintTarget, "social-form")}
        data-hint="social-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createSocial",
            channel: String(form.get("channel") ?? "instagram"),
            body: String(form.get("body") ?? ""),
            when: String(form.get("when") ?? ""),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Social planner</h3>
        <select name="channel" defaultValue="instagram">
          <option value="instagram">Instagram</option>
          <option value="facebook">Facebook</option>
        </select>
        <textarea name="body" placeholder="Post" required />
        <input name="when" placeholder="Friday 9:00" required />
        <button className="btn secondary" type="submit">
          Schedule post
        </button>
      </form>
      <form
        className={ring(hintTarget, "email-template-form")}
        data-hint="email-template-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createEmailTemplate",
            name: String(form.get("name") ?? ""),
            subject: String(form.get("subject") ?? ""),
            body: String(form.get("body") ?? ""),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Email template</h3>
        <input name="name" placeholder="Template name" required />
        <input name="subject" placeholder="Subject" required />
        <textarea name="body" placeholder="Body" required />
        <button className="btn secondary" type="submit">
          Save template
        </button>
      </form>
      <ul className="plain-list">
        {state.campaigns.map((campaign) => (
          <li key={campaign.id}>
            <strong>{campaign.name}</strong>
            <small>
              {campaign.status} · {campaign.audienceTag}
            </small>
          </li>
        ))}
        {state.socialPosts.map((post) => (
          <li key={post.id}>
            <strong>{post.channel}</strong>
            <small>{post.when}</small>
          </li>
        ))}
        {state.emailTemplates.map((template) => (
          <li key={template.id}>
            <strong>{template.name}</strong>
            <small>{template.subject}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AutomationScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const [picked, setPicked] = useState("");
  const workflow = state.workflows.find((item) => item.id === picked) ?? state.workflows.at(-1);
  return (
    <div className="work">
      <h2>Automation</h2>
      <form
        className="sheet"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createWorkflow", name: String(form.get("name") ?? ""), trigger: String(form.get("trigger") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>New workflow</h3>
        <input name="name" placeholder="Name" required />
        <select name="trigger" defaultValue="form_submitted">
          <option value="form_submitted">Form submitted</option>
          <option value="pipeline_stage_changed">Pipeline stage changed</option>
          <option value="appointment_booked">Appointment booked</option>
          <option value="inbound_message">Inbound message</option>
        </select>
        <button className="btn" type="submit">
          Create workflow
        </button>
      </form>
      {state.workflows.length > 0 ? (
        <label>
          Editing
          <select value={workflow?.id ?? ""} onChange={(event) => setPicked(event.target.value)}>
            {state.workflows.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.status}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {workflow ? (
        <div className={ring(hintTarget, "workflow-builder")} data-hint="workflow-builder">
          <h3>
            {workflow.name} · {workflow.trigger} · {workflow.status}
          </h3>
          <ol>
            {workflow.steps.map((step, index) => (
              <li key={step.id}>
                {index + 1}. {step.type} {step.detail ? `· ${step.detail}` : ""}
                <button type="button" className="text-button" onClick={() => dispatch({ type: "removeWorkflowStep", workflowId: workflow.id, stepId: step.id })}>
                  Remove
                </button>
              </li>
            ))}
          </ol>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              dispatch({
                type: "addWorkflowStep",
                workflowId: workflow.id,
                stepType: String(form.get("stepType") ?? "send_sms") as StepType,
                detail: String(form.get("detail") ?? ""),
              });
              event.currentTarget.reset();
            }}
          >
            <select name="stepType" defaultValue="add_tag">
              <option value="add_tag">Add tag</option>
              <option value="send_sms">Send SMS</option>
              <option value="send_email">Send email</option>
              <option value="wait">Wait</option>
              <option value="if_else">If/else</option>
            </select>
            <input name="detail" placeholder="Detail, such as 1 day" />
            <button className="btn secondary" type="submit">
              Add step
            </button>
          </form>
          <button
            type="button"
            className={hintTarget === "workflow-publish" ? "btn hint-ring" : "btn"}
            data-hint="workflow-publish"
            onClick={() => dispatch({ type: "publishWorkflow", workflowId: workflow.id })}
          >
            Publish
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SitesScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const funnel = state.funnels.at(-1);
  return (
    <div className="work">
      <h2>Sites</h2>
      <form
        className={ring(hintTarget, "funnel-form")}
        data-hint="funnel-form"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "createFunnel", name: String(new FormData(event.currentTarget).get("name") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Funnel</h3>
        <input name="name" placeholder="Funnel name" required />
        <button className="btn" type="submit">
          Create funnel
        </button>
      </form>
      {funnel ? (
        <div className="sheet">
          <p>
            Adding steps to <strong>{funnel.name}</strong>
          </p>
          <div className="actions">
            <button type="button" className="btn secondary" onClick={() => dispatch({ type: "addFunnelStep", funnelId: funnel.id, name: "Opt-in", kind: "optin" })}>
              Add opt-in
            </button>
            <button type="button" className="btn secondary" onClick={() => dispatch({ type: "addFunnelStep", funnelId: funnel.id, name: "Thank you", kind: "thankyou" })}>
              Add thank-you
            </button>
            <button type="button" className="btn secondary" onClick={() => dispatch({ type: "addFunnelStep", funnelId: funnel.id, name: "Booking", kind: "calendar" })}>
              Add calendar
            </button>
          </div>
          <p className="quiet">{funnel.steps.map((step) => step.kind).join(" → ") || "No steps yet"}</p>
        </div>
      ) : null}
      <form
        className={ring(hintTarget, "form-builder")}
        data-hint="form-builder"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createForm",
            name: String(form.get("name") ?? ""),
            fields: String(form.get("fields") ?? "")
              .split(",")
              .map((field) => field.trim())
              .filter(Boolean),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Form</h3>
        <input name="name" placeholder="Form name" required />
        <input name="fields" placeholder="name, phone, email" required />
        <button className="btn secondary" type="submit">
          Save form
        </button>
      </form>
      <form
        className={ring(hintTarget, "survey-form")}
        data-hint="survey-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "createSurvey",
            name: String(form.get("name") ?? ""),
            questions: String(form.get("questions") ?? "")
              .split("|")
              .map((question) => question.trim())
              .filter(Boolean),
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Survey</h3>
        <input name="name" placeholder="Survey name" required />
        <input name="questions" placeholder="Question | Question | Question" required />
        <button className="btn secondary" type="submit">
          Save survey
        </button>
      </form>
      <form
        className={ring(hintTarget, "website-form")}
        data-hint="website-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createWebsite", name: String(form.get("name") ?? ""), published: form.get("published") === "on" });
          event.currentTarget.reset();
        }}
      >
        <h3>Website</h3>
        <input name="name" placeholder="Site name" required />
        <label>
          <input name="published" type="checkbox" defaultChecked /> Publish
        </label>
        <button className="btn secondary" type="submit">
          Save website
        </button>
      </form>
    </div>
  );
}

function MembershipScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Memberships</h2>
      <form
        className={ring(hintTarget, "course-form")}
        data-hint="course-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createCourse", name: String(form.get("name") ?? ""), published: form.get("published") === "on" });
          event.currentTarget.reset();
        }}
      >
        <h3>Course</h3>
        <input name="name" placeholder="Course name" required />
        <label>
          <input name="published" type="checkbox" defaultChecked /> Publish
        </label>
        <button className="btn" type="submit">
          Save course
        </button>
      </form>
      <ul className="plain-list">
        {state.courses.map((course) => (
          <li key={course.id}>
            <strong>{course.name}</strong>
            <small>{course.published ? "Published" : "Draft"}</small>
          </li>
        ))}
      </ul>
      <form
        className={ring(hintTarget, "offer-form")}
        data-hint="offer-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "createOffer", name: String(form.get("name") ?? ""), courseId: String(form.get("courseId") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Offer</h3>
        <input name="name" placeholder="Offer name" required />
        <select name="courseId" required defaultValue="">
          <option value="" disabled>
            Course
          </option>
          {state.courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
        <button className="btn secondary" type="submit">
          Save offer
        </button>
      </form>
    </div>
  );
}

function ReputationScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Reputation</h2>
      <form
        className={ring(hintTarget, "review-request")}
        data-hint="review-request"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "requestReview", contactId: String(new FormData(event.currentTarget).get("contactId") ?? "") });
        }}
      >
        <h3>Request a review</h3>
        <select name="contactId" required defaultValue="contact-maria">
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <button className="btn" type="submit">
          Send request
        </button>
      </form>
      <form
        className={ring(hintTarget, "review-log")}
        data-hint="review-log"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "logReview", contactId: String(form.get("contactId") ?? ""), rating: Number(form.get("rating") ?? 5) });
        }}
      >
        <h3>Log a review</h3>
        <select name="contactId" required defaultValue="contact-jordan">
          {state.contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </select>
        <input name="rating" type="number" min={1} max={5} defaultValue={5} />
        <button className="btn secondary" type="submit">
          Save rating
        </button>
      </form>
      <ul className="plain-list">
        {state.reviews.map((review) => (
          <li key={review.id}>
            <strong>{nameOf(state, review.contactId)}</strong>
            <small>
              {review.status}
              {review.rating ? ` · ${review.rating} stars` : ""}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReportingScreen() {
  const { state, dispatch, hintTarget } = useBox();
  const won = state.opportunities.filter((opp) => opp.status === "won");
  const wonValue = won.reduce((sum, opp) => sum + opp.value, 0);
  return (
    <div className="work">
      <h2>Reporting</h2>
      <div className="stat-row">
        <article className="stat">
          <span>Contacts</span>
          <strong>{state.contacts.length}</strong>
        </article>
        <article className="stat">
          <span>Won value</span>
          <strong>{wonValue}</strong>
        </article>
        <article className="stat">
          <span>Published workflows</span>
          <strong>{state.workflows.filter((item) => item.status === "published").length}</strong>
        </article>
      </div>
      <form
        className={ring(hintTarget, "report-form")}
        data-hint="report-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "saveReport",
            name: String(form.get("name") ?? ""),
            range: String(form.get("range") ?? "7d") as SandboxState["dashboard"]["range"],
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Save a report</h3>
        <input name="name" placeholder="Report name" required />
        <select name="range" defaultValue="7d">
          <option value="today">Today</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
        <button className="btn" type="submit">
          Save report
        </button>
      </form>
      <ul className="plain-list">
        {state.reports.map((report) => (
          <li key={report.id}>
            <strong>{report.name}</strong>
            <small>{report.range}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SettingsScreen() {
  const { state, dispatch, hintTarget } = useBox();
  return (
    <div className="work">
      <h2>Settings</h2>
      <form
        className={ring(hintTarget, "business-form")}
        data-hint="business-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "updateBusiness",
            phone: String(form.get("phone") ?? ""),
            timezone: String(form.get("timezone") ?? ""),
            email: String(form.get("email") ?? ""),
            address: String(form.get("address") ?? ""),
          });
        }}
      >
        <h3>Business profile</h3>
        <p className="quiet">{state.business.name}</p>
        <input name="phone" defaultValue={state.business.phone} />
        <select name="timezone" defaultValue={state.business.timezone}>
          <option value="America/New_York">America/New_York</option>
          <option value="America/Chicago">America/Chicago</option>
          <option value="America/Denver">America/Denver</option>
          <option value="America/Los_Angeles">America/Los_Angeles</option>
        </select>
        <input name="email" defaultValue={state.business.email} />
        <input name="address" defaultValue={state.business.address} />
        <button className="btn" type="submit">
          Save profile
        </button>
      </form>
      <form
        className={ring(hintTarget, "user-form")}
        data-hint="user-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({
            type: "addUser",
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            role: String(form.get("role") ?? "user") as "admin" | "user",
          });
          event.currentTarget.reset();
        }}
      >
        <h3>Users</h3>
        <input name="name" placeholder="Name" required />
        <input name="email" placeholder="Email" required />
        <select name="role" defaultValue="user">
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button className="btn secondary" type="submit">
          Add user
        </button>
      </form>
      <ul className="plain-list">
        {state.users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong>
            <small>
              {user.role} · {user.email}
            </small>
          </li>
        ))}
      </ul>
      <form
        className={ring(hintTarget, "phone-form")}
        data-hint="phone-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "addPhone", number: String(form.get("number") ?? ""), label: String(form.get("label") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Phone numbers</h3>
        <input name="label" placeholder="Label" required />
        <input name="number" placeholder="Number" required />
        <button className="btn secondary" type="submit">
          Add number
        </button>
      </form>
      <form
        className={ring(hintTarget, "value-form")}
        data-hint="value-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          dispatch({ type: "addCustomValue", key: String(form.get("key") ?? ""), value: String(form.get("value") ?? "") });
          event.currentTarget.reset();
        }}
      >
        <h3>Custom values</h3>
        <input name="key" placeholder="Key" required />
        <input name="value" placeholder="Value" required />
        <button className="btn secondary" type="submit">
          Add value
        </button>
      </form>
      <div className="sheet">
        <h3>Integrations</h3>
        {state.integrations.map((item) => (
          <p key={item.id}>
            {item.name} · {item.connected ? "Connected" : "Off"}
            {item.connected ? null : (
              <button
                type="button"
                className={hintTarget === `integration-${item.id}` ? "btn hint-ring" : "btn secondary"}
                data-hint={`integration-${item.id}`}
                onClick={() => dispatch({ type: "connectIntegration", integrationId: item.id })}
              >
                Connect
              </button>
            )}
          </p>
        ))}
      </div>
    </div>
  );
}
