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

  const handleRadioChange = (key: 'willingRelocate' | 'authorizedToWork') => (val: string) => {
    onChange({ ...value, [key]: val as YesNo });
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Additional Questions</h2>
        <p className="section-subtitle">
          Help us get to know you better. Fields marked with * are required.
        </p>
      </div>

      <div className="form-grid full">
        <Field label="Why are you interested in this position?" required>
          <TextArea
            id="qa-interest"
            value={value.interest}
            onChange={handleChange('interest')}
            error={errors.interest}
          />
        </Field>
        <Field label="What are your key skills?" required hint="Comma-separated, e.g. React, TypeScript, SQL">
          <Input
            id="qa-skills"
            value={value.keySkills}
            onChange={handleChange('keySkills')}
            error={errors.keySkills}
          />
        </Field>
        <Field label="Total years of experience" required hint="Whole number">
          <Input
            id="qa-years"
            type="number"
            value={value.yearsExperience}
            onChange={handleChange('yearsExperience')}
            error={errors.yearsExperience}
          />
        </Field>
        <Field label="Current salary" hint="Optional (e.g. $80,000)">
          <Input
            id="qa-current-salary"
            value={value.currentSalary}
            onChange={handleChange('currentSalary')}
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
      </div>
    </section>
  );
}
