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
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
