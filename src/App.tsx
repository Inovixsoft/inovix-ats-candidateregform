import { useState, useCallback } from 'react';
import {
  FormData,
  INITIAL_FORM_DATA,
  SECTION_LABELS,
  PersonalInfo,
  AdditionalQuestions,
  SkillsInfo,
  Documents,
} from './types';
import { reviewSchema } from './shared/applicationSchemas';
import { validateStep1, validateStep1Field } from './lib/step1';
import { ProgressIndicator } from './components/ProgressIndicator';
import { AppHeader } from './components/AppHeader';
import { AppFooter } from './components/AppFooter';
import { Stepper } from './components/Stepper';
import { useFeedback } from './lib/feedback';
import { keepFieldFocus } from './lib/keepFocus';
import { JobInfoSection } from './components/JobInfoSection';
import { PersonalInfoSection } from './components/PersonalInfoSection';
import { ResumeUploadSection } from './components/ResumeUploadSection';
import { WorkExperienceSection } from './components/WorkExperienceSection';
import { EducationSection } from './components/EducationSection';
import { AdditionalQuestionsSection } from './components/AdditionalQuestionsSection';
import { EEOSection } from './components/EEOSection';
import { ReviewSection } from './components/ReviewSection';
import { SuccessScreen } from './components/SuccessScreen';
import { SkillsSection } from './components/SkillsSection';
import { REQUIRE_FIELDS } from './config';

const DATA_SECTIONS = SECTION_LABELS.slice(0, -1); // 6 form steps; the last label is Review & Submit
const REVIEW_INDEX = SECTION_LABELS.length - 1;

type View = 'form' | 'review' | 'success';

function isEmpty(v: string | undefined | null): boolean {
  return v === undefined || v === null || String(v).trim() === '';
}

function validateDocuments(d: Documents): Record<string, string> {
  const e: Record<string, string> = {};
  if (!d.resume.file) e.resume = 'Resume upload is required';
  return e;
}

function validateAdditional(v: AdditionalQuestions): Record<string, string> {
  const e: Record<string, string> = {};
  if (isEmpty(v.interest)) e.interest = 'This field is required';
  if (isEmpty(v.yearsExperience)) e.yearsExperience = 'This field is required';
  if (!v.willingRelocate) e.willingRelocate = 'Please select an option';
  if (!v.authorizedToWork) e.authorizedToWork = 'Please select an option';
  if (!v.needsSponsorship) e.needsSponsorship = 'Please select an option';
  return e;
}

function validateSkills(v: SkillsInfo): Record<string, string> {
  const e: Record<string, string> = {};
  if (isEmpty(v.keySkills)) e.keySkills = 'This field is required';
  return e;
}

function sectionErrors(index: number, data: FormData): Record<string, string> {
  // Required-field checks are switched off in src/config.ts while testing.
  if (!REQUIRE_FIELDS) return {};
  switch (index) {
    case 1:
      return validateStep1(data.personal);
    case 2:
      return validateDocuments(data.documents);
    case 3:
      return validateSkills(data.skills);
    case 4:
      return validateAdditional(data.additional);
    default:
      return {};
  }
}

