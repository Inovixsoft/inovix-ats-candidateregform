import { ChangeEvent } from 'react';
import { Field, Input, Select, TextArea } from './ui';
import {
  EMPLOYMENT_TYPES,
  EmploymentType,
  JobInfo,
} from '../types';

interface JobInfoSectionProps {
  value: JobInfo;
  onChange: (value: JobInfo) => void;
  onLogoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  logoPreview: string | null;
  errors: Record<string, string>;
}

export function JobInfoSection({
  value,
  onChange,
  onLogoChange,
  logoPreview,
  errors,
}: JobInfoSectionProps) {
  const handleChange =
    (key: keyof JobInfo) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      onChange({ ...value, [key]: e.target.value });
    };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Job Information</h2>
        <p className="section-subtitle">
          Review the position details below before applying.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 10,
            border: '2px dashed var(--border)',
            background: 'var(--surface-sunken)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {logoPreview ? (
            <img
              src={logoPreview}
              alt="Company logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
            />
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 600 }}>Logo</span>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <Field
            id="company-logo-upload"
            label="Company logo"
            hint="PNG or JPG (frontend preview only)"
          >
            <input type="file" accept="image/*" onChange={onLogoChange} style={{ width: '100%' }} />
          </Field>
        </div>
      </div>

      <div className="form-grid">
        <Field label="Company name" required hint="The hiring organization">
          <Input
            id="job-company-name"
            value={value.companyName}
            onChange={handleChange('companyName')}
            error={errors.companyName}
          />
        </Field>
        <Field label="Job title" required hint="e.g. Senior Software Engineer">
          <Input
            id="job-title"
            value={value.jobTitle}
            onChange={handleChange('jobTitle')}
            error={errors.jobTitle}
          />
        </Field>
        <Field label="Job location" required hint="City, country or Remote">
          <Input
            id="job-location"
            value={value.jobLocation}
            onChange={handleChange('jobLocation')}
            error={errors.jobLocation}
          />
        </Field>
        <Field label="Employment type" required>
          <Select
            id="job-employment-type"
            value={value.employmentType}
            onChange={(e) => onChange({ ...value, employmentType: e.target.value as EmploymentType })}
            options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))}
            error={errors.employmentType}
          />
        </Field>
      </div>

      <Field label="Job description summary" required hint="A brief overview of the role" className="full">
        <TextArea
          id="job-description"
          value={value.jobDescription}
          onChange={handleChange('jobDescription')}
          error={errors.jobDescription}
        />
      </Field>

      <div className="section-divider" />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
          Ready to apply?
        </span>
        <span style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
          Fill in your details in the sections below to apply for this position.
        </span>
      </div>
    </section>
  );
}
