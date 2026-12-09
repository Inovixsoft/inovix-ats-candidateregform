import { Building2, CircleAlert, Info, RotateCw } from 'lucide-react';
import { JobInfo } from '../types';

export type JobLoadState =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'error'; message: string }
  /** No backend address is set yet, so there is no job to load. */
  | { status: 'offline' };

interface JobInfoSectionProps {
  job: JobInfo;
  load: JobLoadState;
  onRetry: () => void;
}

/**
 * Read-only summary of the job being applied for. The candidate doesn't type
 * anything here: the details come from the job post, loaded from the jobs API.
 */
export function JobInfoSection({ job, load, onRetry }: JobInfoSectionProps) {
  if (load.status === 'loading') return <JobSkeleton />;
  if (load.status === 'offline') {
    return (
      <section className="form-section">
        <div className="section-header">
          <h2 className="section-title">Job Information</h2>
          <p className="section-subtitle">The position you are applying for.</p>
        </div>
        <p className="alert alert-info">
          <Info className="icon-sm" aria-hidden="true" />
          Job details will appear here once the backend is connected.
        </p>
      </section>
    );
  }
  if (load.status === 'error') {
    return (
      <section className="form-section">
        <div className="section-header">
          <h2 className="section-title">Job Information</h2>
        </div>
        <div className="alert job-error" role="alert">
          <CircleAlert className="icon-sm" aria-hidden="true" />
          <span>{load.message}</span>
        </div>
        <button type="button" className="btn btn-ghost job-retry" onClick={onRetry}>
          <RotateCw className="icon-sm" aria-hidden="true" />
          Try again
        </button>
      </section>
    );
  }

  const details = [
    { label: 'Company', value: job.companyName },
    { label: 'Department', value: job.department },
    { label: 'Location', value: job.jobLocation },
    { label: 'Employment type', value: job.employmentType },
  ];

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Job Information</h2>
        <p className="section-subtitle">The position you are applying for.</p>
      </div>

      <div className="logo-row job-heading">
        <div className="logo-preview job-logo">
          {job.logoUrl ? (
            <img src={job.logoUrl} alt={`${job.companyName} logo`} className="logo-preview-img" />
          ) : (
            <Building2 className="icon-lg" strokeWidth={1.5} aria-hidden="true" />
          )}
        </div>
        <div className="job-heading-text">
          <h3 className="job-title" id="job-title">
            {job.jobTitle}
          </h3>
          <p className="job-company">{job.companyName}</p>
        </div>
      </div>

      <div className="review-grid job-details">
        {details.map((d) => (
          <div key={d.label} className="review-item">
            <span className="label">{d.label}</span>
            <span className="value">{d.value || '—'}</span>
          </div>
        ))}
        <div className="review-item full">
          <span className="label">About the role</span>
          <p className="job-description">{job.jobDescription}</p>
        </div>
      </div>

      <div className="section-divider" />

      <div className="ready-row">
        <span className="ready-title">Ready to apply?</span>
        <span className="ready-text">Fill in your details in the sections below to apply for this position.</span>
      </div>
    </section>
  );
}

/** Grey placeholder blocks shown while the job is loading. */
function JobSkeleton() {
  return (
    <section className="form-section" aria-busy="true">
      <div className="section-header">
        <h2 className="section-title">Job Information</h2>
        <p className="section-subtitle">Loading the job details…</p>
      </div>
      <div className="logo-row job-heading" aria-hidden="true">
        <div className="logo-preview job-logo skeleton" />
        <div className="job-heading-text skeleton-stack">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line skeleton-short" />
        </div>
      </div>
      <div className="review-grid job-details" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-stack">
            <div className="skeleton skeleton-line skeleton-short" />
            <div className="skeleton skeleton-line" />
          </div>
        ))}
        <div className="review-item full skeleton-stack">
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line" />
        </div>
      </div>
    </section>
  );
}
