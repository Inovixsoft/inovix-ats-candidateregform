import { useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  Input,
  Select,
} from './ui';
import { Education, EDUCATION_LEVELS, GRADE_TYPES, OTHER } from '../types';

interface EducationSectionProps {
  value: Education[];
  onChange: (value: Education[]) => void;
  /** The applicant removed the entry shown by default, so don't add it back. */
  removedAll: boolean;
  onRemovedAllChange: (removed: boolean) => void;
}

function newEntry(): Education {
  return {
    id: crypto.randomUUID(),
    schoolName: '',
    degree: '',
    fieldOfStudy: '',
    fromDate: '',
    toDate: '',
    level: '',
    levelOther: '',
    university: '',
    location: '',
    gradeType: '',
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
          Education {index + 1}
          {entry.level || entry.schoolName ? ` — ${entry.level || entry.schoolName}` : ''}
        </div>
        <button
          type="button"
          className="btn-remove-entry"
          onClick={() => onRemove(entry.id)}
          title="Remove education"
        >
          <Trash2 className="icon-sm" aria-hidden="true" />
          Remove
        </button>
      </div>
      <div className="entry-grid">
        <div className="field-stack">
          <Field id={`${errPrefix}-level`} label="Education level">
            <Select
              id={`${errPrefix}-level`}
              value={entry.level}
              onChange={(e) =>
                onEntryChange(entry.id, {
                  level: e.target.value,
                  levelOther: e.target.value === OTHER ? entry.levelOther : '',
                })
              }
              options={EDUCATION_LEVELS.map((l) => ({ value: l, label: l }))}
            />
          </Field>
          {entry.level === OTHER && (
            <Field id={`${errPrefix}-level-other`} label="Please specify the level" hint="e.g. ITI, Certificate course">
              <Input
                id={`${errPrefix}-level-other`}
                value={entry.levelOther}
                onChange={handleChange('levelOther')}
                maxLength={100}
              />
            </Field>
          )}
        </div>
        <Field id={`${errPrefix}-degree`} label="Degree / qualification" hint="e.g. B.Tech, Class 12 (ISC) Science">
          <Input id={`${errPrefix}-degree`} value={entry.degree} onChange={handleChange('degree')} maxLength={150} />
        </Field>
        <Field id={`${errPrefix}-field`} label="Field of study / stream" hint="e.g. Electrical Engineering, Science">
          <Input
            id={`${errPrefix}-field`}
            value={entry.fieldOfStudy}
            onChange={handleChange('fieldOfStudy')}
            maxLength={150}
          />
        </Field>
        <Field id={`${errPrefix}-school`} label="School or college">
          <Input id={`${errPrefix}-school`} value={entry.schoolName} onChange={handleChange('schoolName')} maxLength={150} />
        </Field>
        <Field id={`${errPrefix}-university`} label="University / board" hint="e.g. Anna University, CBSE, CISCE">
          <Input
            id={`${errPrefix}-university`}
            value={entry.university}
            onChange={handleChange('university')}
            maxLength={150}
          />
        </Field>
        <Field id={`${errPrefix}-location`} label="Location" hint="City, state, country">
          <Input id={`${errPrefix}-location`} value={entry.location} onChange={handleChange('location')} maxLength={150} />
        </Field>
        {/* From and To stay side by side on every screen size. */}
        <div className="date-pair">
          <Field id={`${errPrefix}-from`} label="From" hint="Month and year">
            <Input id={`${errPrefix}-from`} type="month" value={entry.fromDate} onChange={handleChange('fromDate')} />
          </Field>
          <Field id={`${errPrefix}-to`} label="To" hint="Month and year (or expected)">
            <Input id={`${errPrefix}-to`} type="month" value={entry.toDate} onChange={handleChange('toDate')} />
          </Field>
        </div>
        <Field id={`${errPrefix}-grade-type`} label="Grade type">
          <Select
            id={`${errPrefix}-grade-type`}
            value={entry.gradeType}
            onChange={handleChange('gradeType')}
            options={GRADE_TYPES.map((g) => ({ value: g, label: g }))}
          />
        </Field>
        <Field id={`${errPrefix}-grade`} label="Score" hint="As on your marksheet, e.g. 8.4, 3.6 or 82">
          <Input id={`${errPrefix}-grade`} value={entry.grade} onChange={handleChange('grade')} maxLength={30} />
        </Field>
      </div>
    </div>
  );
}

export function EducationSection({
  value,
  onChange,
  removedAll,
  onRemovedAllChange,
}: EducationSectionProps) {
  // Show one empty entry by default, unless the applicant removed it.
  const needsFirstEntry = !removedAll && value.length === 0;
  useEffect(() => {
    if (needsFirstEntry) onChange([newEntry()]);
  }, [needsFirstEntry, onChange]);

  const addEntry = () => {
    const entry = newEntry();
    onChange([...value, entry]);
    if (removedAll) onRemovedAllChange(false);
  };

  const removeEntry = (id: string) => {
    const rest = value.filter((e) => e.id !== id);
    onChange(rest);
    if (rest.length === 0) onRemovedAllChange(true);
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
        <p className="empty-state">
          No education added. You can continue, or click "Add Education" to add one.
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
        <Plus className="icon-sm" aria-hidden="true" />
        Add Education
      </button>
    </section>
  );
}
