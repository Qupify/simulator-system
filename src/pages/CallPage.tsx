import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, initials, type Simulation } from "../api.ts";
import { ErrorNote, LevelPill, Loading, sourceLabel } from "../ui.tsx";

type SpeechRec = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): (new () => SpeechRec) | null {
  const host = window as Window & { webkitSpeechRecognition?: new () => SpeechRec };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRec;
    webkitSpeechRecognition?: new () => SpeechRec;
  }
}

export function CallPage() {
  const { simulationId } = useParams();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [ending, setEnding] = useState(false);
  const [listening, setListening] = useState(false);
  const [speak, setSpeak] = useState(() => sessionStorage.getItem("lp7-speak") === "1");
  const bottom = useRef<HTMLDivElement | null>(null);
  const heard = useRef<string | null>(null);
  const primed = useRef(false);
  const rec = useRef<SpeechRec | null>(null);

  useEffect(() => {
    if (!simulationId) return;
    api<{ simulation: Simulation }>(`/api/simulations/${simulationId}`)
      .then((data) => setSimulation(data.simulation))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the call."));
  }, [simulationId]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [simulation?.messages.length]);

  useEffect(() => {
    if (!simulation || !speak || !("speechSynthesis" in window)) return;
    const latest = [...simulation.messages].reverse().find((message) => message.role === "prospect");
    if (!latest) return;
    if (!primed.current) {
      primed.current = true;
      heard.current = latest.id;
      return;
    }
    if (heard.current === latest.id) return;
    heard.current = latest.id;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(latest.content);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }, [simulation, speak]);

  useEffect(() => {
    return () => {
      rec.current?.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (error) return <ErrorNote message={error} />;
  if (!simulation) return <Loading label="Connecting the call…" />;

  const traineeTurns = simulation.messages.filter((message) => message.role === "trainee").length;
  const prospect = simulation.scenario.persona;
  const mode = sourceLabel(simulation.aiReplies, simulation.scriptReplies);

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setError("");
    setDraft("");
    try {
      const result = await api<{ simulation: Simulation }>(`/api/simulations/${simulation!.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setSimulation(result.simulation);
    } catch (caught) {
      setDraft(text);
      setError(caught instanceof Error ? caught.message : "The line didn’t send.");
    } finally {
      setSending(false);
    }
  }

  async function endCall() {
    setEnding(true);
    setError("");
    try {
      await api(`/api/simulations/${simulation!.id}/complete`, { method: "POST" });
      navigate(`/calls/${simulation!.id}/score`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not score the call.");
      setEnding(false);
    }
  }

  function toggleMic() {
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    if (listening && rec.current) {
      rec.current.stop();
      setListening(false);
      return;
    }
    const next = new Ctor();
    next.lang = "en-US";
    next.interimResults = false;
    next.onresult = (event) => {
      const said = event.results[0]?.[0]?.transcript ?? "";
      setDraft((current) => (current ? `${current} ${said}` : said));
    };
    next.onerror = () => setListening(false);
    next.onend = () => setListening(false);
    rec.current = next;
    next.start();
    setListening(true);
  }

  function toggleSpeak() {
    const next = !speak;
    setSpeak(next);
    sessionStorage.setItem("lp7-speak", next ? "1" : "0");
    if (!next && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  return (
    <div className="call">
      <header className="call-head">
        <div>
          <p className="eyebrow">
            <Link to="/practice">Practice</Link>
          </p>
          <h1>{prospect.name}</h1>
          <p>
            {prospect.role}, {prospect.business}
          </p>
        </div>
        <div className="call-meta">
          <LevelPill level={simulation.scenario.difficulty} />
          <span className="pill" data-testid="call-mode">
            {mode}
          </span>
        </div>
      </header>
      {simulation.scriptReplies > 0 && simulation.aiReplies === 0 ? (
        <p className="banner">
          Practice script is on because Workers AI is not answering this call. The prospect follows a coaching script, and the scorecard uses the built-in rubric.
        </p>
      ) : null}
      <div className="call-layout">
        <section className="transcript" aria-live="polite">
          <p className="setting">{simulation.scenario.setting}</p>
          {simulation.messages.map((message) => (
            <article key={message.id} className={`bubble ${message.role}`}>
              <span className="avatar" aria-hidden="true">
                {message.role === "prospect" ? initials(prospect.name) : "You"}
              </span>
              <div>
                <p>{message.content}</p>
                {message.source === "script" ? <small>Practice script</small> : null}
              </div>
            </article>
          ))}
          {sending ? <p className="quiet typing">{prospect.name.split(" ")[0]} is thinking…</p> : null}
          <div ref={bottom} />
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <label className="sr" htmlFor="turn">
              Your line
            </label>
            <textarea
              id="turn"
              data-testid="composer"
              rows={3}
              value={draft}
              placeholder={`Talk to ${prospect.name.split(" ")[0]}…`}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
            />
            <div className="composer-actions">
              <button className="btn" type="submit" data-testid="send-turn" disabled={sending || !draft.trim()}>
                Send
              </button>
              {recognitionCtor() ? (
                <button className="btn secondary" type="button" onClick={toggleMic} aria-pressed={listening}>
                  {listening ? "Stop mic" : "Mic"}
                </button>
              ) : (
                <span className="quiet">Voice input needs Chrome or Edge.</span>
              )}
              {"speechSynthesis" in window ? (
                <button className="btn secondary" type="button" onClick={toggleSpeak} aria-pressed={speak}>
                  {speak ? "Voice replies on" : "Voice replies off"}
                </button>
              ) : null}
              <button
                className="btn copper"
                type="button"
                data-testid="end-call"
                onClick={() => void endCall()}
                disabled={ending || traineeTurns === 0}
              >
                {ending ? "Scoring…" : "End and score"}
              </button>
            </div>
            {error ? <ErrorNote message={error} /> : null}
          </form>
        </section>
        <aside className="call-side">
          <h2>Your job</h2>
          <ul>
            {simulation.scenario.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
          <p>
            <strong>Watch for:</strong> {simulation.scenario.objectionFocus}
          </p>
          <p className="quiet">{prospect.context}</p>
          {simulation.status === "completed" ? (
            <Link className="btn" to={`/calls/${simulation.id}/score`}>
              View scorecard
            </Link>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
