import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { Documents, EMPTY_UPLOADED_FILE, UploadedFile } from '../types';
import { Paperclip, FileText, CircleCheck, CircleAlert, LoaderCircle } from 'lucide-react';
import { Field, formatFileSize } from './ui';
import { useFeedback } from '../lib/feedback';
import { REQUIRE_FIELDS } from '../config';

interface UploadFieldProps {
  docKey: keyof Documents;
  label: string;
  accept: string;
  value: UploadedFile;
  onChange: (doc: UploadedFile) => void;
}

type ReadState = { status: 'idle' } | { status: 'reading'; percent: number } | { status: 'ready' } | { status: 'failed' };

/** True when the file's extension is in the accept list (e.g. ".pdf, .doc, .docx"). */
function isAccepted(file: File, accept: string): boolean {
  const allowed = accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean);
  if (allowed.length === 0) return true;
  const name = file.name.toLowerCase();
  return allowed.some((ext) => name.endsWith(ext));
}

function UploadField({
  docKey,
  label,
  accept,
  value,
  onChange,
}: UploadFieldProps) {
  const { showToast } = useFeedback();
  const [displayName, setDisplayName] = useState(value.name);
  const [localFile, setLocalFile] = useState<File | null>(value.file);
  const [dragOver, setDragOver] = useState(false);
  const [rejected, setRejected] = useState('');
  const [read, setRead] = useState<ReadState>(value.file ? { status: 'ready' } : { status: 'idle' });
  const readerRef = useRef<FileReader | null>(null);
  const activeFile = localFile || value.file;

  useEffect(() => () => readerRef.current?.abort(), []);

  // Reads the file in the browser so the progress bar shows real progress; nothing is uploaded.
  const readLocally = (file: File) => {
    readerRef.current?.abort();
    const reader = new FileReader();
    readerRef.current = reader;
    setRead({ status: 'reading', percent: 0 });
    reader.onprogress = (e) => {
      if (e.lengthComputable) setRead({ status: 'reading', percent: Math.round((e.loaded / e.total) * 100) });
    };
    reader.onload = () => {
      setRead({ status: 'ready' });
      showToast({ message: `${file.name} added.` });
    };
    reader.onerror = () => setRead({ status: 'failed' });
    reader.readAsArrayBuffer(file);
  };

  const acceptFile = (selected: File | null) => {
    setRejected('');
    setLocalFile(selected);
    setDisplayName(selected ? selected.name : '');
    if (selected) {
      onChange({ file: selected, name: selected.name, size: selected.size });
      readLocally(selected);
    }
  };

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    e.target.value = '';
    acceptFile(selected);
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!dragOver) setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    if (!isAccepted(dropped, accept)) {
      setRejected(`${dropped.name} isn't an accepted file type. Use ${accept}.`);
      return;
    }
    acceptFile(dropped);
  };

  const handleRemove = () => {
    readerRef.current?.abort();
    setLocalFile(null);
    setDisplayName('');
    setRead({ status: 'idle' });
    onChange({ ...EMPTY_UPLOADED_FILE });
  };

  const triggerInput = () => {
    document.getElementById(`file-input-${String(docKey)}`)?.click();
  };

  const hasFile = !!activeFile;
  const inputId = `file-input-${String(docKey)}`;

  return (
    <Field label={label} hint={accept} id={inputId} error={rejected || undefined}>
      <input
        type="file"
        accept={accept}
        onChange={handleSelect}
        id={inputId}
        hidden
      />
      {hasFile ? (
        <div
          className={`file-item ${dragOver ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <FileText className="icon" aria-hidden="true" />
          <div className="file-info">
            <div className="file-name">{displayName || value.name}</div>
            <div className="file-meta">
              {formatFileSize(activeFile.size)} • {accept}
            </div>
            {read.status === 'reading' && (
              <div className="file-progress">
                <progress className="progress-bar" value={read.percent} max={100} aria-label={`Reading ${displayName}`} />
                <span className="file-status">
                  <LoaderCircle className="icon-sm spinner" aria-hidden="true" />
                  Reading file… {read.percent}%
                </span>
              </div>
            )}
            {read.status === 'ready' && (
              <span className="success-text">
                <CircleCheck className="icon-sm" aria-hidden="true" />
                Ready to submit
              </span>
            )}
            {read.status === 'failed' && (
              <span className="error-text">
                <CircleAlert className="icon-sm" aria-hidden="true" />
                This file couldn't be read. Try choosing it again.
              </span>
            )}
          </div>
          <div className="file-actions">
            <button type="button" className="btn-remove-file" onClick={handleRemove}>
              Remove
            </button>
            <button type="button" className="btn-replace-file" onClick={triggerInput}>
              Replace
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`upload-area ${dragOver ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <span className="upload-icon">
            <Paperclip className="icon" aria-hidden="true" />
          </span>
          <span className="upload-title">{dragOver ? 'Drop to add file' : 'Upload file'}</span>
          <span className="upload-hint">Drag and drop or click to browse</span>
          <span className="upload-accepted">Accepted: {accept}</span>
        </label>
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
          label={REQUIRE_FIELDS ? 'Upload Resume *' : 'Upload Resume'}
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

      <p className="section-note">
        Tip: You can replace or remove any uploaded file at any time before submitting.
      </p>
    </section>
  );
}
