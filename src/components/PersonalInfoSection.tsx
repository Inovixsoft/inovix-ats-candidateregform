import {
  BLOOD_GROUP_OPTIONS,
  HOW_DID_YOU_HEAR_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  PHONE_TYPE_OPTIONS,
  PersonalInfo,
} from '../types';
import { Field, Input, Select } from './ui';
import { REQUIRE_FIELDS } from '../config';

type SwitchKey = 'hasLocalName' | 'hasPreferredName' | 'privacyConsent';
type TextKey = Exclude<keyof PersonalInfo, SwitchKey>;

interface PersonalInfoSectionProps {
  value: PersonalInfo;
  onChange: (value: PersonalInfo) => void;
  /** Called when a field loses focus, with the latest value, so it can be validated. */
  onFieldBlur?: (field: keyof PersonalInfo, value: PersonalInfo) => void;
  errors: Record<string, string>;
  /** Blood group and marital status. Saved with the identity data, shown here. */
  bloodGroup: string;
  maritalStatus: string;
  onDetailsChange: (details: { bloodGroup?: string; maritalStatus?: string }) => void;
}

/** Today as "YYYY-MM-DD", the latest date the date-of-birth picker allows. */
const today = () => new Date().toISOString().slice(0, 10);

export function PersonalInfoSection({
  value,
  onChange,
  onFieldBlur,
  errors,
  bloodGroup,
  maritalStatus,
  onDetailsChange,
}: PersonalInfoSectionProps) {
  const handleChange =
    (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  const handleBlur = (key: keyof PersonalInfo) => () => onFieldBlur?.(key, value);

  const handleSwitch = (key: 'hasLocalName' | 'hasPreferredName') => (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, [key]: e.target.checked });
  };

  // Shared props for each text input: value, change, blur and inline error.
  const text = (key: TextKey, id: string) => ({
    id,
    value: value[key],
    onChange: handleChange(key),
    onBlur: handleBlur(key),
    error: errors[key],
    showSuccess: true,
    'aria-invalid': errors[key] ? true : undefined,
  });

  const select = (key: TextKey, id: string, options: string[]) => ({
    id,
    value: value[key],
    onChange: handleChange(key),
    error: errors[key],
    options: options.map((o) => ({ value: o, label: o })),
  });

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Personal Information</h2>
        <p className="section-subtitle">
          Enter your name, contact details and address.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid">
        <Field id="country" label="Country / Territory" hint="Where you live now">
          <Input {...text('country', 'country')} autoComplete="country-name" maxLength={100} />
        </Field>
        <Field id="nationality" label="Nationality" hint="Optional">
          <Input {...text('nationality', 'nationality')} maxLength={100} />
        </Field>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Legal name</h3>
        <p className="section-subtitle">As it appears on your official ID.</p>
      </div>
      <div className="form-grid">
        <Field id="first-name" label="Legal first name(s)" required>
          <Input {...text('firstName', 'first-name')} autoComplete="given-name" maxLength={50} />
        </Field>
        <Field id="last-name" label="Legal last name" required>
          <Input {...text('lastName', 'last-name')} autoComplete="family-name" maxLength={50} />
        </Field>
      </div>
      <div className="form-grid full">
        <Field id="has-local-name" label="Name in another script">
          <label className="switch-row">
            <input
              id="has-local-name"
              type="checkbox"
              role="switch"
              className="switch"
              checked={value.hasLocalName}
              onChange={handleSwitch('hasLocalName')}
            />
            <span>My name is also written in a local script (e.g. Hindi, Tamil)</span>
          </label>
        </Field>
      </div>
      {value.hasLocalName && (
        <div className="form-grid">
          <Field id="local-first-name" label="First name(s) in local script">
            <Input {...text('localFirstName', 'local-first-name')} maxLength={50} />
          </Field>
          <Field id="local-last-name" label="Last name in local script">
            <Input {...text('localLastName', 'local-last-name')} maxLength={50} />
          </Field>
        </div>
      )}
      <div className="form-grid full">
        <Field id="has-preferred-name" label="Preferred name">
          <label className="switch-row">
            <input
              id="has-preferred-name"
              type="checkbox"
              role="switch"
              className="switch"
              checked={value.hasPreferredName}
              onChange={handleSwitch('hasPreferredName')}
            />
            <span>I have a preferred name</span>
          </label>
        </Field>
      </div>
      {value.hasPreferredName && (
        <div className="form-grid">
          <Field id="preferred-name" label="Preferred first name">
            <Input {...text('preferredName', 'preferred-name')} autoComplete="nickname" maxLength={50} />
          </Field>
          <Field id="preferred-last-name" label="Preferred last name">
            <Input {...text('preferredLastName', 'preferred-last-name')} maxLength={50} />
          </Field>
        </div>
      )}

      <div className="form-grid">
        <Field id="date-of-birth" label="Date of birth" hint="Optional">
          <Input {...text('dateOfBirth', 'date-of-birth')} type="date" max={today()} autoComplete="bday" />
        </Field>
        <Field id="hometown" label="Hometown" hint="Optional">
          <Input {...text('hometown', 'hometown')} maxLength={100} />
        </Field>
        <Field id="blood-group" label="Blood group" hint="Optional">
          <Select
            id="blood-group"
            value={bloodGroup}
            onChange={(e) => onDetailsChange({ bloodGroup: e.target.value })}
            options={BLOOD_GROUP_OPTIONS.map((o) => ({ value: o, label: o }))}
          />
        </Field>
        <Field id="marital-status" label="Marital status" hint="Optional">
          <Select
            id="marital-status"
            value={maritalStatus}
            onChange={(e) => onDetailsChange({ maritalStatus: e.target.value })}
            options={MARITAL_STATUS_OPTIONS.map((o) => ({ value: o, label: o }))}
          />
        </Field>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Contact details</h3>
      </div>
      <div className="form-grid">
        <Field id="email" label="Email address" required hint="We'll use this for updates">
          <Input {...text('email', 'email')} type="email" autoComplete="email" />
        </Field>
        <Field id="phone-type" label="Phone type">
          <Select {...select('phoneType', 'phone-type', PHONE_TYPE_OPTIONS)} />
        </Field>
        <div className="phone-row">
          <Field id="phone-country-code" label="Country code" hint="e.g. +91, +1">
            <Input
              {...text('phoneCountryCode', 'phone-country-code')}
              showSuccess={false}
              type="tel"
              autoComplete="tel-country-code"
              maxLength={5}
            />
          </Field>
          <Field id="phone" label="Phone number">
            <Input {...text('phone', 'phone')} type="tel" autoComplete="tel-national" />
          </Field>
        </div>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Address</h3>
      </div>
      <div className="form-grid">
        <Field id="address-line" label="Flat / house no. and building">
          <Input {...text('addressLine', 'address-line')} autoComplete="address-line1" maxLength={100} />
        </Field>
        <Field id="street" label="Street">
          <Input {...text('street', 'street')} autoComplete="address-line2" maxLength={100} />
        </Field>
        <Field id="locality" label="Locality / area">
          <Input {...text('locality', 'locality')} autoComplete="address-line3" maxLength={100} />
        </Field>
        <Field id="city" label="City">
          <Input {...text('city', 'city')} autoComplete="address-level2" maxLength={100} />
        </Field>
        <Field id="state" label="State / Region">
          <Input {...text('state', 'state')} autoComplete="address-level1" maxLength={100} />
        </Field>
        <Field id="postal-code" label="PIN / Postal code">
          <Input {...text('postalCode', 'postal-code')} autoComplete="postal-code" maxLength={12} />
        </Field>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Online profiles</h3>
      </div>
      <div className="form-grid">
        <Field id="linkedin" label="LinkedIn profile URL" hint="https://linkedin.com/in/...">
          <Input {...text('linkedIn', 'linkedin')} type="url" />
        </Field>
        <Field id="website" label="GitHub / Portfolio / Website" hint="Optional">
          <Input {...text('website', 'website')} type="url" autoComplete="url" />
        </Field>
        <div className="field-stack">
          <Field id="how-did-you-hear" label="How did you hear about us?">
            <Select
              {...select('howDidYouHear', 'how-did-you-hear', HOW_DID_YOU_HEAR_OPTIONS)}
              onChange={(e) =>
                onChange({
                  ...value,
                  howDidYouHear: e.target.value,
                  // The typed source only belongs to "Other".
                  howDidYouHearOther: e.target.value === 'Other' ? value.howDidYouHearOther : '',
                })
              }
            />
          </Field>
          {value.howDidYouHear === 'Other' && (
            <Field id="how-did-you-hear-other" label="Please tell us where" hint="e.g. Newspaper, a friend, a college placement cell">
              <Input {...text('howDidYouHearOther', 'how-did-you-hear-other')} maxLength={100} />
            </Field>
          )}
        </div>
      </div>
    </section>
  );
}
