import { useState } from "react";
import { Navigate } from "react-router-dom";
import { api, type Trainee } from "../api.ts";
import { useAuth } from "../auth.tsx";
import { ErrorNote } from "../ui.tsx";

export function JoinPage() {
  const auth = useAuth();
  const [name, setName] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (auth.status === "ready") return <Navigate to="/" replace />;
  if (auth.status === "loading") {
    return (
      <div className="gate">
        <p className="loading">Opening the floor…</p>
      </div>
    );
  }
  if (auth.status === "error") {
    return (
      <div className="gate">
        <p className="eyebrow">LoyaltyPower7</p>
        <h1>The floor didn’t open.</h1>
        <ErrorNote message={auth.message} />
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await api<{ trainee: Trainee }>("/api/auth/join", {
        method: "POST",
        body: JSON.stringify({ name, accessCode }),
      });
      auth.setTrainee(result.trainee);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not join.");
      setPending(false);
    }
  }

  return (
    <div className="join">
      <section className="join-copy">
        <p className="eyebrow">LoyaltyPower7 · Sales floor</p>
        <h1>Practice the call before you make it.</h1>
        <p className="lede">
          Learn GoHighLevel the way this team actually sells, then rehearse the conversation with a prospect who pushes back.
        </p>
        <ul className="join-points">
          <li>Step-through modules on sub-accounts, pipelines, calendars, and follow-up.</li>
          <li>Role-play cold calls, inbound leads, demos, objections, and the close.</li>
          <li>Leave with a scorecard: what landed, what to say next time, and the transcript.</li>
        </ul>
      </section>
      <form className="join-card" onSubmit={(event) => void submit(event)}>
        <h2>Take your place</h2>
        <p>Use the same name each time. That’s your profile.</p>
        <label>
          Your name
          <input
            data-testid="join-name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={40}
          />
        </label>
        <label>
          Team access code
          <input
            data-testid="join-code"
            type="password"
            autoComplete="off"
            value={accessCode}
            onChange={(event) => setAccessCode(event.target.value)}
            required={auth.accessCodeRequired}
            placeholder={auth.accessCodeRequired ? "Required" : "Optional"}
          />
        </label>
        {error ? <ErrorNote message={error} /> : null}
        <button className="btn" type="submit" data-testid="join-submit" disabled={pending}>
          {pending ? "Checking you in…" : "Enter the floor"}
        </button>
      </form>
    </div>
  );
}
