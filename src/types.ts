export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract';
export type YesNo = 'Yes' | 'No';

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  preferredName: string;
  email: string;
  phoneCountryCode: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  linkedIn: string;
  website: string;
  howDidYouHear: string;
  // The one consent on this step: privacy policy plus data processing.
  privacyConsent: boolean;
}

export interface WorkExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: EmploymentType;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  roleDescription: string;
}

export interface Education {
  id: string;
  schoolName: string;
  degree: string;
  fieldOfStudy: string;
  /** Month and year, "YYYY-MM". */
  fromDate: string;
  /** Month and year, "YYYY-MM". */
  toDate: string;
  /** Free text, because universities use a GPA, a letter grade or a percentage. */
  grade: string;
}

export interface SkillsInfo {
  keySkills: string;
  certifications: string;
  languages: string;
}

export interface AdditionalQuestions {
  interest: string;
  yearsExperience: string;
  expectedSalary: string;
  noticePeriod: string;
  earliestStartDate: string;
  willingRelocate: YesNo | '';
  authorizedToWork: YesNo | '';
  needsSponsorship: YesNo | '';
}

export interface EEOInfo {
  gender: string;
  hispanicLatino: string;
  race: string;
  veteranStatus: string;
  disabilityStatus: string;
}

/** The job being applied for. Read-only for the candidate; it comes from the job post. */
export interface JobInfo {
  jobId: string;
  companyName: string;
  jobTitle: string;
  department: string;
  jobLocation: string;
  employmentType: EmploymentType;
  jobDescription: string;
  /** Image URL of the company logo, or null to show a placeholder icon. */
  logoUrl: string | null;
}

export interface UploadedFile {
  /** The browser's File while it is on this page; null after a draft is restored. */
  file: File | null;
  /** Id the server gave the uploaded file. Empty until the upload has finished. */
  fileId: string;
  name: string;
  size: number;
}

export interface Documents {
  resume: UploadedFile;
  coverLetter: UploadedFile;
  additionalDocuments: UploadedFile;
}

export interface FormData {
  jobInfo: JobInfo;
  personal: PersonalInfo;
  workExperience: WorkExperience[];
  education: Education[];
  skills: SkillsInfo;
  additional: AdditionalQuestions;
  eeo: EEOInfo;
  documents: Documents;
  /** The one consent on Review: "the information I gave is accurate". */
  accuracyConfirmed: boolean;
}

export const EMPTY_UPLOADED_FILE: UploadedFile = {
  file: null,
  fileId: '',
  name: '',
  size: 0,
};

export const EMPTY_DOCUMENTS: Documents = {
  resume: { ...EMPTY_UPLOADED_FILE },
  coverLetter: { ...EMPTY_UPLOADED_FILE },
  additionalDocuments: { ...EMPTY_UPLOADED_FILE },
};

export const EMPTY_PERSONAL: PersonalInfo = {
  firstName: '',
  lastName: '',
  preferredName: '',
  email: '',
  phoneCountryCode: '',
  phone: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  linkedIn: '',
  website: '',
  howDidYouHear: '',
  privacyConsent: false,
};

export const EMPTY_SKILLS: SkillsInfo = {
  keySkills: '',
  certifications: '',
  languages: '',
};

/** Placeholder until the job has loaded from the server. */
export const EMPTY_JOB_INFO: JobInfo = {
  jobId: '',
  companyName: '',
  jobTitle: '',
  department: '',
  jobLocation: '',
  employmentType: 'Full-time',
  jobDescription: '',
  logoUrl: null,
};

export const EMPTY_ADDITIONAL: AdditionalQuestions = {
  interest: '',
  yearsExperience: '',
  expectedSalary: '',
  noticePeriod: '',
  earliestStartDate: '',
  willingRelocate: '',
  authorizedToWork: '',
  needsSponsorship: '',
};

export const EMPTY_EEO: EEOInfo = {
  gender: '',
  hispanicLatino: '',
  race: '',
  veteranStatus: '',
  disabilityStatus: '',
};

export const INITIAL_FORM_DATA: FormData = {
  jobInfo: { ...EMPTY_JOB_INFO },
  personal: { ...EMPTY_PERSONAL },
  workExperience: [],
  education: [],
  skills: { ...EMPTY_SKILLS },
  additional: { ...EMPTY_ADDITIONAL },
  eeo: { ...EMPTY_EEO },
  documents: { ...EMPTY_DOCUMENTS },
  accuracyConfirmed: false,
};

export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract'];

// EEO answers follow the US government's own wording (OFCCP veteran form
// VEVRAA and disability form CC-305), with "I do not want to answer" offered everywhere.
export const DECLINE = 'I do not want to answer';

export const GENDER_OPTIONS = ['Female', 'Male', 'Non-binary', DECLINE];

export const HISPANIC_LATINO_OPTIONS = ['Yes', 'No', DECLINE];

// Race is asked after the Hispanic or Latino question, so it is not repeated here.
export const RACE_OPTIONS = [
  'American Indian or Alaska Native',
  'Asian',
  'Black or African American',
  'Native Hawaiian or Other Pacific Islander',
  'White',
  'Two or more races',
  DECLINE,
];

export const VETERAN_OPTIONS = [
  'I identify as one or more of the classifications of protected veteran',
  'I am not a protected veteran',
  'I do not wish to answer',
];

export const DISABILITY_OPTIONS = [
  'Yes, I have a disability, or have had one in the past',
  'No, I do not have a disability and have not had one in the past',
  DECLINE,
];

export const HOW_DID_YOU_HEAR_OPTIONS = [
  'LinkedIn',
  'Company website',
  'Job board (e.g. Indeed, Naukri)',
  'Employee referral',
  'Recruiter',
  'Social media',
  'Event or job fair',
  'Other',
];

export const YES_NO_OPTIONS: YesNo[] = ['Yes', 'No'];

// Step order follows common ATS flows (e.g. Workday, Greenhouse, Lever):
// Job Information is kept in front, then the six candidate steps.
export const SECTION_LABELS = [
  'Job Information',
  'Personal Information',
  'Resume & Experience',
  'Education & Skills',
  'Screening Questions',
  'Equal Employment Opportunity',
  'Review & Submit',
];
