import { Field, Select, RadioGroup } from './ui';
import {
  EEOInfo,
  GENDER_OPTIONS,
  HISPANIC_LATINO_OPTIONS,
  RACE_OPTIONS,
  VETERAN_OPTIONS,
  DISABILITY_OPTIONS,
} from '../types';

interface EEOSectionProps {
  value: EEOInfo;
  onChange: (value: EEOInfo) => void;
}

export function EEOSection({ value, onChange }: EEOSectionProps) {
  const set = (key: keyof EEOInfo) => (v: string) => onChange({ ...value, [key]: v });
  const fromSelect = (key: keyof EEOInfo) => (e: React.ChangeEvent<HTMLSelectElement>) => set(key)(e.target.value);

  const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">
          Equal Employment Opportunity <span className="badge badge-neutral">Voluntary</span>
        </h2>
        <p className="section-subtitle">
          This section is voluntary and will not be used in hiring decisions. You may decline to answer.
        </p>
      </div>

      <div className="form-grid">
        <Field id="eeo-gender" label="Gender" hint="Optional">
          <Select id="eeo-gender" value={value.gender} onChange={fromSelect('gender')} options={options(GENDER_OPTIONS)} />
        </Field>
        <Field label="Are you Hispanic or Latino?" hint="Optional">
          <RadioGroup
            name="eeo-hispanic-latino"
            value={value.hispanicLatino}
            onChange={set('hispanicLatino')}
            options={options(HISPANIC_LATINO_OPTIONS)}
          />
        </Field>
        <Field id="eeo-race" label="Race" hint="Optional">
          <Select id="eeo-race" value={value.race} onChange={fromSelect('race')} options={options(RACE_OPTIONS)} />
        </Field>
        <Field id="eeo-veteran" label="Veteran status" hint="Optional">
          <Select
            id="eeo-veteran"
            value={value.veteranStatus}
            onChange={fromSelect('veteranStatus')}
            options={options(VETERAN_OPTIONS)}
          />
        </Field>
        <Field id="eeo-disability" label="Disability status" hint="Optional">
          <Select
            id="eeo-disability"
            value={value.disabilityStatus}
            onChange={fromSelect('disabilityStatus')}
            options={options(DISABILITY_OPTIONS)}
          />
        </Field>
      </div>

      <p className="section-note italic">
        Choosing "I do not want to answer" or leaving fields blank is a valid choice.
      </p>
    </section>
  );
}
