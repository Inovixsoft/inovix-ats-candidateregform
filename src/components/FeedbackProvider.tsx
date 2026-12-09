import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import {
  FeedbackApi,
  FeedbackContext,
  PolicyKind,
  ToastOptions,
  TOAST_DURATION_MS,
  useFeedback,
} from '../lib/feedback';

interface ActiveToast extends ToastOptions {
  id: number;
}

const POLICY_TITLES: Record<PolicyKind, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms and Conditions',
};

/** Provides toasts and the Privacy Policy / Terms dialog to the whole app. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const [policy, setPolicy] = useState<PolicyKind | null>(null);
  const nextId = useRef(1);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: ToastOptions) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), TOAST_DURATION_MS);
    },
    [dismissToast],
  );

  const openPolicy = useCallback((kind: PolicyKind) => setPolicy(kind), []);

  // Native <dialog> gives the focus trap, Escape to close and focus return to the trigger.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (policy && !dialog.open) dialog.showModal();
    if (!policy && dialog.open) dialog.close();
  }, [policy]);

  const api = useMemo<FeedbackApi>(() => ({ showToast, openPolicy }), [showToast, openPolicy]);

  return (
    <FeedbackContext.Provider value={api}>
      {children}

      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icon = t.tone === 'error' ? CircleAlert : t.tone === 'info' ? Info : CircleCheck;
          return (
            <div key={t.id} className={`toast toast-${t.tone ?? 'success'}`}>
              <Icon className="icon toast-icon" aria-hidden="true" />
              <span className="toast-message">{t.message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
              >
                <X className="icon-sm" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby="policy-dialog-title"
        onClose={() => setPolicy(null)}
        onClick={(e) => {
          // Clicking the scrim (outside the dialog box) closes it.
          if (e.target === e.currentTarget) setPolicy(null);
        }}
      >
        {policy && (
          <div className="modal-body">
            <div className="modal-header">
              <h2 id="policy-dialog-title" className="modal-title">
                {POLICY_TITLES[policy]}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPolicy(null)}
                aria-label="Close"
              >
                <X className="icon" aria-hidden="true" />
              </button>
            </div>
            <p className="alert alert-warning">
              <Info className="icon-sm" aria-hidden="true" />
              Placeholder text. Replace with the final {POLICY_TITLES[policy]} before going live.
            </p>
            <div className="modal-content">
              {policy === 'privacy' ? (
                <>
                  <p>[PLACEHOLDER] Inovix Software Labs collects the details you enter in this application to assess your candidacy.</p>
                  <p>[PLACEHOLDER] Explain what data is collected, why, how long it is kept, who it is shared with, and how candidates can access or delete it.</p>
                  <p>[PLACEHOLDER] Add the contact address for privacy questions.</p>
                </>
              ) : (
                <>
                  <p>[PLACEHOLDER] By submitting this application you confirm the information is accurate and complete.</p>
                  <p>[PLACEHOLDER] Set out the terms that apply to using the careers portal and submitting an application.</p>
                  <p>[PLACEHOLDER] Add the governing law and contact details.</p>
                </>
              )}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setPolicy(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </FeedbackContext.Provider>
  );
}

/** A text link that opens the Privacy Policy or Terms dialog. */
export function PolicyLink({ kind, children }: { kind: PolicyKind; children: ReactNode }) {
  const { openPolicy } = useFeedback();
  return (
    <button type="button" className="link-button" onClick={() => openPolicy(kind)}>
      {children}
    </button>
  );
}
