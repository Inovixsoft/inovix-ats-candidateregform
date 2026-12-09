import { Building2 } from 'lucide-react';
import { JobInfo } from '../types';

interface JobInfoSectionProps {
  job: JobInfo;
}

/**
 * Read-only summary of the job being applied for. The candidate doesn't type
 * anything here: the details come from the job post (for now the demo job in
 * src/data/demoJob.ts, later the jobs API).
 */
export function JobInfoSection({ job }: JobInfoSectionProps) {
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
