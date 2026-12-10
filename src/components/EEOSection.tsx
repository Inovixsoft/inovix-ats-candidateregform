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
  OTHER,
  SELF_DESCRIBE,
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

  /** A list with an "Other" style choice: picking it shows a text box for the applicant's own words. */
  const selectWithOther = (
    key: 'gender' | 'religion' | 'sexualOrientation',
    otherKey: 'genderOther' | 'religionOther' | 'sexualOrientationOther',
    otherChoice: string,
    id: string,
    label: string,
    otherLabel: string,
    list: string[],
  ) => (
    // The text box sits under its own list, in the same cell, so no other field moves.
    <div className="field-stack">
      <Field id={id} label={label} hint="Optional">
        <Select
          id={id}
          value={value[key]}
          onChange={(e) =>
            onChange({
              ...value,
              [key]: e.target.value,
              [otherKey]: e.target.value === otherChoice ? value[otherKey] : '',
            })
          }
          options={options(list)}
        />
      </Field>
      {value[key] === otherChoice && (
        <Field id={`${id}-other`} label={otherLabel} hint="Optional">
          <Input id={`${id}-other`} value={value[otherKey]} onChange={fromInput(otherKey)} maxLength={100} />
        </Field>
      )}
    </div>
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
        {selectWithOther('gender', 'genderOther', OTHER, 'eeo-gender', 'Gender', 'Please describe your gender', GENDER_OPTIONS)}
        {selectWithOther(
          'sexualOrientation',
          'sexualOrientationOther',
          SELF_DESCRIBE,
          'eeo-orientation',
          'Sexual orientation',
          'Please describe',
          SEXUAL_ORIENTATION_OPTIONS,
        )}

        {india ? (
          <>
            {selectWithOther(
              'religion',
              'religionOther',
              OTHER,
              'eeo-religion',
              'Religion',
              'Please specify your religion',
              RELIGION_OPTIONS,
            )}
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
