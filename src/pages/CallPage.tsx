import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, initials, type Simulation } from "../api.ts";
import { NepqScriptGuide } from "../NepqScriptGuide.tsx";
import { ErrorNote, LevelPill, Loading, sourceLabel } from "../ui.tsx";
import { VoiceCall } from "./VoiceCall.tsx";

export function CallPage() {
  const { simulationId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [ending, setEnding] = useState(false);
  const [sendError, setSendError] = useState("");
  const [failedText, setFailedText] = useState("");
  const [notice, setNotice] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const requested = params.get("mode") === "call" ? "call" : params.get("mode") === "chat" ? "chat" : "";
  const mode = requested || (simulationId ? sessionStorage.getItem(`lp7-mode-${simulationId}`) : "") || "chat";

  useEffect(() => {
    if (simulationId && requested) sessionStorage.setItem(`lp7-mode-${simulationId}`, requested);
  }, [simulationId, requested]);

  useEffect(() => {
    if (!simulationId) return;
    api<{ simulation: Simulation }>(`/api/simulations/${simulationId}`)
      .then((data) => setSimulation(data.simulation))
      .catch((caught: unknown) => setLoadError(caught instanceof Error ? caught.message : "Could not load the call."));
  }, [simulationId]);

  useEffect(() => {
    if (!sending) {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), 3000);
    return () => window.clearTimeout(timer);
  }, [sending]);

  if (loadError) return <ErrorNote message={loadError} />;
  if (!simulation) return <Loading label="Connecting…" />;

  const prospect = simulation.scenario.persona;
  const first = prospect.name.split(" ")[0] ?? prospect.name;
  const traineeTurns = simulation.messages.filter((message) => message.role === "trainee").length;

  async function hangUp() {
    setEnding(true);
    setSendError("");
    try {
      await api(`/api/simulations/${simulation!.id}/complete`, { method: "POST" });
      navigate(`/calls/${simulation!.id}/score`);
    } catch (caught) {
      setSendError(caught instanceof Error ? caught.message : "Could not score the call.");
      setEnding(false);
    }
  }

  async function sendText(text: string) {
    const line = text.trim();
    if (!line || sending) return;
    setSending(true);
    setSendError("");
    setFailedText("");
    setDraft("");
    setNotice("");
    try {
      const result = await api<{ simulation: Simulation; aiFallback: string | null }>(`/api/simulations/${simulation!.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text: line }),
      });
      setSimulation(result.simulation);
      if (result.aiFallback) setNotice(result.aiFallback);
    } catch (caught) {
      setDraft(line);
      setFailedText(line);
      setSendError(caught instanceof Error ? caught.message : "The line didn’t send.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="call">
      <header className="call-head">
        <div>
          <p className="eyebrow">
            <Link to="/practice">Practice</Link> · {mode === "call" ? "Call" : "Chat"}
          </p>
          <h1>{prospect.name}</h1>
          <p>
            {prospect.role}, {prospect.business}
          </p>
        </div>
        <div className="call-meta">
          <LevelPill level={simulation.scenario.difficulty} />
          <span className="pill" data-testid="call-mode">
            {sourceLabel(simulation.aiReplies, simulation.scriptReplies)}
          </span>
        </div>
      </header>
      {simulation.scriptReplies > 0 && simulation.aiReplies === 0 ? (
        <p className="banner">
          Practice script is on because Workers AI is not answering. The prospect follows a coaching script, and the scorecard uses the built-in rubric.
        </p>
      ) : null}
      {simulation.scriptGuide ? <NepqScriptGuide open={guideOpen} onToggle={() => setGuideOpen((open) => !open)} /> : null}
      {mode === "call" ? (
        <VoiceCall simulation={simulation} onSimulation={setSimulation} onHangup={() => void hangUp()} ending={ending} />
      ) : (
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
            {sending ? (
              <p className="quiet typing" data-testid="prospect-thinking">
                {first} is thinking…{slow ? " This is taking longer than usual." : ""}
              </p>
            ) : null}
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void sendText(draft);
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
                placeholder={`Message ${first}…`}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendText(draft);
                  }
                }}
              />
              <div className="composer-actions">
                <button className="btn" type="submit" data-testid="send-turn" disabled={sending || !draft.trim()}>
                  Send
                </button>
                {failedText ? (
                  <button className="btn secondary" type="button" data-testid="retry-turn" onClick={() => void sendText(failedText)} disabled={sending}>
                    Retry
                  </button>
                ) : null}
                <button className="btn copper" type="button" data-testid="end-call" onClick={() => void hangUp()} disabled={ending || traineeTurns === 0}>
                  {ending ? "Scoring…" : "End and score"}
                </button>
              </div>
              {sendError ? <ErrorNote message={sendError} /> : null}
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
          </aside>
        </div>
      )}
      {mode === "call" && sendError ? <ErrorNote message={sendError} /> : null}
      {notice ? <p className="banner">{notice}</p> : null}
    </div>
  );
}
