import { keepFieldFocus } from '../lib/keepFocus';
import { HOW_DID_YOU_HEAR_OPTIONS, PersonalInfo } from '../types';
import { CircleAlert } from 'lucide-react';
import { Field, Input, Select } from './ui';
import { PolicyLink } from './FeedbackProvider';
import { REQUIRE_FIELDS } from '../config';

type ConsentKey = 'privacyConsent';

interface PersonalInfoSectionProps {
  value: PersonalInfo;
  onChange: (value: PersonalInfo) => void;
  /** Called when a field loses focus, with the latest value, so it can be validated. */
  onFieldBlur?: (field: keyof PersonalInfo, value: PersonalInfo) => void;
  errors: Record<string, string>;
}

// One consent, shown once: privacy policy and data processing together.
// "Information is accurate" is confirmed on the Review step instead.
const CONSENTS: { key: ConsentKey; id: string; label: React.ReactNode }[] = [
  {
    key: 'privacyConsent',
    id: 'consent-privacy-policy',
    label: (
      <>
        I have read the <PolicyLink kind="privacy">Privacy Policy</PolicyLink> and consent to my personal data
        being stored and processed for recruitment purposes.
      </>
    ),
  },
];

export function PersonalInfoSection({
  value,
  onChange,
  onFieldBlur,
  errors,
}: PersonalInfoSectionProps) {
  const handleChange =
    (key: keyof PersonalInfo) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  const handleBlur = (key: keyof PersonalInfo) => () => onFieldBlur?.(key, value);

  const handleConsent = (key: ConsentKey) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...value, [key]: e.target.checked };
    onChange(next);
    onFieldBlur?.(key, next);
  };

  // Shared props for each text input: value, change, blur and inline error.
  const text = (key: Exclude<keyof PersonalInfo, ConsentKey>, id: string) => ({
    id,
    value: value[key],
    onChange: handleChange(key),
    onBlur: handleBlur(key),
    error: errors[key],
    showSuccess: true,
    'aria-invalid': errors[key] ? true : undefined,
  });

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Personal Information</h2>
        <p className="section-subtitle">
          Enter your contact and personal details.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid">
        <Field id="first-name" label="First name" required>
          <Input {...text('firstName', 'first-name')} autoComplete="given-name" maxLength={50} />
        </Field>
        <Field id="last-name" label="Last name" required>
          <Input {...text('lastName', 'last-name')} autoComplete="family-name" maxLength={50} />
        </Field>
        <Field id="preferred-name" label="Preferred name" hint="Optional, if different from your first name">
          <Input {...text('preferredName', 'preferred-name')} autoComplete="nickname" maxLength={50} />
        </Field>
        <Field id="email" label="Email address" required hint="We'll use this for updates">
          <Input {...text('email', 'email')} type="email" autoComplete="email" />
        </Field>
        <div className="phone-row">
          <Field id="phone-country-code" label="Country code" hint="e.g. +1, +91">
            <Input {...text('phoneCountryCode', 'phone-country-code')} showSuccess={false} type="tel" autoComplete="tel-country-code" maxLength={5} />
          </Field>
          <Field id="phone" label="Phone number">
            <Input {...text('phone', 'phone')} type="tel" autoComplete="tel-national" />
          </Field>
        </div>
        <Field id="city" label="City">
          <Input {...text('city', 'city')} autoComplete="address-level2" maxLength={100} />
        </Field>
        <Field id="state" label="State / Region">
          <Input {...text('state', 'state')} autoComplete="address-level1" maxLength={100} />
        </Field>
        <Field id="country" label="Country">
          <Input {...text('country', 'country')} autoComplete="country-name" maxLength={100} />
        </Field>
        <Field id="postal-code" label="Postal / ZIP code">
          <Input {...text('postalCode', 'postal-code')} autoComplete="postal-code" maxLength={12} />
        </Field>
        <Field id="linkedin" label="LinkedIn profile URL" hint="https://linkedin.com/in/...">
          <Input {...text('linkedIn', 'linkedin')} type="url" />
        </Field>
        <Field id="website" label="Website" hint="Portfolio, blog or personal site">
          <Input {...text('website', 'website')} type="url" autoComplete="url" />
        </Field>
        <Field id="how-did-you-hear" label="How did you hear about us?">
          <Select
            id="how-did-you-hear"
            value={value.howDidYouHear}
            onChange={handleChange('howDidYouHear')}
            options={HOW_DID_YOU_HEAR_OPTIONS.map((o) => ({ value: o, label: o }))}
          />
        </Field>
      </div>

      <div className="consent-block" onMouseDown={keepFieldFocus}>
        {CONSENTS.map(({ key, id, label }) => (
          <div key={key} className="consent-item">
            <div className="consent-group">
              <input
                type="checkbox"
                id={id}
                className="consent-checkbox"
                checked={value[key]}
                onChange={handleConsent(key)}
                aria-invalid={errors[key] ? true : undefined}
              />
              <label className="consent-label" htmlFor={id}>
                {label} {REQUIRE_FIELDS && <span className="field-required">*</span>}
              </label>
            </div>
            {errors[key] && (
              <span className="error-text">
                <CircleAlert className="icon-sm" aria-hidden="true" />
                {errors[key]}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
