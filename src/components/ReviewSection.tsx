import { FormData, WorkExperience, Education } from '../types';
import { formatFileSize } from './ui';

interface ReviewSectionProps {
  data: FormData;
  onEdit: () => void;
  onSubmit: () => void;
  privacyAccepted: boolean;
  termsAccepted: boolean;
  onPrivacyChange: (checked: boolean) => void;
  onTermsChange: (checked: boolean) => void;
  consentErrors: string[];
}

const blank = (v: string) => (!v ? '—' : v);

export function ReviewSection({
  data,
  onEdit,
  onSubmit,
  privacyAccepted,
  termsAccepted,
  onPrivacyChange,
  onTermsChange,
  consentErrors,
}: ReviewSectionProps) {
  const { personal, workExperience, education, additional, documents, eeo } = data;

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Review & Submit</h2>
        <p className="section-subtitle">
          Please review your application before submitting. Changes can be made by going back.
        </p>
      </div>

      <div className="review-card">
        <h3 className="review-title">Personal Information</h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Name</span>
            <span className="value">{blank(personal.firstName)} {blank(personal.lastName)}</span>
          </div>
          <div className="review-item">
            <span className="label">Email</span>
            <span className="value">{blank(personal.email)}</span>
          </div>
          <div className="review-item">
            <span className="label">Phone</span>
            <span className="value">{blank(personal.phone)}</span>
          </div>
          <div className="review-item">
            <span className="label">Location</span>
            <span className="value">
              {[personal.city, personal.state, personal.country].filter(Boolean).join(', ') || '—'}
            </span>
          </div>
          <div className="review-item">
            <span className="label">LinkedIn</span>
            <span className="value">{blank(personal.linkedIn)}</span>
          </div>
          <div className="review-item">
            <span className="label">Portfolio</span>
            <span className="value">{blank(personal.portfolio)}</span>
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
        <h3 className="review-title">Work Experience ({workExperience.length})</h3>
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
                <span className="label" style={{ marginTop: 4 }}>
                  {exp.employmentType} • {blank(exp.startDate)} to{' '}
                  {exp.currentlyWorking ? 'Present' : blank(exp.endDate)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="review-card">
        <h3 className="review-title">Education ({education.length})</h3>
        {education.length === 0 ? (
          <p className="review-empty">No education added.</p>
        ) : (
          <div className="review-grid full">
            {education.map((edu: Education) => (
              <div key={edu.id} className="review-item full">
                <span className="label">{blank(edu.degree)} in {blank(edu.fieldOfStudy)}</span>
                <span className="value">
                  {blank(edu.schoolName)} • {blank(edu.startYear)}–{blank(edu.graduationYear)}
                  {edu.grade ? ` • Grade: ${edu.grade}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="review-card">
        <h3 className="review-title">Additional Questions</h3>
        <div className="review-grid">
          <div className="review-item full">
            <span className="label">Interest</span>
            <span className="value">{blank(additional.interest)}</span>
          </div>
          <div className="review-item full">
            <span className="label">Key skills</span>
            <span className="value">{blank(additional.keySkills)}</span>
          </div>
          <div className="review-item">
            <span className="label">Years of experience</span>
            <span className="value">{blank(additional.yearsExperience)}</span>
          </div>
          <div className="review-item">
            <span className="label">Current salary</span>
            <span className="value">{blank(additional.currentSalary)}</span>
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
            <span className="label">Willing to relocate</span>
            <span className="value">{blank(additional.willingRelocate)}</span>
          </div>
          <div className="review-item">
            <span className="label">Authorized to work</span>
            <span className="value">{blank(additional.authorizedToWork)}</span>
          </div>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Equal Employment Opportunity</h3>
        <div className="review-grid">
          <div className="review-item">
            <span className="label">Gender</span>
            <span className="value">{blank(eeo.gender)}</span>
          </div>
          <div className="review-item">
            <span className="label">Ethnicity</span>
            <span className="value">{blank(eeo.ethnicity)}</span>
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
          id="consent-privacy"
          checked={privacyAccepted}
          onChange={(e) => onPrivacyChange(e.target.checked)}
        />
        <label className="consent-label" htmlFor="consent-privacy">
          I have read and accept the <a href="#" style={{ textDecoration: 'underline' }}>Privacy Policy</a>
        </label>
      </div>
      <div className="consent-group">
        <input
          type="checkbox"
          id="consent-terms"
          checked={termsAccepted}
          onChange={(e) => onTermsChange(e.target.checked)}
        />
        <label className="consent-label" htmlFor="consent-terms">
          I agree to the <a href="#" style={{ textDecoration: 'underline' }}>Terms and Conditions</a>
        </label>
      </div>
      {consentErrors.length > 0 && (
        <p style={{ color: 'var(--color-error)', fontSize: 12.5, marginBottom: 14 }}>
          {consentErrors.join(' ')}
        </p>
      )}

      <div className="btn-action-group reverse">
        <button type="button" className="btn btn-ghost" onClick={onEdit}>
          Back to Edit
        </button>
        <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={!privacyAccepted || !termsAccepted}>
          Submit Application
        </button>
      </div>
    </section>
  );
}
