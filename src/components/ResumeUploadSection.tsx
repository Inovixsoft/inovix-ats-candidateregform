import { ChangeEvent, useState } from 'react';
import { Documents, EMPTY_UPLOADED_FILE, UploadedFile } from '../types';
import { Field, formatFileSize } from './ui';

interface UploadFieldProps {
  docKey: keyof Documents;
  label: string;
  accept: string;
  value: UploadedFile;
  onChange: (doc: UploadedFile) => void;
}

function UploadField({
  docKey,
  label,
  accept,
  value,
  onChange,
}: UploadFieldProps) {
  const [displayName, setDisplayName] = useState(value.name);
  const [localFile, setLocalFile] = useState<File | null>(value.file);
  const activeFile = localFile || value.file;

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setLocalFile(selected);
    setDisplayName(selected ? selected.name : '');
    e.target.value = '';
    if (selected) {
      onChange({ file: selected, name: selected.name, size: selected.size });
    }
  };

  const handleRemove = () => {
    setLocalFile(null);
    setDisplayName('');
    onChange({ ...EMPTY_UPLOADED_FILE });
  };

  const triggerInput = () => {
    document.getElementById(`file-input-${String(docKey)}`)?.click();
  };

  const hasFile = !!activeFile;
  const inputId = `file-input-${String(docKey)}`;

  return (
    <Field label={label} hint={accept} id={inputId}>
      <input
        type="file"
        accept={accept}
        onChange={handleSelect}
        id={inputId}
        style={{ display: 'none' }}
      />
      {hasFile ? (
        <div className="file-item">
          <div className="file-info">
            <div className="file-name">{displayName || value.name}</div>
            <div className="file-meta">
              {formatFileSize(activeFile.size)} • {accept}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
            <button type="button" className="btn-remove-file" onClick={handleRemove}>
              Remove
            </button>
            <button type="button" className="btn-replace-file" onClick={triggerInput}>
              Replace
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="upload-icon">📎</div>
          <div className="upload-title">Upload file</div>
          <div className="upload-hint">Drag and drop or click to browse</div>
          <div className="upload-accepted">Accepted: {accept}</div>
        </>
      )}
    </Field>
  );
}

interface ResumeUploadSectionProps {
  documents: Documents;
  onDocumentsChange: (documents: Documents) => void;
}

const ACCEPT = '.pdf, .doc, .docx';

export function ResumeUploadSection({
  documents,
  onDocumentsChange,
}: ResumeUploadSectionProps) {
  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Resume and Documents</h2>
        <p className="section-subtitle">
          Upload your resume and supporting documents. Files are not sent to any server.
        </p>
      </div>

      <div className="form-grid full">
        <UploadField
          docKey="resume"
          label="Upload Resume *"
          accept={ACCEPT}
          value={documents.resume}
          onChange={(doc) => onDocumentsChange({ ...documents, resume: doc })}
        />
        <UploadField
          docKey="coverLetter"
          label="Upload Cover Letter"
          accept={ACCEPT}
          value={documents.coverLetter}
          onChange={(doc) => onDocumentsChange({ ...documents, coverLetter: doc })}
        />
        <UploadField
          docKey="additionalDocuments"
          label="Additional Documents"
          accept={ACCEPT}
          value={documents.additionalDocuments}
          onChange={(doc) =>
            onDocumentsChange({ ...documents, additionalDocuments: doc })
          }
        />
      </div>

      <div className="section-divider" />

      <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
        Tip: You can replace or remove any uploaded file at any time before submitting.
      </p>
    </section>
  );
}
