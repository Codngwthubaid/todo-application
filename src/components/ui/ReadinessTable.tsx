import type { ReadinessRow } from "../../types";
import { READINESS } from "../../data/plan";

function statusClass(status: ReadinessRow["status"]): string {
  switch (status) {
    case "Strong":
      return "strong";
    case "Needs revision":
    case "Needs preparation":
      return "needs";
    case "High priority":
      return "priority";
    case "Not established":
      return "gap";
    default:
      return "unknown";
  }
}

export function ReadinessTable() {
  return (
    <div className="readiness-table">
      <div className="readiness-head">
        <span>Skill</span>
        <span>Readiness</span>
      </div>
      {READINESS.map((row) => (
        <div className="readiness-row" key={row.skill}>
          <span>{row.skill}</span>
          <span className={`readiness-status readiness-status--${statusClass(row.status)}`}>
            <i aria-hidden="true" />
            {row.status}
          </span>
        </div>
      ))}
      <p className="readiness-note">
        Based on previous project discussions — not a formal assessment. Use it to prioritize, not to
        label yourself.
      </p>
    </div>
  );
}
