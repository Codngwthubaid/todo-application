import type { Difficulty, Priority } from "../../types";
import { PRIORITY_META } from "../../data/plan";

export function DifficultyChip({ level }: { level: Difficulty }) {
  return <span className={`chip chip--difficulty chip--${level.toLowerCase()}`}>{level}</span>;
}

export function TagChip({ label }: { label: string }) {
  return <span className="chip">{label}</span>;
}

export function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <span className={`chip chip--priority chip--priority-${priority}`}>
      <span className="chip-dot" aria-hidden="true" />
      {PRIORITY_META[priority].short}
    </span>
  );
}
