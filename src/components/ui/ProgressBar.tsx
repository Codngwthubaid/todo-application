export function ProgressBar({
  percent,
  tone = "lime",
  slim = false,
}: {
  percent: number;
  tone?: string;
  slim?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={`progress-bar${slim ? " progress-bar--slim" : ""}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className={`progress-bar-fill tone-${tone}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}
