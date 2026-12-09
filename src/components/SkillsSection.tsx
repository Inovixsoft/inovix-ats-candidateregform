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
        <h2 className="section-title">Skills</h2>
        <p className="section-subtitle">
          List the skills most relevant to this role.{REQUIRE_FIELDS && ' Fields marked with * are required.'}
        </p>
      </div>

      <div className="form-grid full">
        <Field label="What are your key skills?" required hint="Comma-separated, e.g. React, TypeScript, SQL">
          <Input id="qa-skills" showSuccess value={value.keySkills} onChange={set('keySkills')} error={error} />
        </Field>
        <Field label="Certifications" hint="Optional, comma-separated, e.g. AWS Solutions Architect, PMP">
          <Input id="skills-certifications" value={value.certifications} onChange={set('certifications')} />
        </Field>
        <Field label="Languages" hint="Optional, with level, e.g. English (fluent), Hindi (native)">
          <Input id="skills-languages" value={value.languages} onChange={set('languages')} />
        </Field>
      </div>
    </section>
  );
}
