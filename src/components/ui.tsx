import { ReactNode, useState } from 'react';

export interface FieldProps {
  id?: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, required, hint, error, children, className }: FieldProps) {
  const fieldId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : 'field');
  return (
    <div className={`field ${className || ''}`}>
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

export function Input({ label, required, hint, error, id, ...rest }: InputProps) {
  return (
    <Field id={id || label} label={label} required={required} hint={hint} error={error}>
      <input id={id || label || ''} className={`input ${error ? 'error' : ''}`} {...rest} />
    </Field>
  );
}

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

export function TextArea({ label, required, hint, error, id, ...rest }: TextAreaProps) {
  return (
    <Field id={id || label} label={label} required={required} hint={hint} error={error}>
      <textarea id={id || label || ''} className={`input textarea ${error ? 'error' : ''}`} {...rest} />
    </Field>
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, required, hint, error, options, id, ...rest }: SelectProps) {
  return (
    <Field id={id || label} label={label} required={required} hint={hint} error={error}>
      <select id={id || label || ''} className="input" {...rest}>
        <option value="">{label ? `Select ${label}` : 'Select an option'}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export interface RadioGroupProps {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function RadioGroup({ label, required, hint, error, name, options, value, onChange }: RadioGroupProps) {
  return (
    <Field id={name} label={label} required={required} hint={hint} error={error}>
      <div className="radio-group">
        {options.map((o) => (
          <label key={o.value} className="radio-item">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </Field>
  );
}

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
}

export function Checkbox({ label, required, error, id, ...rest }: CheckboxProps) {
  return (
    <Field id={id || label} label={label} required={required} error={error}>
      <label className="checkbox-item">
        <input type="checkbox" className="consent-checkbox" id={id || label} {...rest} />
        {label}
      </label>
    </Field>
  );
}

export function useUpload(initialName = '') {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState(initialName);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setName(selected ? selected.name : '');
    e.target.value = '';
  };

  const remove = () => {
    setFile(null);
    setName('');
  };

  return { file, name, handleSelect, remove, setName, setFile };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
