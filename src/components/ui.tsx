import { ReactNode, useState } from 'react';
import { ChevronDown, CircleAlert, CircleCheck } from 'lucide-react';
import { REQUIRE_FIELDS } from '../config';

export interface FieldProps {
  id?: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Success message shown when the field is valid (system success variant). */
  success?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, required, hint, error, success, children, className }: FieldProps) {
  const fieldId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : 'field');
  return (
    <div className={`field ${className || ''}`}>
      {label && (
        <label htmlFor={fieldId} id={`${fieldId}-label`} className="field-label">
          {label}
          {required && REQUIRE_FIELDS && <span className="field-required">*</span>}
        </label>
      )}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="error-text">
          <CircleAlert className="icon-sm" aria-hidden="true" />
          {error}
        </span>
      )}
      {!error && success && (
        <span className="success-text">
          <CircleCheck className="icon-sm" aria-hidden="true" />
          {success}
        </span>
      )}
    </div>
  );
}

/** Shared by inputs: after the user leaves a field, show "Looks good" if it is filled and valid. */
const SUCCESS_MESSAGE = 'Looks good';

function useSuccessState<E extends HTMLElement>(
  showSuccess: boolean | undefined,
  error: string | undefined,
  value: unknown,
  onBlur: React.FocusEventHandler<E> | undefined,
) {
  const [touched, setTouched] = useState(false);
  const filled = value !== undefined && value !== null && String(value).trim() !== '';
  const success = showSuccess && touched && !error && filled ? SUCCESS_MESSAGE : undefined;
  const handleBlur: React.FocusEventHandler<E> = (e) => {
    setTouched(true);
    onBlur?.(e);
  };
  return { success, handleBlur };
}

/**
 * Success state ("Looks good", icon + text) drawn inside the field's right edge,
 * so it never pushes the layout (and the Next button) around when it appears.
 */
function SuccessAdornment({ message }: { message?: string }) {
  return (
    <span className="input-adornment" role="status" aria-live="polite">
      {message && (
        <span className="success-text">
          <CircleCheck className="icon-sm" aria-hidden="true" />
          {message}
        </span>
      )}
    </span>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Show the "Looks good" success state once the field is filled and valid. */
  showSuccess?: boolean;
}

export function Input({ label, required, hint, error, id, showSuccess, onBlur, ...rest }: InputProps) {
  const { success, handleBlur } = useSuccessState(showSuccess, error, rest.value, onBlur);
  return (
    <Field id={id || label} label={label} required={required} hint={hint} error={error}>
      <span className="input-wrap">
        <input
          id={id || label || ''}
          className={`input ${error ? 'error' : success ? 'success' : ''}`}
          onBlur={handleBlur}
          {...rest}
        />
        <SuccessAdornment message={success} />
      </span>
    </Field>
  );
}

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Show the "Looks good" success state once the field is filled and valid. */
  showSuccess?: boolean;
}

export function TextArea({ label, required, hint, error, id, showSuccess, onBlur, ...rest }: TextAreaProps) {
  const { success, handleBlur } = useSuccessState(showSuccess, error, rest.value, onBlur);
  return (
    <Field id={id || label} label={label} required={required} hint={hint} error={error}>
      <span className="input-wrap">
        <textarea
          id={id || label || ''}
          className={`input textarea ${error ? 'error' : success ? 'success' : ''}`}
          onBlur={handleBlur}
          {...rest}
        />
        <SuccessAdornment message={success} />
      </span>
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
      <span className="select-wrap">
        <select id={id || label || ''} className="input" {...rest}>
          <option value="">{label ? `Select ${label}` : 'Select an option'}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="select-icon" aria-hidden="true" />
      </span>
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
      {/* Named by the label of the Field around it, whose id is `${name}-label`. */}
      <div className="radio-group" role="radiogroup" aria-labelledby={`${name}-label`}>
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
