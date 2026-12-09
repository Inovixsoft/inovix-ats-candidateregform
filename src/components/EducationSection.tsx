import {
  Field,
  Input,
} from './ui';
import { Education } from '../types';

interface EducationSectionProps {
  value: Education[];
  onChange: (value: Education[]) => void;
}

function newEntry(): Education {
  return {
    id: crypto.randomUUID(),
    schoolName: '',
    degree: '',
    fieldOfStudy: '',
    startYear: '',
    graduationYear: '',
    grade: '',
  };
}

function Entry({
  entry,
  index,
  onEntryChange,
  onRemove,
}: {
  entry: Education;
  index: number;
  onEntryChange: (id: string, patch: Partial<Education>) => void;
  onRemove: (id: string) => void;
}) {
  const errPrefix = `education-${entry.id}`;
  const handleChange =
    (key: keyof Education) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      onEntryChange(entry.id, { [key]: e.target.value });
    };

  return (
    <div className="entry-card">
      <div className="entry-header">
        <div className="entry-title">
          Education {index + 1}{' '}
          {entry.schoolName || entry.degree ? '—' : ''}
        </div>
        <button
          type="button"
          className="btn-remove-entry"
          onClick={() => onRemove(entry.id)}
          title="Remove education"
        >
          Remove
        </button>
      </div>
      <div className="entry-grid">
        <Field label="School / University name">
          <Input
            id={`${errPrefix}-school`}
            value={entry.schoolName}
            onChange={handleChange('schoolName')}
          />
        </Field>
        <Field label="Degree">
          <Input
            id={`${errPrefix}-degree`}
            value={entry.degree}
            onChange={handleChange('degree')}
          />
        </Field>
        <Field label="Field of study">
          <Input
            id={`${errPrefix}-field`}
            value={entry.fieldOfStudy}
            onChange={handleChange('fieldOfStudy')}
          />
        </Field>
        <Field label="Start year">
          <Input
            id={`${errPrefix}-start`}
            type="number"
            value={entry.startYear}
            onChange={handleChange('startYear')}
          />
        </Field>
        <Field label="Graduation year">
          <Input
            id={`${errPrefix}-graduation`}
            type="number"
            value={entry.graduationYear}
            onChange={handleChange('graduationYear')}
          />
        </Field>
        <Field label="Grade / Percentage">
          <Input
            id={`${errPrefix}-grade`}
            value={entry.grade}
            onChange={handleChange('grade')}
          />
        </Field>
      </div>
    </div>
  );
}

export function EducationSection({
  value,
  onChange,
}: EducationSectionProps) {
  const addEntry = () => {
    const entry = newEntry();
    onChange([...value, entry]);
  };

  const removeEntry = (id: string) => {
    onChange(value.filter((e) => e.id !== id));
  };

  const handleEntryChange = (id: string, patch: Partial<Education>) => {
    onChange(value.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Education Details</h2>
        <p className="section-subtitle">
          Add your academic qualifications. You can add multiple entries.
        </p>
      </div>

      {value.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: '20px 0' }}>
          No education entries added yet. Click "Add Education" to begin.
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
        + Add Education
      </button>
    </section>
  );
}
