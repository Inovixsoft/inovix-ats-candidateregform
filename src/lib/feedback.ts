import { createContext, useContext } from 'react';

// Shared UI feedback from the Inovix design system: toasts and the policy dialog.

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastOptions {
  message: string;
  tone?: ToastTone;
}

export type PolicyKind = 'privacy' | 'terms';

export interface FeedbackApi {
  showToast: (toast: ToastOptions) => void;
  openPolicy: (kind: PolicyKind) => void;
}

const noop = () => undefined;

export const FeedbackContext = createContext<FeedbackApi>({
  showToast: noop,
  openPolicy: noop,
});

export function useFeedback(): FeedbackApi {
  return useContext(FeedbackContext);
}

/** Matches --duration-toast (4000ms) in index.css. */
export const TOAST_DURATION_MS = 4000;
