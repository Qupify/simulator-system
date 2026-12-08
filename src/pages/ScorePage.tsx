import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatWhen, initials, type Simulation } from "../api.ts";
import { ErrorNote, Loading, Meter } from "../ui.tsx";

export function ScorePage() {
  const { simulationId } = useParams();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!simulationId) return;
    api<{ simulation: Simulation }>(`/api/simulations/${simulationId}`)
      .then((data) => setSimulation(data.simulation))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the scorecard."));
  }, [simulationId]);

  if (error) return <ErrorNote message={error} />;
  if (!simulation) return <Loading label="Pulling the scorecard…" />;
  const card = simulation.scorecard;
  if (!card) {
    return (
      <div className="stack">
        <h1>This call isn’t scored yet.</h1>
        <Link className="btn" to={`/calls/${simulation.id}`}>
          Return to the call
        </Link>
      </div>
    );
  }

  return (
    <div className="stack score">
      <p className="eyebrow">
        <Link to="/practice">Practice</Link>
      </p>
      <header className="score-head">
        <div>
          <h1>{simulation.scenario.persona.name}</h1>
          <p>
            {simulation.scenario.title} · {formatWhen(simulation.startedAt)}
          </p>
          <p className="quiet" data-testid="score-source" data-source={card.source}>
            {card.source === "ai" ? "Scored by the coaching model." : "Scored with the built-in rubric."}
          </p>
        </div>
        <p className="overall" data-testid="overall-score">
          <strong>{card.overall}</strong>
          <span>out of 100</span>
        </p>
      </header>
      <p className="lede">{card.summary}</p>
      <section className="meters">
        <Meter label="Rapport" value={card.rapport} />
        <Meter label="Discovery" value={card.discovery} />
        <Meter label="Objections" value={card.objections} />
        <Meter label="Value" value={card.value} />
        <Meter label="Close" value={card.closing} />
      </section>
      <div className="split">
        <section>
          <h2>What worked</h2>
          {card.strengths.length === 0 ? <p className="quiet">Nothing cleared the bar yet. Read the fixes and run it again.</p> : null}
          <ul>
            {card.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Fix next</h2>
          <ul>
            {card.improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      {card.evidence && card.evidence.length > 0 ? (
        <section>
          <h2>From the call</h2>
          <ul>
            {card.evidence.map((quote) => (
              <li key={quote}>{quote}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        <h2>Lines to try</h2>
        <div className="lines">
          {card.betterLines.map((line) => (
            <blockquote key={line.line}>
              <span>{line.moment}</span>
              <p>{line.line}</p>
            </blockquote>
          ))}
        </div>
      </section>
      <section>
        <h2>Transcript</h2>
        <div className="transcript flat">
          {simulation.messages.map((message) => (
            <article key={message.id} className={`bubble ${message.role}`}>
              <span className="avatar" aria-hidden="true">
                {message.role === "prospect" ? initials(simulation.scenario.persona.name) : "You"}
              </span>
              <p>{message.content}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="actions">
        <Link className="btn" to={`/practice/${simulation.scenario.id}`}>
          Run it again
        </Link>
        <Link className="btn secondary" to="/team">
          Team board
        </Link>
      </div>
    </div>
  );
}
