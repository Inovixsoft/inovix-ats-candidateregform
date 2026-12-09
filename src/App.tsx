import { useState, useCallback } from 'react';
import {
  FormData,
  INITIAL_FORM_DATA,
  SECTION_LABELS,
  JobInfo,
  PersonalInfo,
  AdditionalQuestions,
  Documents,
} from './types';
import { ProgressIndicator } from './components/ProgressIndicator';
import { JobInfoSection } from './components/JobInfoSection';
import { PersonalInfoSection } from './components/PersonalInfoSection';
import { ResumeUploadSection } from './components/ResumeUploadSection';
import { WorkExperienceSection } from './components/WorkExperienceSection';
import { EducationSection } from './components/EducationSection';
import { AdditionalQuestionsSection } from './components/AdditionalQuestionsSection';
import { EEOSection } from './components/EEOSection';
import { ReviewSection } from './components/ReviewSection';
import { SuccessScreen } from './components/SuccessScreen';

const DATA_SECTIONS = SECTION_LABELS.slice(0, -1); // 7 data sections

type View = 'form' | 'review' | 'success';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmpty(v: string | undefined | null): boolean {
  return v === undefined || v === null || String(v).trim() === '';
}

function validateJobInfo(v: JobInfo): Record<string, string> {
  const e: Record<string, string> = {};
  if (isEmpty(v.companyName)) e.companyName = 'Company name is required';
  if (isEmpty(v.jobTitle)) e.jobTitle = 'Job title is required';
  if (isEmpty(v.jobLocation)) e.jobLocation = 'Job location is required';
  return e;
}

function validatePersonal(v: PersonalInfo): Record<string, string> {
  const e: Record<string, string> = {};
  if (isEmpty(v.firstName)) e.firstName = 'First name is required';
  if (isEmpty(v.lastName)) e.lastName = 'Last name is required';
  if (isEmpty(v.email)) e.email = 'Email address is required';
  else if (!EMAIL_REGEX.test(v.email)) e.email = 'Enter a valid email address';
  if (isEmpty(v.phone)) e.phone = 'Phone number is required';
  return e;
}

function validateDocuments(d: Documents): Record<string, string> {
  const e: Record<string, string> = {};
  if (!d.resume.file) e.resume = 'Resume upload is required';
  return e;
}

function validateAdditional(v: AdditionalQuestions): Record<string, string> {
  const e: Record<string, string> = {};
  if (isEmpty(v.interest)) e.interest = 'This field is required';
  if (isEmpty(v.keySkills)) e.keySkills = 'This field is required';
  if (isEmpty(v.yearsExperience)) e.yearsExperience = 'This field is required';
  if (!v.willingRelocate) e.willingRelocate = 'Please select an option';
  if (!v.authorizedToWork) e.authorizedToWork = 'Please select an option';
  return e;
}

function sectionErrors(index: number, data: FormData): Record<string, string> {
  switch (index) {
    case 0:
      return validateJobInfo(data.jobInfo);
    case 1:
      return validatePersonal(data.personal);
    case 2:
      return validateDocuments(data.documents);
    case 5:
      return validateAdditional(data.additional);
    default:
      return {};
  }
}

