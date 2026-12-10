/**
 * The ONE place the frontend talks to the backend.
 *
 * Every function returns the same shape the backend will return:
 *   { success: true,  data: ... }
 *   { success: false, errors?: { fieldName: "message" }, message?: "..." }
 * Field names in `errors` are the form's own field names (firstName, email,
 * resume, keySkills ...), so the app can put each message under its input.
 *
 * If the backend can't be reached, every function returns success: false with
 * a friendly message, so the page shows an error instead of breaking.
 *
 * Endpoints the real backend should provide (base URL = VITE_API_URL):
 *   GET  /jobs/:jobId                         -> JobInfo
 *   POST /applications                        { jobId, step, data, stepIndex, partial } -> { applicationId }
 *   PUT  /applications/:id/steps/:step        { jobId, step, data, stepIndex, partial } -> { applicationId }
 *   POST /uploads  (multipart: kind, file)    -> { fileId, name, size }
 *   POST /applications/:id/submit             { accuracyConfirmed, website_url_confirm } -> { reference, email }
 *   POST /applications/:id/resume-link        { email } -> {}
 *   GET  /drafts/:token                       -> { applicationId, step, data }
 */
import { API_BASE_URL } from '../config';
import type { Education, FamilyMember, FormData as ApplicationData, JobInfo, UploadedFile, WorkExperience } from '../types';

/* ---------- shared types ---------- */

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; errors?: Record<string, string>; message?: string };

/** Which part of the form a save belongs to (one per form step). */
export type StepKey = 'job' | 'personal' | 'experience' | 'education' | 'screening' | 'eeo';

export type UploadKind = 'resume' | 'coverLetter' | 'document';

/** The application as it is stored: the form data without the browser File objects. */
export type DraftData = ApplicationData;

export interface SavedDraft {
  applicationId: string;
  /** Index of the step to reopen. */
  step: number;
  data: DraftData;
}

export interface SubmitPayload {
  accuracyConfirmed: boolean;
  /** Spam trap. Real people never see this field, so it should always be empty. */
  website_url_confirm: string;
}

export interface SubmitReceipt {
  reference: string;
  /** The address the confirmation email was sent to. */
  email: string;
}

/* ---------- upload rules (checked in the browser and again by the server) ---------- */

export const UPLOAD_ACCEPT = '.pdf, .doc, .docx';
export const UPLOAD_MAX_MB = 5;
const UPLOAD_EXTENSIONS = ['.pdf', '.doc', '.docx'];

/** Returns a message if the file is the wrong type or too big, otherwise undefined. */
export function checkUploadFile(file: File): string | undefined {
  const name = file.name.toLowerCase();
  if (!UPLOAD_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return `${file.name} isn't a PDF, DOC or DOCX file. Please choose one of those.`;
  }
  if (file.size > UPLOAD_MAX_MB * 1024 * 1024) {
    return `${file.name} is larger than ${UPLOAD_MAX_MB} MB. Please choose a smaller file.`;
  }
  if (file.size === 0) return `${file.name} is empty. Please choose another file.`;
  return undefined;
}

/** True when nothing has been typed in a work experience entry. */
export function isBlankExperience(e: WorkExperience): boolean {
  return [e.companyName, e.jobTitle, e.location, e.startDate, e.endDate, e.roleDescription].every(
    (v) => !v || !String(v).trim(),
  );
}

/** True when nothing has been typed in an education entry. */
export function isBlankEducation(e: Education): boolean {
  return [
    e.schoolName, e.degree, e.fieldOfStudy, e.fromDate, e.toDate,
    e.level, e.university, e.location, e.gradeType, e.grade,
  ].every((v) => !v || !String(v).trim());
}

/** True when nothing has been typed in a family member entry. */
export function isBlankFamilyMember(m: FamilyMember): boolean {
  return [m.name, m.relationship, m.relationshipOther, m.dateOfBirth, m.occupation].every((v) => !v || !String(v).trim());
}

