import { FormData, WorkExperience, Education } from '../types';
import { CircleAlert } from 'lucide-react';
import { formatFileSize } from './ui';
import { REQUIRE_FIELDS } from '../config';

interface ReviewSectionProps {
  data: FormData;
  onEdit: () => void;
  onSubmit: () => void;
  accuracyConfirmed: boolean;
  onAccuracyChange: (checked: boolean) => void;
  consentErrors: string[];
  /** Spam-trap value; real people never see the field. */
  honeypot: string;
  onHoneypotChange: (value: string) => void;
  submitting: boolean;
}

const blank = (v: string) => (!v ? '—' : v);

export function ReviewSection({
  data,
  onEdit,
  onSubmit,
  accuracyConfirmed,
  onAccuracyChange,
  consentErrors,
  honeypot,
  onHoneypotChange,
  submitting,
}: ReviewSectionProps) {
  const { jobInfo, personal, workExperience, education, skills, additional, documents, eeo } = data;
  const phone = [personal.phoneCountryCode, personal.phone].filter(Boolean).join(' ');
  const month = (v: string) => {
    if (!v) return '—';
    const [y, m] = v.split('-').map(Number);
    return new Date(y, m - 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Review & Submit</h2>
        <p className="section-subtitle">
          Please review your application before submitting. Changes can be made by going back.
        </p>
      </div>

      <div className="review-card">
        <h3 className="review-title">Position</h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Job title</span>
            <span className="value">{blank(jobInfo.jobTitle)}</span>
          </div>
          <div className="review-item">
            <span className="label">Company</span>
            <span className="value">{blank(jobInfo.companyName)}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Personal Information</h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Name</span>
            <span className="value">{blank(personal.firstName)} {blank(personal.lastName)}</span>
          </div>
          <div className="review-item">
            <span className="label">Preferred name</span>
            <span className="value">{blank(personal.preferredName)}</span>
          </div>
          <div className="review-item">
            <span className="label">Email</span>
            <span className="value">{blank(personal.email)}</span>
          </div>
          <div className="review-item">
            <span className="label">Phone</span>
            <span className="value">{blank(phone)}</span>
          </div>
          <div className="review-item">
            <span className="label">Location</span>
            <span className="value">
              {[personal.city, personal.state, personal.country, personal.postalCode].filter(Boolean).join(', ') || '—'}
            </span>
          </div>
          <div className="review-item">
            <span className="label">LinkedIn</span>
            <span className="value">{blank(personal.linkedIn)}</span>
          </div>
          <div className="review-item">
            <span className="label">Website</span>
            <span className="value">{blank(personal.website)}</span>
          </div>
          <div className="review-item">
            <span className="label">How did you hear about us</span>
            <span className="value">{blank(personal.howDidYouHear)}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Resume & Documents</h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Resume</span>
            <span className="value">
              {documents.resume.name || '—'}
              {documents.resume.size ? ` (${formatFileSize(documents.resume.size)})` : ''}
            </span>
          </div>
          <div className="review-item">
            <span className="label">Cover letter</span>
            <span className="value">{documents.coverLetter.name || '—'}</span>
          </div>
          <div className="review-item">
            <span className="label">Additional documents</span>
            <span className="value">{documents.additionalDocuments.name || '—'}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Work Experience <span className="badge">{workExperience.length}</span>
        </h3>
        {workExperience.length === 0 ? (
          <p className="review-empty">No work experience added.</p>
        ) : (
          <div className="review-grid full">
            {workExperience.map((exp: WorkExperience, i: number) => (
              <div key={exp.id} className="review-item full">
                <span className="label">Experience {i + 1}</span>
                <span className="value">
                  {blank(exp.jobTitle)} at {blank(exp.companyName)}
                </span>
                <span className="label review-meta">
                  {[exp.employmentType, exp.location].filter(Boolean).join(' • ')} • {blank(exp.startDate)} to{' '}
                  {exp.currentlyWorking ? 'Present' : blank(exp.endDate)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Education &amp; Skills <span className="badge">{education.length}</span>
        </h3>
        {education.length === 0 ? (
          <p className="review-empty">No education added.</p>
        ) : (
          <div className="review-grid full">
            {education.map((edu: Education) => (
              <div key={edu.id} className="review-item full">
                <span className="label">{blank(edu.degree)} in {blank(edu.fieldOfStudy)}</span>
                <span className="value">
                  {blank(edu.schoolName)} • {month(edu.fromDate)} to {month(edu.toDate)}
                  {edu.grade ? ` • GPA / Grade: ${edu.grade}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="review-grid review-skills">
          <div className="review-item full">
            <span className="label">Key skills</span>
            <span className="value">{blank(skills.keySkills)}</span>
          </div>
          <div className="review-item">
            <span className="label">Certifications</span>
            <span className="value">{blank(skills.certifications)}</span>
          </div>
          <div className="review-item">
            <span className="label">Languages</span>
            <span className="value">{blank(skills.languages)}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Screening Questions</h3>
        <div className="review-grid">
          <div className="review-item full">
            <span className="label">Interest</span>
            <span className="value">{blank(additional.interest)}</span>
          </div>
          <div className="review-item">
            <span className="label">Years of experience</span>
            <span className="value">{blank(additional.yearsExperience)}</span>
          </div>
          <div className="review-item">
            <span className="label">Expected salary</span>
            <span className="value">{blank(additional.expectedSalary)}</span>
          </div>
          <div className="review-item">
            <span className="label">Notice period</span>
            <span className="value">{blank(additional.noticePeriod)}</span>
          </div>
          <div className="review-item">
            <span className="label">Earliest start date</span>
            <span className="value">{blank(additional.earliestStartDate)}</span>
          </div>
          <div className="review-item">
            <span className="label">Willing to relocate</span>
            <span className="value">{blank(additional.willingRelocate)}</span>
          </div>
          <div className="review-item">
            <span className="label">Authorized to work</span>
            <span className="value">{blank(additional.authorizedToWork)}</span>
          </div>
          <div className="review-item">
            <span className="label">Needs visa sponsorship</span>
            <span className="value">{blank(additional.needsSponsorship)}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Equal Employment Opportunity <span className="badge badge-neutral">Voluntary</span>
        </h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Gender</span>
            <span className="value">{blank(eeo.gender)}</span>
          </div>
          <div className="review-item">
            <span className="label">Hispanic or Latino</span>
            <span className="value">{blank(eeo.hispanicLatino)}</span>
          </div>
          <div className="review-item">
            <span className="label">Race</span>
            <span className="value">{blank(eeo.race)}</span>
          </div>
          <div className="review-item">
            <span className="label">Veteran status</span>
            <span className="value">{blank(eeo.veteranStatus)}</span>
          </div>
          <div className="review-item">
            <span className="label">Disability status</span>
            <span className="value">{blank(eeo.disabilityStatus)}</span>
          </div>
        </div>
      </div>

      <div className="consent-group">
        <input
          type="checkbox"
          id="consent-accurate"
          className="consent-checkbox"
          checked={accuracyConfirmed}
          onChange={(e) => onAccuracyChange(e.target.checked)}
        />
        <label className="consent-label" htmlFor="consent-accurate">
          I confirm that the information in this application is accurate and complete.
          {REQUIRE_FIELDS && <span className="field-required"> *</span>}
        </label>
      </div>
      {/* Spam trap: hidden from people and the keyboard. Bots that fill every field give themselves away. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="website_url_confirm">Leave this field empty</label>
        <input
          type="text"
          id="website_url_confirm"
          name="website_url_confirm"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => onHoneypotChange(e.target.value)}
        />
      </div>

      {consentErrors.length > 0 && (
        <p className="alert" role="alert">
          <CircleAlert className="icon-sm" aria-hidden="true" />
          {consentErrors.join(' ')}
        </p>
      )}

      <div className="btn-action-group reverse">
        <button type="button" className="btn btn-ghost" onClick={onEdit}>
          Back to Edit
        </button>
        <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={submitting || (REQUIRE_FIELDS && !accuracyConfirmed)}>
          {submitting ? 'Submitting…' : 'Submit Application'}
        </button>
      </div>
    </section>
  );
}
