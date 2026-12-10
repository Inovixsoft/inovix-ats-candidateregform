import { CircleAlert } from 'lucide-react';
import { keepFieldFocus } from '../lib/keepFocus';
import { PolicyLink } from './FeedbackProvider';
import { REQUIRE_FIELDS } from '../config';

interface PrivacyConsentProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}

/**
 * The one consent: privacy policy and data processing together. Shown at the
 * end of Resume & Experience, the first step where the candidate gives us
 * anything. "Information is accurate" is confirmed on the Review step instead.
 */
export function PrivacyConsent({ checked, onChange, error }: PrivacyConsentProps) {
  return (
    <div className="consent-block" onMouseDown={keepFieldFocus}>
      <div className="consent-item">
        <div className="consent-group">
          <input
            type="checkbox"
            id="consent-privacy-policy"
            className="consent-checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'consent-privacy-policy-error' : undefined}
          />
          <label className="consent-label" htmlFor="consent-privacy-policy">
            I have read the <PolicyLink kind="privacy">Privacy Policy</PolicyLink> and consent to my personal data
            being stored and processed for recruitment purposes.{' '}
            {REQUIRE_FIELDS && <span className="field-required">*</span>}
          </label>
        </div>
        {error && (
          <span className="error-text" id="consent-privacy-policy-error">
            <CircleAlert className="icon-sm" aria-hidden="true" />
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
