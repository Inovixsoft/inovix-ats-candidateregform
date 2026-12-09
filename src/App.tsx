import { useState, useCallback, useEffect } from 'react';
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
import {
  getJob,
  saveStep,
  submit,
  resumeDraft,
  requestResumeLink,
  toDraftData,
  type StepKey,
  type SubmitReceipt,
} from './lib/api';
import { SaveForLaterDialog, type SendResult } from './components/SaveForLaterDialog';
import { type JobLoadState } from './components/JobInfoSection';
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
import { BACKEND_CONNECTED, DEFAULT_JOB_ID, REQUIRE_FIELDS } from './config';

const DATA_SECTIONS = SECTION_LABELS.slice(0, -1); // 6 form steps; the last label is Review & Submit
const REVIEW_INDEX = SECTION_LABELS.length - 1;
/** What each form step is called when it is saved to the server. */
const STEP_KEYS: StepKey[] = ['job', 'personal', 'experience', 'education', 'screening', 'eeo'];

/** Reads ?job= and ?resume= from the address bar. */
function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  return { jobId: params.get('job') || DEFAULT_JOB_ID, resumeToken: params.get('resume') };
}

/** Removes ?resume= from the address bar so a refresh doesn't reload the old draft. */
function clearResumeParam() {
  const url = new URL(window.location.href);
  url.searchParams.delete('resume');
  window.history.replaceState(null, '', url.toString());
}

type View = 'form' | 'review' | 'success';

function isEmpty(v: string | undefined | null): boolean {
  return v === undefined || v === null || String(v).trim() === '';
}

