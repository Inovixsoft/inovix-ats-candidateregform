import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { Documents, EMPTY_UPLOADED_FILE, UploadedFile } from '../types';
import { Paperclip, FileText, CircleCheck, CircleAlert, LoaderCircle } from 'lucide-react';
import { Field, RadioGroup, TextArea, formatFileSize } from './ui';
import { useFeedback } from '../lib/feedback';
import { BACKEND_CONNECTED, REQUIRE_FIELDS } from '../config';
import { checkUploadFile, uploadFile, UPLOAD_ACCEPT, UPLOAD_MAX_MB, type UploadKind } from '../lib/api';

interface UploadFieldProps {
  docKey: keyof Documents;
  kind: UploadKind;
  label: string;
  value: UploadedFile;
  onChange: (doc: UploadedFile) => void;
  /** An error for this file from the server (e.g. "Please upload your resume"). */
  error?: string;
}

type UploadState =
  | { status: 'idle' }
  | { status: 'uploading'; percent: number }
  | { status: 'ready' }
  | { status: 'failed'; message: string };

const ACCEPT_TEXT = `PDF, DOC or DOCX, up to ${UPLOAD_MAX_MB} MB`;

function UploadField({ docKey, kind, label, value, onChange, error }: UploadFieldProps) {
  const { showToast } = useFeedback();
  const [dragOver, setDragOver] = useState(false);
  const [rejected, setRejected] = useState('');
  const [upload, setUpload] = useState<UploadState>(value.fileId ? { status: 'ready' } : { status: 'idle' });
  // The file being uploaded right now. `value` only changes once its upload has finished.
  const [pending, setPending] = useState<File | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelRef.current?.(), []);

  const startUpload = async (file: File) => {
    cancelRef.current?.();
    if (!BACKEND_CONNECTED) {
      // No backend yet: keep the file on this page only, so the form can still be clicked through.
      setRejected('');
      setPending(null);
      setUpload({ status: 'ready' });
      onChange({ file, fileId: `local-${file.name}`, name: file.name, size: file.size });
      return;
    }
    setRejected('');
    setPending(file);
    setUpload({ status: 'uploading', percent: 0 });
    const { promise, cancel } = uploadFile(kind, file, (percent) => setUpload({ status: 'uploading', percent }));
    cancelRef.current = cancel;
    const result = await promise;
    if (cancelRef.current !== cancel) return; // replaced or removed meanwhile
    cancelRef.current = null;
    if (result.success) {
      setPending(null);
      setUpload({ status: 'ready' });
      onChange({ file, fileId: result.data.fileId, name: result.data.name, size: result.data.size });
      showToast({ message: `${file.name} uploaded.` });
    } else {
      setUpload({ status: 'failed', message: result.errors?.[kind] ?? result.message ?? 'Upload failed. Please try again.' });
    }
  };

  const acceptFile = (selected: File | null | undefined) => {
    if (!selected) return;
    const problem = checkUploadFile(selected);
    if (problem) {
      setRejected(problem);
      return;
    }
    void startUpload(selected);
  };

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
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
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleRemove = () => {
    cancelRef.current?.();
    cancelRef.current = null;
    setPending(null);
    setRejected('');
    setUpload({ status: 'idle' });
    onChange({ ...EMPTY_UPLOADED_FILE });
  };

  const inputId = `file-input-${String(docKey)}`;
  const triggerInput = () => document.getElementById(inputId)?.click();

  // What to show in the file row: the file being uploaded, or the one already uploaded.
  const shown = pending ? { name: pending.name, size: pending.size } : value.fileId ? value : null;

  return (
    <Field label={label} hint={ACCEPT_TEXT} id={inputId} error={rejected || error || undefined}>
      <input type="file" accept={UPLOAD_ACCEPT} onChange={handleSelect} id={inputId} hidden />
      {shown ? (
        <div
          className={`file-item ${dragOver ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <FileText className="icon" aria-hidden="true" />
          <div className="file-info">
            <div className="file-name">{shown.name}</div>
            <div className="file-meta">{formatFileSize(shown.size)}</div>
            {upload.status === 'uploading' && (
              <div className="file-progress">
                <progress className="progress-bar" value={upload.percent} max={100} aria-label={`Uploading ${shown.name}`} />
                <span className="file-status">
                  <LoaderCircle className="icon-sm spinner" aria-hidden="true" />
                  Uploading… {upload.percent}%
                </span>
              </div>
            )}
            {upload.status === 'ready' && (
              <span className="success-text">
                <CircleCheck className="icon-sm" aria-hidden="true" />
                {BACKEND_CONNECTED ? 'Uploaded' : 'Added (not uploaded, no backend yet)'}
              </span>
            )}
            {upload.status === 'failed' && (
              <span className="error-text">
                <CircleAlert className="icon-sm" aria-hidden="true" />
                {upload.message}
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
          <span className="upload-accepted">Accepted: {ACCEPT_TEXT}</span>
        </label>
      )}
    </Field>
  );
}

interface ResumeUploadSectionProps {
  documents: Documents;
  onDocumentsChange: (documents: Documents) => void;
  /** Optional typed cover letter. */
  coverLetterText: string;
  onCoverLetterTextChange: (text: string) => void;
  errors: Record<string, string>;
}

type CoverLetterMode = 'upload' | 'type';

const COVER_LETTER_MODES = [
  { value: 'upload', label: 'Upload a file' },
  { value: 'type', label: 'Type it here' },
];

export function ResumeUploadSection({
  documents,
  onDocumentsChange,
  coverLetterText,
  onCoverLetterTextChange,
  errors,
}: ResumeUploadSectionProps) {
  // One cover letter only: either an uploaded file or typed text. Opens on "Type" if text was already typed.
  const [coverMode, setCoverMode] = useState<CoverLetterMode>(
    coverLetterText.trim() && !documents.coverLetter.fileId ? 'type' : 'upload',
  );

  // Switching clears the other choice, so only one cover letter is ever sent.
  const changeCoverMode = (mode: string) => {
    if (mode === coverMode) return;
    if (mode === 'type' && documents.coverLetter.fileId) {
      onDocumentsChange({ ...documents, coverLetter: { ...EMPTY_UPLOADED_FILE } });
    }
    if (mode === 'upload' && coverLetterText) onCoverLetterTextChange('');
    setCoverMode(mode as CoverLetterMode);
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Resume and Documents</h2>
        <p className="section-subtitle">Upload your resume and any supporting documents.</p>
      </div>

      <div className="form-grid full">
        <UploadField
          docKey="resume"
          kind="resume"
          label={REQUIRE_FIELDS ? 'Upload Resume *' : 'Upload Resume'}
          value={documents.resume}
          error={errors.resume}
          onChange={(doc) => onDocumentsChange({ ...documents, resume: doc })}
        />
        <div className="field-stack">
          <RadioGroup
            name="cover-letter-mode"
            label="Cover Letter"
            hint="Optional. Upload a file or type it here. Switching clears the other one."
            options={COVER_LETTER_MODES}
            value={coverMode}
            onChange={changeCoverMode}
          />
          {coverMode === 'upload' ? (
            <UploadField
              docKey="coverLetter"
              kind="coverLetter"
              label="Upload Cover Letter"
              value={documents.coverLetter}
              error={errors.coverLetter}
              onChange={(doc) => onDocumentsChange({ ...documents, coverLetter: doc })}
            />
          ) : (
            <Field id="cover-letter-text" label="Type your cover letter" hint="Up to 5000 characters">
              <TextArea
                id="cover-letter-text"
                value={coverLetterText}
                onChange={(e) => onCoverLetterTextChange(e.target.value)}
                maxLength={5000}
              />
            </Field>
          )}
        </div>
        <UploadField
          docKey="additionalDocuments"
          kind="document"
          label="Additional Documents"
          value={documents.additionalDocuments}
          error={errors.additionalDocuments}
          onChange={(doc) => onDocumentsChange({ ...documents, additionalDocuments: doc })}
        />
      </div>

      <div className="section-divider" />

      <p className="section-note">Tip: You can replace or remove any uploaded file at any time before submitting.</p>
    </section>
  );
}
