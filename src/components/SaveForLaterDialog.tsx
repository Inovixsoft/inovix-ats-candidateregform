import { FormEvent, useEffect, useRef, useState } from 'react';
import { CircleCheck, Mail, X } from 'lucide-react';
import { Field, Input } from './ui';

/** What happened after "Email me a link": an error to show, or nothing on success. */
export interface SendResult {
  error?: string;
}

interface SaveForLaterDialogProps {
  open: boolean;
  defaultEmail: string;
  onClose: () => void;
  /** Saves the draft and asks for the email. */
  onSend: (email: string) => Promise<SendResult>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Save and finish later": asks where to email the link to come back to this application. */
export function SaveForLaterDialog({ open, defaultEmail, onClose, onSend }: SaveForLaterDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(defaultEmail);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ email: string } | null>(null);

  // Native <dialog> gives the focus trap, Escape to close and focus return to the trigger.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setEmail(defaultEmail);
      setError('');
      setSent(null);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, defaultEmail]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address, e.g. name@example.com');
      return;
    }
    setSending(true);
    const result = await onSend(email.trim());
    setSending(false);
    if (result.error) setError(result.error);
    else setSent({ email: email.trim() });
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="save-later-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && sent && (
        <div className="modal-body">
          <div className="modal-header">
            <h2 id="save-later-title" className="modal-title">
              Link sent
            </h2>
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
              <X className="icon" aria-hidden="true" />
            </button>
          </div>
          <div className="modal-content save-later-form">
            <p className="success-text">
              <CircleCheck className="icon-sm" aria-hidden="true" />
              Your progress is saved.
            </p>
            <p>
              We've emailed a link to <strong>{sent.email}</strong>. Open it any time to pick up where you left off.
            </p>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      )}
      {open && !sent && (
        <form className="modal-body" onSubmit={handleSubmit} noValidate>
          <div className="modal-header">
            <h2 id="save-later-title" className="modal-title">
              Save and finish later
            </h2>
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
              <X className="icon" aria-hidden="true" />
            </button>
          </div>
          <div className="modal-content save-later-form">
            <p>We'll save what you've entered so far and email you a link to pick up where you left off.</p>
            <Field id="save-later-email" label="Email address">
              <Input
                id="save-later-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                error={error || undefined}
                aria-invalid={error ? true : undefined}
              />
            </Field>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={sending}>
              <Mail className="icon-sm" aria-hidden="true" />
              {sending ? 'Sending…' : 'Email me a link'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