export default function App() {
  const [view, setView] = useState<View>('form');
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const completedCount = useCallback(() => {
    let count = 0;
    if (!isEmpty(data.jobInfo.companyName) && !isEmpty(data.jobInfo.jobTitle) && !isEmpty(data.jobInfo.jobLocation)) count++;
    if (
      !isEmpty(data.personal.firstName) &&
      !isEmpty(data.personal.lastName) &&
      !isEmpty(data.personal.email) &&
      !isEmpty(data.personal.phone)
    )
      count++;
    if (data.documents.resume.file) count++;
    if (data.workExperience.length > 0) count++;
    if (data.education.length > 0) count++;
    if (
      !isEmpty(data.additional.interest) &&
      !isEmpty(data.additional.keySkills) &&
      !isEmpty(data.additional.yearsExperience) &&
      data.additional.willingRelocate &&
      data.additional.authorizedToWork
    )
      count++;
    if (
      !isEmpty(data.eeo.gender) ||
      !isEmpty(data.eeo.ethnicity) ||
      !isEmpty(data.eeo.veteranStatus) ||
      !isEmpty(data.eeo.disabilityStatus)
    )
      count++;
    return count;
  }, [data]);

  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
  }, []);

  const handleNext = () => {
    const nextErrors = sectionErrors(step, data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (step < DATA_SECTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setView('review');
    }
  };

  const handleBack = () => {
    if (view === 'review') {
      setStep(DATA_SECTIONS.length - 1);
      setView('form');
    } else if (step > 0) {
      setStep((s) => s - 1);
    }
    setErrors({});
  };

  const handleGoToSection = (index: number) => {
    setStep(index);
    setView('form');
    setErrors({});
  };

  const handleEdit = () => {
    setStep(DATA_SECTIONS.length - 1);
    setView('form');
    setErrors({});
  };

  const handleSubmit = () => {
    const consentErrors: string[] = [];
    if (!data.privacyAccepted) consentErrors.push('Privacy Policy acceptance is required.');
    if (!data.termsAccepted) consentErrors.push('Terms and Conditions acceptance is required.');
    if (consentErrors.length > 0) return;
    setView('success');
  };

  const handleRestart = () => {
    setView('form');
    setStep(0);
    setData(INITIAL_FORM_DATA);
    setErrors({});
  };

  const isLastSection = step === DATA_SECTIONS.length - 1;
  const isFirst = step === 0;
  const percent = Math.round((completedCount() / DATA_SECTIONS.length) * 100);

  if (view === 'review') {
    return (
      <div className="app">
        <div className="app-header">
          <div className="logo-mark">G</div>
          <div>
            <div className="app-title">Careers Portal</div>
            <div className="app-subtitle">Job Application — Review</div>
          </div>
        </div>
        <nav className="nav">
          {DATA_SECTIONS.map((label, i) => (
            <button
              key={i}
              type="button"
              className={`nav-step ${i < step ? 'completed' : i === step ? 'active' : ''}`}
              onClick={() => handleGoToSection(i)}
            >
              <span className="step-dot">{i + 1}</span>
              <span className="step-label">{label}</span>
            </button>
          ))}
        </nav>
        <div className="app-body">
          <ProgressIndicator totalSteps={DATA_SECTIONS.length} completedSteps={completedCount()} />
          <ReviewSection
            data={data}
            onEdit={handleEdit}
            onSubmit={handleSubmit}
            privacyAccepted={data.privacyAccepted}
            termsAccepted={data.termsAccepted}
            onPrivacyChange={(v) => updateField('privacyAccepted', v)}
            onTermsChange={(v) => updateField('termsAccepted', v)}
            consentErrors={[]}
          />
        </div>
      </div>
    );
  }

  if (view === 'success') {
    return <SuccessScreen onHome={handleRestart} />;
  }

  const Section = (() => {
    switch (step) {
      case 0:
        return (
          <JobInfoSection
            value={data.jobInfo}
            onChange={(v) => updateField('jobInfo', v)}
            onLogoChange={() => {
              // Placeholder: frontend-only logo preview not persisted
            }}
            logoPreview={null}
            errors={errors}
          />
        );
      case 1:
        return (
          <PersonalInfoSection
            value={data.personal}
            onChange={(v) => updateField('personal', v)}
            errors={errors}
          />
        );
      case 2:
        return (
          <ResumeUploadSection
            documents={data.documents}
            onDocumentsChange={(d) => updateField('documents', d)}
          />
        );
      case 3:
        return (
          <WorkExperienceSection
            value={data.workExperience}
            onChange={(v) => updateField('workExperience', v)}
          />
        );
      case 4:
        return (
          <EducationSection
            value={data.education}
            onChange={(v) => updateField('education', v)}
          />
        );
      case 5:
        return (
          <AdditionalQuestionsSection
            value={data.additional}
            onChange={(v) => updateField('additional', v)}
            errors={errors}
          />
        );
      case 6:
        return (
          <EEOSection
            value={data.eeo}
            onChange={(v) => updateField('eeo', v)}
          />
        );
      default:
        return null;
    }
  })();

  return (
    <div className="app">
      <div className="app-header">
        <div className="logo-mark">G</div>
        <div>
          <div className="app-title">Careers Portal</div>
          <div className="app-subtitle">Job Application Form</div>
        </div>
      </div>
      <nav className="nav">
        {DATA_SECTIONS.map((label, i) => (
          <button
            key={i}
            type="button"
            className={`nav-step ${i < step ? 'completed' : i === step ? 'active' : ''}`}
            onClick={() => handleGoToSection(i)}
          >
            <span className="step-dot">{i + 1}</span>
            <span className="step-label">{label}</span>
          </button>
        ))}
      </nav>
      <div className="app-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-tertiary)' }}>{DATA_SECTIONS[step]}</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-accent)' }}>{percent}% complete</span>
        </div>
        <div className="form-section">{Section}</div>
        <div className="btn-action-group">
          <button type="button" className="btn btn-ghost" onClick={handleBack} disabled={isFirst}>
            {isFirst ? 'Cancel' : 'Back'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext}>
            {isLastSection ? 'Review Application' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
