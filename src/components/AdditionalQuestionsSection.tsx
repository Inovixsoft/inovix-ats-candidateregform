import {
  Field,
  Input,
  TextArea,
  RadioGroup,
} from './ui';
import {
  AdditionalQuestions,
  YES_NO_OPTIONS,
  YesNo,
} from '../types';
import { REQUIRE_FIELDS } from '../config';

interface AdditionalQuestionsSectionProps {
  value: AdditionalQuestions;
  onChange: (value: AdditionalQuestions) => void;
  errors: Record<string, string>;
}

export function AdditionalQuestionsSection({
  value,
  onChange,
  errors,
}: AdditionalQuestionsSectionProps) {
  const handleChange =
    (key: keyof AdditionalQuestions) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  const handleRadioChange = (key: 'willingRelocate' | 'authorizedToWork' | 'needsSponsorship') => (val: string) => {
    onChange({ ...value, [key]: val as YesNo });
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Screening Questions</h2>
        <p className="section-subtitle">
          A few questions from the hiring team.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid full">
        <Field label="Why are you interested in this position?" required>
          <TextArea
            id="qa-interest"
            showSuccess
            value={value.interest}
            onChange={handleChange('interest')}
            error={errors.interest}
          />
        </Field>
        <Field label="Total years of experience" required hint="Whole number">
          <Input
            id="qa-years"
            showSuccess
            type="number"
            value={value.yearsExperience}
            onChange={handleChange('yearsExperience')}
            error={errors.yearsExperience}
          />
        </Field>
        <Field label="Expected salary" hint="Optional (e.g. $100,000)">
          <Input
            id="qa-expected-salary"
            value={value.expectedSalary}
            onChange={handleChange('expectedSalary')}
          />
        </Field>
        <Field label="Notice period" hint="e.g. 2 weeks, 1 month, Immediately">
          <Input
            id="qa-notice"
            value={value.noticePeriod}
            onChange={handleChange('noticePeriod')}
          />
        </Field>
        <Field label="Earliest start date" hint="Optional">
          <Input
            id="qa-start-date"
            type="date"
            value={value.earliestStartDate}
            onChange={handleChange('earliestStartDate')}
          />
        </Field>
        <Field label="Are you willing to relocate?" required>
          <RadioGroup
            name="willing-relocate"
            value={value.willingRelocate}
            onChange={handleRadioChange('willingRelocate')}
            options={YES_NO_OPTIONS.map((v) => ({ value: v, label: v }))}
            error={errors.willingRelocate}
          />
        </Field>
        <Field label="Are you legally authorized to work in this location?" required>
          <RadioGroup
            name="authorized-work"
            value={value.authorizedToWork}
            onChange={handleRadioChange('authorizedToWork')}
            options={YES_NO_OPTIONS.map((v) => ({ value: v, label: v }))}
            error={errors.authorizedToWork}
          />
        </Field>
        <Field label="Will you now or in the future require visa sponsorship to work here?" required>
          <RadioGroup
            name="needs-sponsorship"
            value={value.needsSponsorship}
            onChange={handleRadioChange('needsSponsorship')}
            options={YES_NO_OPTIONS.map((v) => ({ value: v, label: v }))}
            error={errors.needsSponsorship}
          />
        </Field>
      </div>
    </section>
  );
}
