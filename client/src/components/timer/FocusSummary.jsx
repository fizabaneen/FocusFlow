export default function FocusSummary({ pomodoroDuration, totalMinutes }) {
  const goal = pomodoroDuration * 4;
  const progress = Math.min(100, Math.round((totalMinutes / goal) * 100));

  return (
    <div className="focus-summary-card" aria-label="Focus summary for today">
      <div className="focus-summary-header">
        <span className="focus-summary-title">Focus today</span>
        <span className="focus-summary-total">
          <strong>{totalMinutes}</strong><span>min</span>
        </span>
      </div>
      <div
        className="focus-summary-track"
        role="progressbar"
        aria-label="Daily focus goal progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="focus-summary-fill" style={{ width: `${progress}%` }} />
      </div>
      <span className="focus-summary-target">{totalMinutes} / {goal} min goal</span>
    </div>
  );
}
