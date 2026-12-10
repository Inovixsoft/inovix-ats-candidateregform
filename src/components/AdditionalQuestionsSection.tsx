import { Field, Input, TextArea, RadioGroup, Select } from './ui';
import {
  AdditionalQuestions,
  CURRENCY_OPTIONS,
  TRAVEL_OPTIONS,
  YES_NO_OPTIONS,
  YesNo,
} from '../types';
import { REQUIRE_FIELDS } from '../config';

type RadioKey = 'willingRelocate' | 'authorizedToWork' | 'needsSponsorship' | 'relievingLetters' | 'employmentProofs';
type TextKey = Exclude<keyof AdditionalQuestions, RadioKey>;

interface AdditionalQuestionsSectionProps {
  value: AdditionalQuestions;
  onChange: (value: AdditionalQuestions) => void;
  errors: Record<string, string>;
  /** India job: show current CTC and in-hand pay. */
  india: boolean;
  /** Contract job: show the hourly rate. */
  contractJob: boolean;
}

const yesNo = YES_NO_OPTIONS.map((v) => ({ value: v, label: v }));

export function AdditionalQuestionsSection({
  value,
  onChange,
  errors,
  india,
  contractJob,
}: AdditionalQuestionsSectionProps) {
  const handleChange =
    (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  const handleRadioChange = (key: RadioKey) => (val: string) => {
    onChange({ ...value, [key]: val as YesNo });
  };

  const money = (key: TextKey, id: string) => ({
    id,
    value: value[key],
    onChange: handleChange(key),
    inputMode: 'decimal' as const,
    maxLength: 50,
    error: errors[key],
  });

  const currency = value.salaryCurrency || 'INR';

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Screening Questions</h2>
        <p className="section-subtitle">
          A few questions from the hiring team.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid full">
        <Field id="qa-interest" label="Why are you interested in this position?" required>
          <TextArea
            id="qa-interest"
            showSuccess
            value={value.interest}
            onChange={handleChange('interest')}
            error={errors.interest}
          />
        </Field>
      </div>
      <div className="form-grid">
        <Field id="qa-years" label="Total years of experience" required hint="Whole number">
          <Input
            id="qa-years"
            showSuccess
            type="number"
            min={0}
            max={60}
            value={value.yearsExperience}
            onChange={handleChange('yearsExperience')}
            error={errors.yearsExperience}
          />
        </Field>
        <Field id="qa-notice" label="Notice period" hint="e.g. 30 days, 2 months, Immediately">
          <Input id="qa-notice" value={value.noticePeriod} onChange={handleChange('noticePeriod')} maxLength={50} />
        </Field>
        <Field id="qa-start-date" label="Earliest start date" hint="Optional">
          <Input
            id="qa-start-date"
            type="date"
            value={value.earliestStartDate}
            onChange={handleChange('earliestStartDate')}
          />
        </Field>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Compensation</h3>
        <p className="section-subtitle">
          {india
            ? 'CTC is your gross yearly package before tax, all-inclusive. In-hand is your take-home pay after tax.'
            : 'Optional. Enter a yearly amount before tax.'}
        </p>
      </div>
      <div className="form-grid">
        <Field id="qa-currency" label="Currency">
          <Select
            id="qa-currency"
            value={currency}
            onChange={handleChange('salaryCurrency')}
            options={CURRENCY_OPTIONS.map((c) => ({ value: c, label: c }))}
          />
        </Field>
        {india && (
          <Field id="qa-current-ctc" label="Current CTC (gross, per year)" hint={`Optional, in ${currency}`}>
            <Input {...money('currentCtc', 'qa-current-ctc')} />
          </Field>
        )}
        <Field
          id="qa-expected-salary"
          label={india ? 'Expected CTC (gross, per year)' : 'Expected salary (per year)'}
          hint={`Optional, in ${currency}`}
        >
          <Input {...money('expectedSalary', 'qa-expected-salary')} />
        </Field>
        {india && (
          <Field id="qa-current-in-hand" label="Current in-hand (net, per month)" hint={`Optional, in ${currency}`}>
            <Input {...money('currentInHand', 'qa-current-in-hand')} />
          </Field>
        )}
        {india && (
          <Field id="qa-expected-in-hand" label="Expected in-hand (net, per month)" hint={`Optional, in ${currency}`}>
            <Input {...money('expectedInHand', 'qa-expected-in-hand')} />
          </Field>
        )}
        {contractJob && (
          <Field
            id="qa-hourly-rate"
            label="Hourly rate (freelance / contract)"
            hint={`Optional, in ${currency}, based on a 40-hour week`}
          >
            <Input {...money('hourlyRate', 'qa-hourly-rate')} />
          </Field>
        )}
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Work authorization and travel</h3>
      </div>
      <div className="form-grid full">
        <Field id="willing-relocate" label="Are you willing to relocate?" required>
          <RadioGroup
            name="willing-relocate"
            value={value.willingRelocate}
            onChange={handleRadioChange('willingRelocate')}
            options={yesNo}
            error={errors.willingRelocate}
          />
        </Field>
        <Field id="qa-travel" label="How much are you willing to travel?" hint="Share of working time">
          <Select
            id="qa-travel"
            value={value.willingToTravel}
            onChange={handleChange('willingToTravel')}
            options={TRAVEL_OPTIONS.map((t) => ({ value: t, label: t }))}
          />
        </Field>
        <Field id="authorized-work" label="Are you legally authorized to work in this location?" required>
          <RadioGroup
            name="authorized-work"
            value={value.authorizedToWork}
            onChange={handleRadioChange('authorizedToWork')}
            options={yesNo}
            error={errors.authorizedToWork}
          />
        </Field>
        <Field id="needs-sponsorship" label="Will you now or in the future require visa sponsorship to work here?" required>
          <RadioGroup
            name="needs-sponsorship"
            value={value.needsSponsorship}
            onChange={handleRadioChange('needsSponsorship')}
            options={yesNo}
            error={errors.needsSponsorship}
          />
        </Field>
        <Field
          id="qa-work-countries"
          label="Which countries are you authorized to work in without sponsorship?"
          hint="Optional, e.g. India"
        >
          <Input
            id="qa-work-countries"
            value={value.workAuthorizedCountries}
            onChange={handleChange('workAuthorizedCountries')}
            maxLength={200}
          />
        </Field>
      </div>

      <div className="section-divider" />
      <div className="section-header">
        <h3 className="section-title">Employment documents</h3>
        <p className="section-subtitle">For the jobs you listed under Work Experience. Optional.</p>
      </div>
      <div className="form-grid full">
        <Field id="relieving-letters" label="Do you have experience or relieving letters for all of these jobs?">
          <RadioGroup
            name="relieving-letters"
            value={value.relievingLetters}
            onChange={handleRadioChange('relievingLetters')}
            options={yesNo}
          />
        </Field>
        <Field
          id="employment-proofs"
          label="Can you share tax forms, work visas or work permits for all of these jobs if asked?"
        >
          <RadioGroup
            name="employment-proofs"
            value={value.employmentProofs}
            onChange={handleRadioChange('employmentProofs')}
            options={yesNo}
          />
        </Field>
      </div>
    </section>
  );
}
