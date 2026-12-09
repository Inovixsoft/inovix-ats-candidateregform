interface ProgressIndicatorProps {
  totalSteps: number;
  completedSteps: number;
}

export function ProgressIndicator({
  totalSteps,
  completedSteps,
}: ProgressIndicatorProps) {
  const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <div className="progress-card">
      <div className="progress-header">
        <span className="progress-label">Application progress</span>
        <span className="progress-value">{percent}%</span>
      </div>
      <progress className="progress-bar" value={percent} max={100} aria-label="Application progress" />
    </div>
  );
}
