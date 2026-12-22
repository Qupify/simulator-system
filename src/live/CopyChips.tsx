import { fillPracticeValue, type CopyChip } from "../../shared/live/practice.ts";

export function CopyChips({
  chips,
  marker,
  copied,
  onCopy,
}: {
  chips: CopyChip[];
  marker: string;
  copied: string[];
  onCopy: (chip: CopyChip, value: string) => void;
}) {
  if (chips.length === 0) return null;
  return (
    <div className="copy-chips" data-testid="copy-chips">
      <p className="eyebrow">Copy exact values</p>
      <div className="chip-row">
        {chips.map((chip) => {
          const value = fillPracticeValue(chip.value, marker);
          return (
            <button
              key={chip.id}
              type="button"
              className={`copy-chip${copied.includes(chip.id) ? " copied" : ""}`}
              onClick={() => onCopy(chip, value)}
            >
              <span>{chip.label}</span>
              <strong>{value}</strong>
            </button>
          );
        })}
      </div>
    </div>
  );
}
