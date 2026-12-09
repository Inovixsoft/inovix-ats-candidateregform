import { CircleCheck } from 'lucide-react';

interface SuccessScreenProps {
  onHome: () => void;
  /** Reference number from the server. */
  reference: string;
  /** Where the confirmation email went. */
  email: string;
  submittedAt: Date;
}

export function SuccessScreen({ onHome, reference, email, submittedAt }: SuccessScreenProps) {
  return (
    <div className="success-screen">
      <div className="success-icon">
        <CircleCheck className="icon-xl" aria-hidden="true" />
      </div>
      <h1 className="success-title">Application submitted!</h1>
      <p className="success-message">
        Thank you for applying.{' '}
        {email ? (
          <>
            We've sent a confirmation email to <strong className="success-email">{email}</strong>.
          </>
        ) : (
          'Your application has been received.'
        )}
      </p>
      <div className="success-meta">
        <div className="success-meta-item">
          <span>Status</span>
          <span className="value">Submitted</span>
        </div>
        <div className="success-meta-item">
          <span>Submitted at</span>
          <span className="value">{submittedAt.toLocaleString()}</span>
        </div>
        {reference && (
          <div className="success-meta-item">
            <span>Reference</span>
            <span className="value">{reference}</span>
          </div>
        )}
      </div>
      <button type="button" className="btn btn-primary btn-home" onClick={onHome}>
        Return to Careers
      </button>
    </div>
  );
}
