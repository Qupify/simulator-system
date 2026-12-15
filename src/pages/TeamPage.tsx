import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatWhen, type TeamResponse, type TraineeDetail } from "../api.ts";
import { useAuth } from "../auth.tsx";
import { ErrorNote, Loading } from "../ui.tsx";

export function TeamPage() {
  const auth = useAuth();
  const [data, setData] = useState<TeamResponse | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<TeamResponse>("/api/team")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the team."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data || auth.status !== "ready") return <Loading label="Loading the board…" />;
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Team</p>
        <h1>Who is putting the work in.</h1>
        <p className="lede">Role-play scores, Live GHL, and the Sales Academy. Same name, same profile.</p>
      </header>
      <div className="people">
        {data.trainees.map((person) => {
          const mine = person.id === auth.trainee.id;
          return (
            <Link key={person.id} to={`/team/${person.id}`} className="person">
              <div className="person-top">
                <strong>
                  {person.name}
                  {mine ? " · you" : ""}
                </strong>
                <small>Last on {formatWhen(person.lastSeenAt)}</small>
              </div>
              <dl>
                <div>
                  <dt>Calls</dt>
                  <dd>{person.simulationsCompleted}</dd>
                </div>
                <div>
                  <dt>Call avg</dt>
                  <dd>{person.simulationAverage === null ? "—" : person.simulationAverage}</dd>
                </div>
                <div>
                  <dt>Live GHL</dt>
                  <dd>{person.livePassed}{person.liveAverage === null ? "" : ` · ${person.liveAverage}`}</dd>
                </div>
                <div>
                  <dt>Course</dt>
                  <dd>{person.courseDone}/{person.courseTotal}</dd>
                </div>
              </dl>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function TraineePage() {
  const { traineeId } = useParams();
  const [data, setData] = useState<TraineeDetail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!traineeId) return;
    api<TraineeDetail>(`/api/team/${traineeId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load that profile."));
  }, [traineeId]);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;
  const scores = data.simulations.map((sim) => sim.overall).filter((score): score is number => score !== null);
  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/team">Team</Link>
      </p>
      <header className="hero">
        <h1>{data.trainee.name}</h1>
        <p className="lede">
          {data.simulations.length} scored calls · on the floor since {formatWhen(data.trainee.createdAt)}
        </p>
      </header>
      {scores.length > 0 ? <Trend scores={scores} /> : <p className="quiet">No scored calls yet.</p>}
      <section>
        <h2>Live GHL</h2>
        {data.liveMissions.length === 0 ? (
          <p className="quiet">No live attempts yet.</p>
        ) : (
          <ul className="plain-list">
            {data.liveMissions.map((mission) => (
              <li key={mission.id}>
                <span>
                  <strong>{mission.title}</strong>
                  <small>
                    Live GHL · {mission.mode === "self" ? "Self-check" : "API check"} · {mission.status}
                    {mission.score === null ? "" : ` · ${mission.score}`} · {mission.marker}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Course</h2>
        {data.course.length === 0 ? (
          <p className="quiet">No course pieces yet.</p>
        ) : (
          <ul className="plain-list">
            {data.course.map((piece) => (
              <li key={piece.id}>
                <span>
                  <strong>{piece.title}</strong>
                  <small>
                    {piece.kind} · {piece.status}
                    {piece.bestScore === null ? "" : ` · best ${piece.bestScore}`}
                    {piece.attempts ? ` · ${piece.attempts}` : ""}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Calls over time</h2>
        {data.simulations.length === 0 ? (
          <p className="quiet">Nothing scored.</p>
        ) : (
          <ul className="plain-list">
            {data.simulations.map((sim) => (
              <li key={sim.id}>
                <Link to={`/calls/${sim.id}/score`}>
                  <strong>{sim.title}</strong>
                  <small>
                    {formatWhen(sim.startedAt)} · {sim.overall ?? "—"}
                    {sim.source === "rules" ? " · rubric" : sim.source === "ai" ? " · model" : ""}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Trend({ scores }: { scores: number[] }) {
  const width = 320;
  const height = 88;
  const step = scores.length === 1 ? 0 : width / (scores.length - 1);
  const points = scores
    .map((score, index) => {
      const x = index * step;
      const y = height - 8 - (score / 100) * (height - 16);
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg className="trend" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Call scores: ${scores.join(", ")}`}>
      <polyline points={points} />
    </svg>
  );
}
