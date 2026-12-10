import type { ReactNode } from 'react';
import { FormData, WorkExperience, Education } from '../types';
import { CircleAlert } from 'lucide-react';
import { formatFileSize } from './ui';
import { REQUIRE_FIELDS } from '../config';
import { maskId } from '../lib/region';
import { isBlankEducation, isBlankExperience, isBlankFamilyMember } from '../lib/api';

interface ReviewSectionProps {
  data: FormData;
  /** India job: show India-only answers (CTC, ID numbers, community ...). */
  india: boolean;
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
/** "Other: what they typed" when an "Other" style choice was picked and filled in. */
const withOther = (choice: string, typed: string | undefined) =>
  typed && typed.trim() ? `${choice}: ${typed.trim()}` : choice;
const join = (parts: string[], sep = ', ') => parts.filter(Boolean).join(sep);

function Item({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <div className={`review-item${full ? ' full' : ''}`}>
      <span className="label">{label}</span>
      <span className="value">{children}</span>
    </div>
  );
}

export function ReviewSection({
  data,
  india,
  onEdit,
  onSubmit,
  accuracyConfirmed,
  onAccuracyChange,
  consentErrors,
  honeypot,
  onHoneypotChange,
  submitting,
}: ReviewSectionProps) {
  const { jobInfo, personal, skills, additional, identity, documents, eeo } = data;
  // Leave out the empty entry shown by default if nothing was typed in it.
  const workExperience = data.workExperience.filter((e) => !isBlankExperience(e));
  const education = data.education.filter((e) => !isBlankEducation(e));
  const familyMembers = data.identity.familyMembers.filter((m) => !isBlankFamilyMember(m));
  const phone = join([personal.phoneCountryCode, personal.phone], ' ');
  const month = (v: string) => {
    if (!v) return '—';
    const [y, m] = v.split('-').map(Number);
    return new Date(y, m - 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  };
  const money = (v: string) => (v ? `${additional.salaryCurrency || 'INR'} ${v}` : '—');
  const masked = (v: string) => (v ? maskId(v) : '—');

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
          <Item label="Job title">{blank(jobInfo.jobTitle)}</Item>
          <Item label="Company">{blank(jobInfo.companyName)}</Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Resume & Documents</h3>
        <div className="review-grid">
          <Item label="Resume">
            {documents.resume.name || '—'}
            {documents.resume.size ? ` (${formatFileSize(documents.resume.size)})` : ''}
          </Item>
          <Item label="Cover letter">{documents.coverLetter.name || '—'}</Item>
          <Item label="Additional documents">{documents.additionalDocuments.name || '—'}</Item>
          <Item label="Typed cover letter" full>
            {blank(data.coverLetterText)}
          </Item>
          <Item label="Privacy consent">{personal.privacyConsent ? 'Accepted' : 'Not accepted'}</Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Work Experience <span className="badge">{workExperience.length}</span>
        </h3>
        <div className="review-grid">
          <Item label="Professional summary" full>
            {blank(data.professionalSummary)}
          </Item>
        </div>
        {workExperience.length === 0 ? (
          <p className="review-empty">
            {data.noWorkExperience ? 'Fresher, no work experience yet.' : 'No work experience added.'}
          </p>
        ) : (
          <div className="review-grid full">
            {workExperience.map((exp: WorkExperience, i: number) => (
              <div key={exp.id} className="review-item full">
                <span className="label">Experience {i + 1}</span>
                <span className="value">
                  {blank(exp.jobTitle)} at {blank(exp.companyName)}
                </span>
                <span className="label review-meta">
                  {join([exp.employmentType, exp.location], ' • ')} • {blank(exp.startDate)} to{' '}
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
                <span className="label">
                  {join([edu.level && withOther(edu.level, edu.levelOther), join([edu.degree, edu.fieldOfStudy], ' in ')], ' • ') || '—'}
                </span>
                <span className="value">
                  {join([edu.schoolName, edu.university, edu.location]) || '—'} • {month(edu.fromDate)} to{' '}
                  {month(edu.toDate)}
                  {edu.grade ? ` • ${edu.gradeType || 'Score'}: ${edu.grade}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="review-grid review-skills">
          <Item label="Primary skills" full>
            {blank(skills.keySkills)}
          </Item>
          <Item label="Secondary skills" full>
            {blank(skills.secondarySkills)}
          </Item>
          <Item label="Certifications">{blank(skills.certifications)}</Item>
          <Item label="Languages">{blank(skills.languages)}</Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Personal Information</h3>
        <div className="review-grid">
          <Item label="Legal name">{join([personal.firstName, personal.lastName], ' ') || '—'}</Item>
          {personal.hasLocalName && (
            <Item label="Name in local script">{join([personal.localFirstName, personal.localLastName], ' ') || '—'}</Item>
          )}
          {personal.hasPreferredName && (
            <Item label="Preferred name">{join([personal.preferredName, personal.preferredLastName], ' ') || '—'}</Item>
          )}
          <Item label="Date of birth">{blank(personal.dateOfBirth)}</Item>
          <Item label="Nationality">{blank(personal.nationality)}</Item>
          <Item label="Hometown">{blank(personal.hometown)}</Item>
          <Item label="Email">{blank(personal.email)}</Item>
          <Item label="Phone">
            {blank(phone)}
            {phone && personal.phoneType ? ` (${personal.phoneType})` : ''}
          </Item>
          <Item label="Address" full>
            {join([
              personal.addressLine,
              personal.street,
              personal.locality,
              personal.city,
              personal.state,
              personal.postalCode,
              personal.country,
            ]) || '—'}
          </Item>
          <Item label="LinkedIn">{blank(personal.linkedIn)}</Item>
          <Item label="GitHub / Portfolio / Website">{blank(personal.website)}</Item>
          <Item label="How did you hear about us">
            {personal.howDidYouHear === 'Other' && personal.howDidYouHearOther.trim()
              ? `Other: ${personal.howDidYouHearOther.trim()}`
              : blank(personal.howDidYouHear)}
          </Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">Screening Questions</h3>
        <div className="review-grid">
          <Item label="Interest" full>
            {blank(additional.interest)}
          </Item>
          <Item label="Years of experience">{blank(additional.yearsExperience)}</Item>
          <Item label="Notice period">{blank(additional.noticePeriod)}</Item>
          <Item label="Earliest start date">{blank(additional.earliestStartDate)}</Item>
          {india && <Item label="Current CTC (gross, yearly)">{money(additional.currentCtc)}</Item>}
          <Item label={india ? 'Expected CTC (gross, yearly)' : 'Expected salary (yearly)'}>
            {money(additional.expectedSalary)}
          </Item>
          {india && <Item label="Current in-hand (monthly)">{money(additional.currentInHand)}</Item>}
          {india && <Item label="Expected in-hand (monthly)">{money(additional.expectedInHand)}</Item>}
          {jobInfo.employmentType === 'Contract' && <Item label="Hourly rate">{money(additional.hourlyRate)}</Item>}
          <Item label="Willing to relocate">{blank(additional.willingRelocate)}</Item>
          <Item label="Willing to travel">{blank(additional.willingToTravel)}</Item>
          <Item label="Authorized to work">{blank(additional.authorizedToWork)}</Item>
          <Item label="Needs visa sponsorship">{blank(additional.needsSponsorship)}</Item>
          <Item label="Authorized to work in">{blank(additional.workAuthorizedCountries)}</Item>
          <Item label="Relieving letters for all jobs">{blank(additional.relievingLetters)}</Item>
          <Item label="Can share tax forms / visas / permits">{blank(additional.employmentProofs)}</Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Identity, Documents &amp; Family <span className="badge badge-neutral">Optional</span>
        </h3>
        <div className="review-grid">
          {india && <Item label="PAN">{masked(identity.pan)}</Item>}
          {india && <Item label="Aadhaar">{masked(identity.aadhaar)}</Item>}
          {india && <Item label="UAN">{masked(identity.uan)}</Item>}
          {india && <Item label="Voter ID">{masked(identity.voterId)}</Item>}
          <Item label="Passport">{masked(identity.passportNumber)}</Item>
          <Item label="Passport expiry">{blank(identity.passportExpiry)}</Item>
          <Item label="Blood group">{blank(identity.bloodGroup)}</Item>
          <Item label="Marital status">{blank(identity.maritalStatus)}</Item>
          <Item label="Family members" full>
            {familyMembers.length === 0
              ? '—'
              : familyMembers
                  .map((m) => join([m.name, m.relationship && `(${withOther(m.relationship, m.relationshipOther)})`, m.occupation], ' ') || 'Not filled in')
                  .join('; ')}
          </Item>
        </div>
      </div>

      <div className="review-card">
        <h3 className="review-title">
          Equal Employment Opportunity <span className="badge badge-neutral">Voluntary</span>
        </h3>
        <div className="review-grid">
          <Item label="Gender">{blank(eeo.gender && withOther(eeo.gender, eeo.genderOther))}</Item>
          <Item label="Sexual orientation">{blank(eeo.sexualOrientation && withOther(eeo.sexualOrientation, eeo.sexualOrientationOther))}</Item>
          {india ? (
            <>
              <Item label="Religion">{blank(eeo.religion && withOther(eeo.religion, eeo.religionOther))}</Item>
              <Item label="Community / category">{blank(eeo.community)}</Item>
              <Item label="Caste">{blank(eeo.caste)}</Item>
              <Item label="Ex-serviceman">{blank(eeo.exServiceman)}</Item>
            </>
          ) : (
            <>
              <Item label="Hispanic or Latino">{blank(eeo.hispanicLatino)}</Item>
              <Item label="Race">{blank(eeo.race)}</Item>
              <Item label="Veteran status">{blank(eeo.veteranStatus)}</Item>
            </>
          )}
          <Item label="Disability status">{blank(eeo.disabilityStatus)}</Item>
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
