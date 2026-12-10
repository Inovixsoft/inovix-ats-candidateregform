import { Field, Input } from './ui';
import { SkillsInfo } from '../types';
import { REQUIRE_FIELDS } from '../config';

interface SkillsSectionProps {
  value: SkillsInfo;
  onChange: (value: SkillsInfo) => void;
  error?: string;
}

export function SkillsSection({ value, onChange, error }: SkillsSectionProps) {
  const set = (key: keyof SkillsInfo) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Skills, Certifications &amp; Languages</h2>
        <p className="section-subtitle">
          List the skills most relevant to this role.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid full">
        <Field id="qa-skills" label="Primary / core skills" required hint="Comma-separated, e.g. React, TypeScript, SQL">
          <Input id="qa-skills" showSuccess value={value.keySkills} onChange={set('keySkills')} error={error} maxLength={2000} />
        </Field>
        <Field id="skills-secondary" label="Secondary skills" hint="Optional, comma-separated">
          <Input id="skills-secondary" value={value.secondarySkills} onChange={set('secondarySkills')} maxLength={2000} />
        </Field>
        <Field id="skills-certifications" label="Certifications" hint="Optional, comma-separated, e.g. AWS Solutions Architect, PMP">
          <Input id="skills-certifications" value={value.certifications} onChange={set('certifications')} maxLength={2000} />
        </Field>
        <Field id="skills-languages" label="Languages" hint="Optional, with level, e.g. Hindi (native), English (fluent)">
          <Input id="skills-languages" value={value.languages} onChange={set('languages')} maxLength={500} />
        </Field>
      </div>
    </section>
  );
}
