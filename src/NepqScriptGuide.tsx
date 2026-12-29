import { useState } from "react";
import {
  NEPQ_OBJECTIONS,
  NEPQ_SIX_STEP_PATTERN,
  objectionCopyText,
  patternCopyText,
  type NepqObjection,
} from "../shared/nepq-objections.ts";

export function NepqScriptGuide({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  const [copied, setCopied] = useState("");
  const [active, setActive] = useState<string>("pattern");

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  }

  return (
    <aside className={`nepq-guide${open ? " open" : ""}`} data-testid="nepq-script-guide">
      <div className="nepq-guide-bar">
        <button className="btn secondary" type="button" data-testid="nepq-script-guide-toggle" onClick={onToggle} aria-expanded={open}>
          {open ? "Hide NEPQ Script Guide" : "NEPQ Script Guide"}
        </button>
        <p className="quiet">Peek at the six-step pattern, or hide it for unassisted test mode.</p>
      </div>
      {open ? (
        <div className="nepq-guide-body" data-testid="nepq-script-guide-body">
          <div className="nepq-guide-tabs">
            <button
              type="button"
              className={`btn small${active === "pattern" ? "" : " secondary"}`}
              data-testid="nepq-guide-pattern"
              onClick={() => setActive("pattern")}
            >
              Six-step pattern
            </button>
            {NEPQ_OBJECTIONS.map((objection) => (
              <button
                key={objection.id}
                type="button"
                className={`btn small${active === objection.id ? "" : " secondary"}`}
                data-testid={`nepq-guide-${objection.id}`}
                onClick={() => setActive(objection.id)}
              >
                {objection.id}
              </button>
            ))}
          </div>
          {active === "pattern" ? (
            <PatternPanel copied={copied === "pattern"} onCopy={() => void copy("pattern", patternCopyText())} />
          ) : (
            <ObjectionPanel
              objection={NEPQ_OBJECTIONS.find((item) => item.id === active) ?? NEPQ_OBJECTIONS[0]!}
              copied={copied === active}
              onCopy={(objection) => void copy(objection.id, objectionCopyText(objection))}
            />
          )}
        </div>
      ) : null}
    </aside>
  );
}

function PatternPanel({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <div data-testid="nepq-pattern-panel">
      <h2>The six-step pattern (use on every objection)</h2>
      <ol className="nepq-steps">
        {NEPQ_SIX_STEP_PATTERN.map((step) => (
          <li key={step.n}>
            <strong>
              {step.n}. {step.name}
            </strong>{" "}
            <span className="quiet">({step.tone})</span>
            <p>{step.say}</p>
            {step.note ? <p className="quiet">{step.note}</p> : null}
          </li>
        ))}
      </ol>
      <button className="btn small" type="button" data-testid="nepq-copy-pattern" onClick={onCopy}>
        {copied ? "Copied" : "Copy pattern"}
      </button>
    </div>
  );
}

function ObjectionPanel({
  objection,
  copied,
  onCopy,
}: {
  objection: NepqObjection;
  copied: boolean;
  onCopy: (objection: NepqObjection) => void;
}) {
  return (
    <div data-testid={`nepq-objection-panel-${objection.id}`}>
      <h2>
        {objection.id} · “{objection.title}”
      </h2>
      {objection.tracks.map((track) => (
        <blockquote key={track.label}>
          <span>{track.label}</span>
          <p>{track.say}</p>
        </blockquote>
      ))}
      {objection.rule ? <p className="academy-rule">{objection.rule}</p> : null}
      <button className="btn small" type="button" data-testid={`nepq-copy-${objection.id}`} onClick={() => onCopy(objection)}>
        {copied ? "Copied" : "Copy word track"}
      </button>
    </div>
  );
}