function validateDocuments(d: Documents): Record<string, string> {
  const e: Record<string, string> = {};
  if (!d.resume.fileId) e.resume = 'Resume upload is required';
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
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [jobLoad, setJobLoad] = useState<JobLoadState>({ status: 'loading' });
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [saveLaterOpen, setSaveLaterOpen] = useState(false);
  const [receipt, setReceipt] = useState<(SubmitReceipt & { submittedAt: Date }) | null>(null);

  const loadJob = useCallback(async () => {
    if (!BACKEND_CONNECTED) {
      setJobLoad({ status: 'offline' });
      return;
    }
    const { jobId } = readUrlParams();
    if (!jobId) {
      setJobLoad({ status: 'error', message: 'No job was selected. Please open this form from a job post.' });
      return;
    }
    setJobLoad({ status: 'loading' });
    const result = await getJob(jobId);
    if (result.success) {
      setData((d) => ({ ...d, jobInfo: result.data }));
      setJobLoad({ status: 'ready' });
    } else {
      setJobLoad({ status: 'error', message: result.message ?? 'We could not load this job. Please try again.' });
    }
  }, []);

  // On first load: restore a saved draft from a "finish later" link, or load the job.
  useEffect(() => {
    const { resumeToken } = readUrlParams();
    if (!resumeToken || !BACKEND_CONNECTED) {
      void loadJob();
      return;
    }
    void (async () => {
      const result = await resumeDraft(resumeToken);
      clearResumeParam();
      if (!result.success) {
        showToast({ tone: 'error', message: result.message ?? 'This link could not be opened.' });
        void loadJob();
        return;
      }
      const draft = result.data;
      setData({ ...INITIAL_FORM_DATA, ...draft.data });
      setApplicationId(draft.applicationId);
      setJobLoad({ status: 'ready' });
      if (draft.step >= DATA_SECTIONS.length) {
        setStep(DATA_SECTIONS.length - 1);
        setView('review');
      } else {
        setStep(Math.max(0, draft.step));
      }
      showToast({ message: 'Welcome back. Your saved application has been restored.' });
    })();
  }, [loadJob, showToast]);

  /** Saves the current step. Returns the application id, or null if the save failed (errors already shown). */
  const persist = async (stepIndex: number, reopenAt: number, partial = false): Promise<string | null> => {
    if (!BACKEND_CONNECTED) return 'local'; // no backend yet: nothing to save
    const result = await saveStep(applicationId, STEP_KEYS[stepIndex], toDraftData(data), reopenAt, { partial });
    if (result.success) {
      setApplicationId(result.data.applicationId);
      return result.data.applicationId;
    }
    if (result.errors && Object.keys(result.errors).length > 0) {
      setErrors(result.errors);
    } else {
      showToast({ tone: 'error', message: result.message ?? 'Your progress could not be saved. Please try again.' });
    }
    return null;
  };

  const completedCount = useCallback(() => {
    // Job Information is read-only, so it always counts as done.
    let count = 1;
    if (Object.keys(validateStep1(data.personal)).length === 0) count++;
    if (data.documents.resume.fileId) count++;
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

  const handleNext = async () => {
    const nextErrors = sectionErrors(step, data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Save this step on the server before moving on. Server errors show under the matching fields.
    setSaving(true);
    const saved = await persist(step, step + 1);
    setSaving(false);
    if (!saved) return;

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

  const handleSubmit = async () => {
    if (REQUIRE_FIELDS && !reviewSchema.safeParse({ accuracyConfirmed: data.accuracyConfirmed }).success) {
      setErrors({ accuracyConfirmed: 'Please confirm that your information is accurate.' });
      return;
    }
    if (!BACKEND_CONNECTED) {
      // No backend yet: just show the thank-you page (no email is sent, so no email line).
      setReceipt({ reference: '', email: '', submittedAt: new Date() });
      setView('success');
      return;
    }
    setSubmitting(true);
    // Steps reached through the step bar may not have been saved yet, so save everything first.
    const id = await persist(DATA_SECTIONS.length - 1, REVIEW_INDEX, true);
    const result = id ? await submit(id, { accuracyConfirmed: data.accuracyConfirmed, website_url_confirm: honeypot }) : null;
    setSubmitting(false);
    if (!result) return;
    if (!result.success) {
      if (result.errors) setErrors(result.errors);
      else showToast({ tone: 'error', message: result.message ?? 'Your application could not be submitted. Please try again.' });
      return;
    }
    setReceipt({ ...result.data, submittedAt: new Date() });
    setView('success');
    showToast({ message: 'Application submitted. Thank you for applying!' });
  };

  /** "Save and finish later": saves without the required-field checks, then emails a link. */
  const handleSendResumeLink = async (email: string): Promise<SendResult> => {
    const reopenAt = view === 'review' ? REVIEW_INDEX : step;
    const id = await persist(view === 'review' ? DATA_SECTIONS.length - 1 : step, reopenAt, true);
    if (!id) return { error: 'Your progress could not be saved. Please try again.' };
    const result = await requestResumeLink(id, email);
    if (!result.success) return { error: result.message ?? 'The email could not be sent. Please try again.' };
    showToast({ message: `We've emailed you a link to finish your application.` });
    return {};
  };

  const handleRestart = () => {
    setView('form');
    setStep(0);
    setData((d) => ({ ...INITIAL_FORM_DATA, jobInfo: d.jobInfo }));
    setErrors({});
    setApplicationId(null);
    setHoneypot('');
    setReceipt(null);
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
            onAccuracyChange={(v) => {
              updateField('accuracyConfirmed', v);
              if (v) setErrors(({ accuracyConfirmed: _ok, ...rest }) => rest);
            }}
            consentErrors={errors.accuracyConfirmed ? [errors.accuracyConfirmed] : []}
            honeypot={honeypot}
            onHoneypotChange={setHoneypot}
            submitting={submitting}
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
        <SuccessScreen
          onHome={handleRestart}
          reference={receipt?.reference ?? ''}
          email={receipt?.email ?? ''}
          submittedAt={receipt?.submittedAt ?? new Date()}
        />
        <AppFooter />
      </>
    );
  }

  const Section = (() => {
    switch (step) {
      case 0:
        return (
          <JobInfoSection job={data.jobInfo} load={jobLoad} onRetry={() => void loadJob()} />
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
              onDocumentsChange={(d) => {
                updateField('documents', d);
                if (d.resume.fileId && errors.resume) setErrors(({ resume: _ok, ...rest }) => rest);
              }}
              errors={errors}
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
          {BACKEND_CONNECTED && (
            <button
              type="button"
              className="btn btn-ghost btn-save-later"
              onClick={() => setSaveLaterOpen(true)}
              disabled={saving || jobLoad.status !== 'ready'}
            >
              Save and finish later
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={handleBack} disabled={isFirst}>
            {isFirst ? 'Cancel' : 'Back'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleNext()}
            disabled={saving || (jobLoad.status !== 'ready' && jobLoad.status !== 'offline')}
          >
            {saving ? 'Saving…' : isLastSection ? 'Review Application' : 'Next'}
          </button>
        </div>
      </div>
    </div>
    <AppFooter />
    <SaveForLaterDialog
      open={saveLaterOpen}
      defaultEmail={data.personal.email}
      onClose={() => setSaveLaterOpen(false)}
      onSend={handleSendResumeLink}
    />
    </>
  );
}
