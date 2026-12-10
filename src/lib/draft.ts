/**
 * Fills a saved draft in with today's empty values, so a draft saved before
 * new fields were added (or by a server that does not store them yet) still
 * has every field the form expects.
 */
import {
  INITIAL_FORM_DATA,
  type Education,
  type FamilyMember,
  type FormData,
} from '../types';

type Loose<T> = { [K in keyof T]?: unknown };

function section<T extends object>(empty: T, saved: unknown): T {
  return saved && typeof saved === 'object' ? { ...empty, ...(saved as Loose<T>) } as T : { ...empty };
}

const EMPTY_EDUCATION: Omit<Education, 'id'> = {
  schoolName: '',
  degree: '',
  fieldOfStudy: '',
  fromDate: '',
  toDate: '',
  level: '',
  levelOther: '',
  university: '',
  location: '',
  gradeType: '',
  grade: '',
};

const EMPTY_FAMILY_MEMBER: Omit<FamilyMember, 'id'> = {
  name: '',
  relationship: '',
  relationshipOther: '',
  dateOfBirth: '',
  occupation: '',
};

export function mergeDraft(saved: Partial<FormData> | null | undefined): FormData {
  const d = saved ?? {};
  const identity = section(INITIAL_FORM_DATA.identity, d.identity);
  return {
    ...INITIAL_FORM_DATA,
    jobInfo: section(INITIAL_FORM_DATA.jobInfo, d.jobInfo),
    personal: section(INITIAL_FORM_DATA.personal, d.personal),
    workExperience: Array.isArray(d.workExperience) ? d.workExperience : [],
    education: Array.isArray(d.education)
      ? d.education.map((e) => ({ ...EMPTY_EDUCATION, ...e }))
      : [],
    skills: section(INITIAL_FORM_DATA.skills, d.skills),
    additional: section(INITIAL_FORM_DATA.additional, d.additional),
    identity: {
      ...identity,
      familyMembers: Array.isArray(identity.familyMembers)
        ? identity.familyMembers.map((m) => ({ ...EMPTY_FAMILY_MEMBER, ...m }))
        : [],
    },
    eeo: section(INITIAL_FORM_DATA.eeo, d.eeo),
    documents: section(INITIAL_FORM_DATA.documents, d.documents),
    coverLetterText: typeof d.coverLetterText === 'string' ? d.coverLetterText : '',
    professionalSummary: typeof d.professionalSummary === 'string' ? d.professionalSummary : '',
    noWorkExperience: d.noWorkExperience === true,
    noEducation: d.noEducation === true,
    accuracyConfirmed: d.accuracyConfirmed === true,
  };
}
