import type { Level } from "./api.ts";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p className="loading" role="status">
      {label}
    </p>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="error" role="alert">
      {message}
    </p>
  );
}

export function LevelPill({ level }: { level: Level }) {
  return <span className={`pill level-${level.toLowerCase()}`}>{level}</span>;
}

export function Meter({ label, value }: { label: string; value: number }) {
  const tone = value >= 75 ? "good" : value >= 50 ? "mid" : "low";
  return (
    <div className="meter">
      <div className="meter-label">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="meter-track" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <span className={`meter-fill ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function sourceLabel(aiReplies: number, scriptReplies: number): string {
  if (aiReplies > 0 && scriptReplies > 0) return "Mixed";
  if (aiReplies > 0) return "AI prospect";
  if (scriptReplies > 0) return "Practice script";
  return "Live call";
}