export default function App() {
  const { showToast } = useFeedback();
  const [view, setView] = useState<View>('form');
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const completedCount = useCallback(() => {
    // Job Information is read-only, so it always counts as done.
    let count = 1;
    if (Object.keys(validateStep1(data.personal)).length === 0) count++;
    if (data.documents.resume.file) count++;
    if (!isEmpty(data.skills.keySkills)) count++;
    if (
      !isEmpty(data.additional.interest) &&
      !isEmpty(data.additional.yearsExperience) &&
      data.additional.willingRelocate &&
      data.additional.authorizedToWork &&
      data.additional.needsSponsorship
    )
      count++;
    if (
      !isEmpty(data.eeo.gender) ||
      !isEmpty(data.eeo.hispanicLatino) ||
      !isEmpty(data.eeo.race) ||
      !isEmpty(data.eeo.veteranStatus) ||
      !isEmpty(data.eeo.disabilityStatus)
    )
      count++;
    return count;
  }, [data]);

  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
  }, []);

  // Step 1: validate a single field when it loses focus.
  const handlePersonalBlur = (field: keyof PersonalInfo, value: PersonalInfo) => {
    if (!REQUIRE_FIELDS) return;
    const message = validateStep1Field(value, field);
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  // Step 1: as soon as a field with an error becomes valid, clear the error while
  // the person is still typing. Waiting for them to leave the field would remove
  // the message mid-click and move everything below it (checkboxes, buttons).
  const handlePersonalChange = (value: PersonalInfo) => {
    updateField('personal', value);
    setErrors((prev) => {
      const fixed = (Object.keys(prev) as (keyof PersonalInfo)[]).filter(
        (field) => field in value && !validateStep1Field(value, field),
      );
      if (fixed.length === 0) return prev;
      const next = { ...prev };
      fixed.forEach((field) => delete next[field]);
      return next;
    });
  };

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
    // Don't let the nav skip past Personal Information until it is valid.
    const personalErrors = sectionErrors(1, data);
    if (index > 1 && Object.keys(personalErrors).length > 0) {
      setStep(1);
      setView('form');
      setErrors(personalErrors);
      return;
    }
    if (index === REVIEW_INDEX) {
      setStep(DATA_SECTIONS.length - 1);
      setView('review');
      setErrors({});
      return;
    }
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
    if (REQUIRE_FIELDS && !reviewSchema.safeParse({ accuracyConfirmed: data.accuracyConfirmed }).success) return;
    setView('success');
    showToast({ message: 'Application submitted. Thank you for applying!' });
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
      <>
      <AppHeader title="Inovix ATS" />
      <div className="app">
        <Stepper steps={SECTION_LABELS} current={REVIEW_INDEX} onSelect={handleGoToSection} />
        <div className="app-body">
          <ProgressIndicator totalSteps={DATA_SECTIONS.length} completedSteps={completedCount()} />
          <ReviewSection
            data={data}
            onEdit={handleEdit}
            onSubmit={handleSubmit}
            accuracyConfirmed={data.accuracyConfirmed}
            onAccuracyChange={(v) => updateField('accuracyConfirmed', v)}
            consentErrors={[]}
          />
        </div>
      </div>
      <AppFooter />
      </>
    );
  }

  if (view === 'success') {
    return (
      <>
        <AppHeader title="Inovix ATS" />
        <SuccessScreen onHome={handleRestart} />
        <AppFooter />
      </>
    );
  }

  const Section = (() => {
    switch (step) {
      case 0:
        return (
          <JobInfoSection job={data.jobInfo} />
        );
      case 1:
        return (
          <PersonalInfoSection
            value={data.personal}
            onChange={handlePersonalChange}
            onFieldBlur={handlePersonalBlur}
            errors={errors}
          />
        );
      case 2:
        return (
          <>
            <ResumeUploadSection
              documents={data.documents}
              onDocumentsChange={(d) => updateField('documents', d)}
            />
            <WorkExperienceSection
              value={data.workExperience}
              onChange={(v) => updateField('workExperience', v)}
            />
          </>
        );
      case 3:
        return (
          <>
            <EducationSection
              value={data.education}
              onChange={(v) => updateField('education', v)}
            />
            <SkillsSection
              value={data.skills}
              onChange={(skills) => {
                updateField('skills', skills);
                // Clear the "required" message as soon as something is typed.
                if (skills.keySkills.trim() && errors.keySkills) {
                  setErrors(({ keySkills: _cleared, ...rest }) => rest);
                }
              }}
              error={errors.keySkills}
            />
          </>
        );
      case 4:
        return (
          <AdditionalQuestionsSection
            value={data.additional}
            onChange={(v) => updateField('additional', v)}
            errors={errors}
          />
        );
      case 5:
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
    <>
    <AppHeader title="Inovix ATS" />
    <div className="app">
      <Stepper steps={SECTION_LABELS} current={step} onSelect={handleGoToSection} />
      <div className="app-body">
        <div className="step-meta">
          <span className="step-meta-label">{DATA_SECTIONS[step]}</span>
          <span className="step-meta-value">{percent}% complete</span>
        </div>
        <progress className="progress-bar step-progress" value={percent} max={100} aria-label="Application progress" />
        <div className="form-section">{Section}</div>
        <div className="btn-action-group" onMouseDown={keepFieldFocus}>
          <button type="button" className="btn btn-ghost" onClick={handleBack} disabled={isFirst}>
            {isFirst ? 'Cancel' : 'Back'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext}>
            {isLastSection ? 'Review Application' : 'Next'}
          </button>
        </div>
      </div>
    </div>
    <AppFooter />
    </>
  );
}
