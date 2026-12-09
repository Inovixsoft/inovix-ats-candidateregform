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
}

function newEntry(): WorkExperience {
  return {
    id: crypto.randomUUID(),
    companyName: '',
    jobTitle: '',
    employmentType: 'Full-time',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    responsibilities: '',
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
          Remove
        </button>
      </div>
      <div className="entry-grid">
        <Field label="Company name">
          <Input
            id={`${errPrefix}-company`}
            value={entry.companyName}
            onChange={handleChange('companyName')}
          />
        </Field>
        <Field label="Job title">
          <Input
            id={`${errPrefix}-title`}
            value={entry.jobTitle}
            onChange={handleChange('jobTitle')}
          />
        </Field>
        <Field label="Employment type">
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
        <Field label="Start date">
          <Input
            id={`${errPrefix}-start`}
            type="date"
            value={entry.startDate}
            onChange={handleChange('startDate')}
          />
        </Field>
        <Field label="End date">
          <Input
            id={`${errPrefix}-end`}
            type="date"
            value={entry.endDate}
            onChange={handleChange('endDate')}
          />
        </Field>
      </div>
      <div className="entry-grid full">
        <Field label="Currently working here">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              id={`${errPrefix}-current`}
              type="checkbox"
              checked={entry.currentlyWorking}
              onChange={handleChange('currentlyWorking')}
              style={{ accentColor: 'var(--primary)' }}
            />
            <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>
              I currently work here
            </span>
          </div>
        </Field>
      </div>
      <Field label="Job responsibilities" hint="Describe your key duties and achievements" className="full">
        <TextArea
          id={`${errPrefix}-responsibilities`}
          value={entry.responsibilities}
          onChange={handleChange('responsibilities')}
        />
      </Field>
    </div>
  );
}

export function WorkExperienceSection({
  value,
  onChange,
}: WorkExperienceSectionProps) {
  const addEntry = () => {
    const entry = newEntry();
    onChange([...value, entry]);
  };

  const removeEntry = (id: string) => {
    onChange(value.filter((e) => e.id !== id));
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

      {value.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: '20px 0' }}>
          No experience entries added yet. Click "Add Experience" to begin.
        </p>
      ) : (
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
      )}

      <button
        type="button"
        className="btn-add-section"
        onClick={addEntry}
      >
        + Add Another Experience
      </button>
    </section>
  );
}
