import { useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  Input,
  Select,
  TextArea,
} from './ui';
import {
  EMPLOYMENT_TYPES,
  EmploymentType,
  WorkExperience,
} from '../types';

interface WorkExperienceSectionProps {
  value: WorkExperience[];
  onChange: (value: WorkExperience[]) => void;
  /** Optional professional summary, shown above the job entries. */
  summary: string;
  onSummaryChange: (text: string) => void;
  /** The applicant has no work experience yet (a fresher). */
  noExperience: boolean;
  onNoExperienceChange: (none: boolean) => void;
}

function newEntry(): WorkExperience {
  return {
    id: crypto.randomUUID(),
    companyName: '',
    jobTitle: '',
    employmentType: 'Full-time',
    location: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    roleDescription: '',
  };
}

function Entry({
  entry,
  index,
  onEntryChange,
  onRemove,
}: {
  entry: WorkExperience;
  index: number;
  onEntryChange: (id: string, patch: Partial<WorkExperience>) => void;
  onRemove: (id: string) => void;
}) {
  const errPrefix = `experience-${entry.id}`;
  const handleChange =
    (key: keyof WorkExperience) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const val =
        key === 'currentlyWorking'
          ? (e.target as HTMLInputElement).checked
          : e.target.value;
      onEntryChange(entry.id, { [key]: val });
    };

  return (
    <div className="entry-card">
      <div className="entry-header">
        <div className="entry-title">
          Experience {index + 1}{' '}
          {entry.companyName || entry.jobTitle ? '—' : ''}
        </div>
        <button
          type="button"
          className="btn-remove-entry"
          onClick={() => onRemove(entry.id)}
          title="Remove experience"
        >
          <Trash2 className="icon-sm" aria-hidden="true" />
          Remove
        </button>
      </div>
      <div className="entry-grid">
        <Field id={`${errPrefix}-company`} label="Company name">
          <Input
            id={`${errPrefix}-company`}
            value={entry.companyName}
            onChange={handleChange('companyName')}
          />
        </Field>
        <Field id={`${errPrefix}-title`} label="Job title">
          <Input
            id={`${errPrefix}-title`}
            value={entry.jobTitle}
            onChange={handleChange('jobTitle')}
          />
        </Field>
        <Field id={`${errPrefix}-location`} label="Location" hint="City, country or Remote">
          <Input
            id={`${errPrefix}-location`}
            value={entry.location}
            onChange={handleChange('location')}
          />
        </Field>
        <Field id={`${errPrefix}-type`} label="Employment type" hint="Optional">
          <Select
            id={`${errPrefix}-type`}
            value={entry.employmentType}
            onChange={(e) =>
              onEntryChange(entry.id, {
                employmentType: e.target.value as EmploymentType,
              })
            }
            options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))}
          />
        </Field>
        {/* Start and End stay side by side on every screen size. */}
        <div className="date-pair">
          <Field id={`${errPrefix}-start`} label="Start date">
            <Input
              id={`${errPrefix}-start`}
              type="date"
              value={entry.startDate}
              onChange={handleChange('startDate')}
            />
          </Field>
          <Field id={`${errPrefix}-end`} label="End date">
            <Input
              id={`${errPrefix}-end`}
              type="date"
              value={entry.endDate}
              onChange={handleChange('endDate')}
            />
          </Field>
        </div>
      </div>
      <div className="entry-grid full">
        <Field id={`${errPrefix}-current`} label="Currently working here">
          <label className="switch-row">
            <input
              id={`${errPrefix}-current`}
              type="checkbox"
              role="switch"
              className="switch"
              checked={entry.currentlyWorking}
              onChange={handleChange('currentlyWorking')}
            />
            <span>
              I currently work here
            </span>
          </label>
        </Field>
      </div>
      <Field id={`${errPrefix}-role-description`} label="Role description" hint="Describe your key duties and achievements" className="full">
        <TextArea
          id={`${errPrefix}-role-description`}
          value={entry.roleDescription}
          onChange={handleChange('roleDescription')}
        />
      </Field>
    </div>
  );
}

export function WorkExperienceSection({
  value,
  onChange,
  summary,
  onSummaryChange,
  noExperience,
  onNoExperienceChange,
}: WorkExperienceSectionProps) {
  // Show one empty entry by default, unless the applicant said they have no experience.
  const needsFirstEntry = !noExperience && value.length === 0;
  useEffect(() => {
    if (needsFirstEntry) onChange([newEntry()]);
  }, [needsFirstEntry, onChange]);

  const addEntry = () => {
    const entry = newEntry();
    onChange([...value, entry]);
  };

  const removeEntry = (id: string) => {
    const rest = value.filter((e) => e.id !== id);
    onChange(rest);
    // Closing the last entry means "no work experience".
    if (rest.length === 0) onNoExperienceChange(true);
  };

  const setNoExperience = (none: boolean) => {
    onNoExperienceChange(none);
    if (none) onChange([]);
  };

  const handleEntryChange = (id: string, patch: Partial<WorkExperience>) => {
    onChange(value.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Work Experience</h2>
        <p className="section-subtitle">
          Add your current and previous positions. You can add multiple entries.
        </p>
      </div>

      <div className="form-grid full">
        <Field
          id="professional-summary"
          label="Professional summary"
          hint="Optional. A few lines about your experience, strengths and what you are looking for."
        >
          <TextArea
            id="professional-summary"
            value={summary}
            onChange={(e) => onSummaryChange(e.target.value)}
            maxLength={2000}
          />
        </Field>
      </div>

      <div className="form-grid full">
        <Field id="no-work-experience" label="No work experience yet?">
          <label className="switch-row">
            <input
              id="no-work-experience"
              type="checkbox"
              role="switch"
              className="switch"
              checked={noExperience}
              onChange={(e) => setNoExperience(e.target.checked)}
            />
            <span>I'm a fresher and have no work experience</span>
          </label>
        </Field>
      </div>

      {noExperience ? (
        <p className="empty-state">
          No problem. You can skip this part and continue. Turn the switch off to add experience.
        </p>
      ) : (
        <>
          <div>
            {value.map((entry, index) => (
              <Entry
                key={entry.id}
                entry={entry}
                index={index}
                onEntryChange={handleEntryChange}
                onRemove={removeEntry}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn-add-section"
            onClick={addEntry}
          >
            <Plus className="icon-sm" aria-hidden="true" />
            Add Another Experience
          </button>
        </>
      )}
    </section>
  );
}
