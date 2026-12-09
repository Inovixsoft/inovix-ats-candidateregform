import {
  Field,
  Select,
} from './ui';
import {
  EEOInfo,
  GENDER_OPTIONS,
  ETHNICITY_OPTIONS,
  VETERAN_OPTIONS,
  DISABILITY_OPTIONS,
} from '../types';

interface EEOSectionProps {
  value: EEOInfo;
  onChange: (value: EEOInfo) => void;
}

export function EEOSection({ value, onChange }: EEOSectionProps) {
  const handleChange =
    (key: keyof EEOInfo) =>
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));

  return (
    <section className="form-section" style={{ borderColor: 'var(--border-strong)' }}>
      <div className="section-header">
        <h2 className="section-title">Equal Employment Opportunity</h2>
        <p className="section-subtitle">
          This section is voluntary and will not be used in hiring decisions. You may decline to answer.
        </p>
      </div>

      <div className="form-grid">
        <Field label="Gender" hint="Optional">
          <Select
            id="eeo-gender"
            value={value.gender}
            onChange={handleChange('gender')}
            options={options(GENDER_OPTIONS)}
          />
        </Field>
        <Field label="Ethnicity" hint="Optional">
          <Select
            id="eeo-ethnicity"
            value={value.ethnicity}
            onChange={handleChange('ethnicity')}
            options={options(ETHNICITY_OPTIONS)}
          />
        </Field>
        <Field label="Veteran status" hint="Optional">
          <Select
            id="eeo-veteran"
            value={value.veteranStatus}
            onChange={handleChange('veteranStatus')}
            options={options(VETERAN_OPTIONS)}
          />
        </Field>
        <Field label="Disability status" hint="Optional">
          <Select
            id="eeo-disability"
            value={value.disabilityStatus}
            onChange={handleChange('disabilityStatus')}
            options={options(DISABILITY_OPTIONS)}
          />
        </Field>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', fontStyle: 'italic', marginTop: 8 }}>
        Selecting "Prefer not to disclose" or leaving fields blank is a valid choice.
      </p>
    </section>
  );
}
