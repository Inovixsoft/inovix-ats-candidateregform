import { CircleCheck } from 'lucide-react';

interface SuccessScreenProps {
  onHome: () => void;
}

export function SuccessScreen({ onHome }: SuccessScreenProps) {
  return (
    <div className="success-screen">
      <div className="success-icon">
        <CircleCheck className="icon-xl" aria-hidden="true" />
      </div>
      <h1 className="success-title">Application submitted!</h1>
      <p className="success-message">
        Thank you for applying. Your application has been recorded (frontend demo only — no data was sent to a server).
      </p>
      <div className="success-meta">
        <div className="success-meta-item">
          <span>Status</span>
          <span className="value">Submitted</span>
        </div>
        <div className="success-meta-item">
          <span>Submitted at</span>
          <span className="value">{new Date().toLocaleString()}</span>
        </div>
        <div className="success-meta-item">
          <span>Reference</span>
          <span className="value">GH-{Math.floor(100000 + Math.random() * 900000)}</span>
        </div>
      </div>
      <button type="button" className="btn btn-primary btn-home" onClick={onHome}>
        Return to Careers
      </button>
    </div>
  );
}
