import { PersonalInfo } from '../types';
import { Field, Input } from './ui';

interface PersonalInfoSectionProps {
  value: PersonalInfo;
  onChange: (value: PersonalInfo) => void;
  errors: Record<string, string>;
}

export function PersonalInfoSection({
  value,
  onChange,
  errors,
}: PersonalInfoSectionProps) {
  const handleChange =
    (key: keyof PersonalInfo) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Personal Information</h2>
        <p className="section-subtitle">
          Enter your contact and personal details. Fields marked with * are required.
        </p>
      </div>

      <div className="form-grid">
        <Field label="First name" required>
          <Input
            id="first-name"
            value={value.firstName}
            onChange={handleChange('firstName')}
            error={errors.firstName}
          />
        </Field>
        <Field label="Last name" required>
          <Input
            id="last-name"
            value={value.lastName}
            onChange={handleChange('lastName')}
            error={errors.lastName}
          />
        </Field>
        <Field label="Email address" required hint="We'll use this for updates">
          <Input
            id="email"
            type="email"
            value={value.email}
            onChange={handleChange('email')}
            error={errors.email}
          />
        </Field>
        <Field label="Phone number" required hint="Include country code">
          <Input
            id="phone"
            type="tel"
            value={value.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
          />
        </Field>
        <Field label="Current location">
          <Input
            id="current-location"
            value={value.currentLocation}
            onChange={handleChange('currentLocation')}
          />
        </Field>
        <Field label="City">
          <Input
            id="city"
            value={value.city}
            onChange={handleChange('city')}
          />
        </Field>
        <Field label="State / Region">
          <Input
            id="state"
            value={value.state}
            onChange={handleChange('state')}
          />
        </Field>
        <Field label="Country">
          <Input
            id="country"
            value={value.country}
            onChange={handleChange('country')}
          />
        </Field>
        <Field label="LinkedIn profile URL" hint="https://linkedin.com/in/...">
          <Input
            id="linkedin"
            type="url"
            value={value.linkedIn}
            onChange={handleChange('linkedIn')}
          />
        </Field>
        <Field label="Portfolio / personal website" hint="https://...">
          <Input
            id="portfolio"
            type="url"
            value={value.portfolio}
            onChange={handleChange('portfolio')}
          />
        </Field>
      </div>
    </section>
  );
}
