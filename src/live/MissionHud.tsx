import { formatElapsed } from "./practiceStore.ts";

export function MissionHud({
  practicePercent,
  xp,
  streak,
  elapsedMs,
  url,
}: {
  practicePercent: number;
  xp: number;
  streak: number;
  elapsedMs: number;
  url: string;
}) {
  return (
    <div className="mission-hud" data-testid="mission-hud">
      <div>
        <span>Practice</span>
        <strong>{practicePercent}%</strong>
      </div>
      <div>
        <span>XP</span>
        <strong>{xp}</strong>
      </div>
      <div>
        <span>Streak</span>
        <strong>{streak}</strong>
      </div>
      <div>
        <span>Time</span>
        <strong>{formatElapsed(elapsedMs)}</strong>
      </div>
      <a className="btn" href={url} target="_blank" rel="noreferrer" data-testid="open-lp7">
        Open LP7 Demo
      </a>
    </div>
  );
}

export function StepStepper({
  steps,
  active,
  unlocked,
  done,
  onSelect,
}: {
  steps: string[];
  active: number;
  unlocked: number;
  done: boolean[];
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="step-stepper" data-testid="step-stepper">
      {steps.map((step, index) => {
        const state = done[index] ? "done" : index === active ? "active" : index <= unlocked ? "open" : "upcoming";
        return (
          <li key={step}>
            <button
              type="button"
              className={`step-chip ${state}`}
              disabled={index > unlocked}
              aria-current={index === active ? "step" : undefined}
              onClick={() => onSelect(index)}
            >
              <span>{index + 1}</span>
              <small>{step}</small>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
