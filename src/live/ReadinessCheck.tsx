import type { MicroPrompt, ReadinessCheck as Readiness } from "../../shared/live/practice.ts";

export function ReadinessCheck({
  check,
  selected,
  onPick,
}: {
  check: Readiness;
  selected: number | null;
  onPick: (index: number) => void;
}) {
  const answered = selected !== null;
  return (
    <section className="quiz" data-testid="readiness-check">
      <p className="eyebrow">Readiness check</p>
      <h2>{check.prompt}</h2>
      <div className="choice-list">
        {check.choices.map((choice, index) => {
          const picked = selected === index;
          const right = answered && index === check.answer;
          const wrong = answered && picked && index !== check.answer;
          return (
            <button
              key={choice}
              type="button"
              className={`choice${picked ? " picked" : ""}${right ? " right" : ""}${wrong ? " wrong" : ""}`}
              onClick={() => onPick(index)}
              disabled={answered}
            >
              {choice}
            </button>
          );
        })}
      </div>
      {answered ? <p className="explain">{check.explanation}</p> : null}
    </section>
  );
}

export function MicroPromptCard({
  prompt,
  passed,
  picked,
  onPick,
}: {
  prompt: MicroPrompt;
  passed: boolean;
  picked: number | null;
  onPick: (index: number) => void;
}) {
  const answered = picked !== null;
  return (
    <section className="quiz micro-prompt" data-testid="micro-prompt">
      <p className="eyebrow">Quick check</p>
      <h2>{prompt.prompt}</h2>
      <div className="choice-list">
        {prompt.choices.map((choice, index) => {
          const isPicked = picked === index;
          const right = (passed || answered) && index === prompt.answer;
          const wrong = answered && isPicked && index !== prompt.answer;
          return (
            <button
              key={choice}
              type="button"
              className={`choice${isPicked ? " picked" : ""}${right && (passed || isPicked) ? " right" : ""}${wrong ? " wrong" : ""}`}
              onClick={() => onPick(index)}
              disabled={passed}
            >
              {choice}
            </button>
          );
        })}
      </div>
      {passed || answered ? <p className="explain">{prompt.explanation}</p> : null}
    </section>
  );
}
