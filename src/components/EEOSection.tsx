import { Field, Input, Select, RadioGroup } from './ui';
import {
  EEOInfo,
  GENDER_OPTIONS,
  HISPANIC_LATINO_OPTIONS,
  RACE_OPTIONS,
  VETERAN_OPTIONS,
  DISABILITY_OPTIONS,
  SEXUAL_ORIENTATION_OPTIONS,
  RELIGION_OPTIONS,
  COMMUNITY_OPTIONS,
  EX_SERVICEMAN_OPTIONS,
} from '../types';

interface EEOSectionProps {
  value: EEOInfo;
  onChange: (value: EEOInfo) => void;
  /** India job: ask religion, community, caste and ex-serviceman instead of the US-only questions. */
  india: boolean;
}

export function EEOSection({ value, onChange, india }: EEOSectionProps) {
  const set = (key: keyof EEOInfo) => (v: string) => onChange({ ...value, [key]: v });
  const fromInput = (key: keyof EEOInfo) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    set(key)(e.target.value);

  const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));

  const select = (key: keyof EEOInfo, id: string, label: string, list: string[]) => (
    <Field id={id} label={label} hint="Optional">
      <Select id={id} value={value[key]} onChange={fromInput(key)} options={options(list)} />
    </Field>
  );

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">
          Equal Employment Opportunity <span className="badge badge-neutral">Voluntary</span>
        </h2>
        <p className="section-subtitle">
          This section is voluntary and will not be used in hiring decisions. Your answers are kept apart from your
          application and are not shown to the hiring team. You may decline to answer.
        </p>
      </div>

      <div className="form-grid">
        {select('gender', 'eeo-gender', 'Gender', GENDER_OPTIONS)}
        {select('sexualOrientation', 'eeo-orientation', 'Sexual orientation', SEXUAL_ORIENTATION_OPTIONS)}

        {india ? (
          <>
            {select('religion', 'eeo-religion', 'Religion', RELIGION_OPTIONS)}
            {select('community', 'eeo-community', 'Community / category', COMMUNITY_OPTIONS)}
            <Field id="eeo-caste" label="Caste" hint="Optional">
              <Input id="eeo-caste" value={value.caste} onChange={fromInput('caste')} maxLength={100} />
            </Field>
            {select('exServiceman', 'eeo-ex-serviceman', 'Are you an ex-serviceman?', EX_SERVICEMAN_OPTIONS)}
          </>
        ) : (
          <>
            <Field id="eeo-hispanic-latino" label="Are you Hispanic or Latino?" hint="Optional">
              <RadioGroup
                name="eeo-hispanic-latino"
                value={value.hispanicLatino}
                onChange={set('hispanicLatino')}
                options={options(HISPANIC_LATINO_OPTIONS)}
              />
            </Field>
            {select('race', 'eeo-race', 'Race', RACE_OPTIONS)}
            {select('veteranStatus', 'eeo-veteran', 'Veteran status', VETERAN_OPTIONS)}
          </>
        )}

        {select('disabilityStatus', 'eeo-disability', 'Disability status', DISABILITY_OPTIONS)}
      </div>

      <p className="section-note italic">
        Choosing "I do not want to answer" or "Prefer not to say", or leaving fields blank, is a valid choice.
      </p>
    </section>
  );
}
