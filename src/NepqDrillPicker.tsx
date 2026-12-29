import { NEPQ_OBJECTIONS, type NepqDrillMode, type NepqObjectionId } from "../shared/nepq-objections.ts";

export type DrillChoice = {
  mode: NepqDrillMode;
  objection: NepqObjectionId;
};

export function NepqDrillPicker({
  value,
  onChange,
}: {
  value: DrillChoice;
  onChange: (next: DrillChoice) => void;
}) {
  return (
    <section className="nepq-picker" data-testid="nepq-drill-picker">
      <h2>Choose the drill</h2>
      <div className="nepq-guide-tabs">
        <button
          type="button"
          className={`btn small${value.mode === "single" ? "" : " secondary"}`}
          data-testid="nepq-mode-single"
          onClick={() => onChange({ ...value, mode: "single" })}
        >
          One objection
        </button>
        <button
          type="button"
          className={`btn small${value.mode === "random" ? "" : " secondary"}`}
          data-testid="nepq-mode-random"
          onClick={() => onChange({ ...value, mode: "random" })}
        >
          Random objection
        </button>
        <button
          type="button"
          className={`btn small${value.mode === "multi" ? "" : " secondary"}`}
          data-testid="nepq-mode-multi"
          onClick={() => onChange({ ...value, mode: "multi" })}
        >
          Multi-objection drill
        </button>
      </div>
      {value.mode === "single" ? (
        <div className="nepq-objection-grid">
          {NEPQ_OBJECTIONS.map((objection) => (
            <button
              key={objection.id}
              type="button"
              className={`nepq-objection-pick${value.objection === objection.id ? " active" : ""}`}
              data-testid={`nepq-pick-${objection.id}`}
              onClick={() => onChange({ mode: "single", objection: objection.id })}
            >
              <strong>{objection.id}</strong>
              <span>“{objection.title}”</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="quiet">
          {value.mode === "random"
            ? "The prospect draws one of the nine objections when the call starts."
            : "The prospect raises three objections in one call. Handle each with the six-step pattern."}
        </p>
      )}
    </section>
  );
}