/** Strips File objects so the data can be sent as JSON or stored. */
export function toDraftData(data: ApplicationData): DraftData {
  const strip = (f: UploadedFile): UploadedFile => ({ ...f, file: null });
  return {
    ...data,
    // The empty entry shown by default is not sent until something is typed in it.
    workExperience: data.workExperience.filter((e) => !isBlankExperience(e)),
    education: data.education.filter((e) => !isBlankEducation(e)),
    identity: { ...data.identity, familyMembers: data.identity.familyMembers.filter((m) => !isBlankFamilyMember(m)) },
    documents: {
      resume: strip(data.documents.resume),
      coverLetter: strip(data.documents.coverLetter),
      additionalDocuments: strip(data.documents.additionalDocuments),
    },
  };
}

const NETWORK_ERROR = "We couldn't reach the server. Check your connection and try again.";

/* ---------- public functions ---------- */

export function getJob(jobId: string): Promise<ApiResult<JobInfo>> {
  return http('GET', `/jobs/${encodeURIComponent(jobId)}`);
}

/**
 * Saves one step. Pass applicationId null for the first save; the reply carries the new id.
 * stepIndex is the step to reopen from a "finish later" link.
 * partial: true skips the server's required-field checks (used by "Save and finish later").
 */
export function saveStep(
  applicationId: string | null,
  step: StepKey,
  data: DraftData,
  stepIndex: number,
  { partial = false }: { partial?: boolean } = {},
): Promise<ApiResult<{ applicationId: string }>> {
  const body = { jobId: data.jobInfo.jobId, step, data, stepIndex, partial };
  return applicationId
    ? http('PUT', `/applications/${encodeURIComponent(applicationId)}/steps/${step}`, body)
    : http('POST', '/applications', body);
}

/** Uploads a file and reports progress from 0 to 100. */
export function uploadFile(
  kind: UploadKind,
  file: File,
  onProgress: (percent: number) => void,
): { promise: Promise<ApiResult<{ fileId: string; name: string; size: number }>>; cancel: () => void } {
  const problem = checkUploadFile(file);
  if (problem) return { promise: Promise.resolve({ success: false, errors: { [kind]: problem } }), cancel: () => {} };
  return xhrUpload(kind, file, onProgress);
}

export function submit(applicationId: string, payload: SubmitPayload): Promise<ApiResult<SubmitReceipt>> {
  return http('POST', `/applications/${encodeURIComponent(applicationId)}/submit`, payload);
}

/** Loads a saved draft from the token in a "finish later" link. */
export function resumeDraft(token: string): Promise<ApiResult<SavedDraft>> {
  return http('GET', `/drafts/${encodeURIComponent(token)}`);
}

/** Asks the server to email a "finish your application" link. */
export function requestResumeLink(applicationId: string, email: string): Promise<ApiResult<Record<string, never>>> {
  return http('POST', `/applications/${encodeURIComponent(applicationId)}/resume-link`, { email });
}

/* ---------- real backend ---------- */

/** True when VITE_API_URL is set. Logs a hint for developers when it isn't. */
function apiConfigured(): boolean {
  if (API_BASE_URL) return true;
  console.error('VITE_API_URL is not set. Add it to the .env file (see .env.example).');
  return false;
}

async function http<T>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  if (!apiConfigured()) return { success: false, message: NETWORK_ERROR };
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (json && typeof json === 'object' && 'success' in json) return json;
    return { success: false, message: `The server answered with an unexpected response (${res.status}).` };
  } catch {
    return { success: false, message: NETWORK_ERROR };
  }
}

function xhrUpload(kind: UploadKind, file: File, onProgress: (percent: number) => void) {
  if (!apiConfigured()) return { promise: Promise.resolve({ success: false, message: NETWORK_ERROR } as const), cancel: () => {} };
  const xhr = new XMLHttpRequest();
  const promise = new Promise<ApiResult<{ fileId: string; name: string; size: number }>>((resolve) => {
    const body = new FormData();
    body.append('kind', kind);
    body.append('file', file);
    xhr.open('POST', `${API_BASE_URL}/uploads`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        resolve(JSON.parse(xhr.responseText));
      } catch {
        resolve({ success: false, message: `Upload failed (${xhr.status}).` });
      }
    };
    xhr.onerror = () => resolve({ success: false, message: NETWORK_ERROR });
    xhr.onabort = () => resolve({ success: false, message: 'Upload cancelled.' });
    xhr.send(body);
  });
  return { promise, cancel: () => xhr.abort() };
}
