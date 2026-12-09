export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract';
export type YesNo = 'Yes' | 'No';

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  currentLocation: string;
  city: string;
  state: string;
  country: string;
  linkedIn: string;
  portfolio: string;
}

export interface WorkExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: EmploymentType;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string;
}

export interface Education {
  id: string;
  schoolName: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  graduationYear: string;
  grade: string;
}

export interface AdditionalQuestions {
  interest: string;
  keySkills: string;
  yearsExperience: string;
  currentSalary: string;
  expectedSalary: string;
  noticePeriod: string;
  willingRelocate: YesNo | '';
  authorizedToWork: YesNo | '';
}

export interface EEOInfo {
  gender: string;
  ethnicity: string;
  veteranStatus: string;
  disabilityStatus: string;
}

export interface JobInfo {
  companyName: string;
  jobTitle: string;
  jobLocation: string;
  employmentType: EmploymentType;
  jobDescription: string;
}

export interface UploadedFile {
  file: File | null;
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
  additional: AdditionalQuestions;
  eeo: EEOInfo;
  documents: Documents;
  privacyAccepted: boolean;
  termsAccepted: boolean;
}

export const EMPTY_UPLOADED_FILE: UploadedFile = {
  file: null,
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
  email: '',
  phone: '',
  currentLocation: '',
  city: '',
  state: '',
  country: '',
  linkedIn: '',
  portfolio: '',
};

export const EMPTY_ADDITIONAL: AdditionalQuestions = {
  interest: '',
  keySkills: '',
  yearsExperience: '',
  currentSalary: '',
  expectedSalary: '',
  noticePeriod: '',
  willingRelocate: '',
  authorizedToWork: '',
};

export const EMPTY_EEO: EEOInfo = {
  gender: '',
  ethnicity: '',
  veteranStatus: '',
  disabilityStatus: '',
};

export const EMPTY_JOB_INFO: JobInfo = {
  companyName: '',
  jobTitle: '',
  jobLocation: '',
  employmentType: 'Full-time',
  jobDescription: '',
};

export const INITIAL_FORM_DATA: FormData = {
  jobInfo: { ...EMPTY_JOB_INFO },
  personal: { ...EMPTY_PERSONAL },
  workExperience: [],
  education: [],
  additional: { ...EMPTY_ADDITIONAL },
  eeo: { ...EMPTY_EEO },
  documents: { ...EMPTY_DOCUMENTS },
  privacyAccepted: false,
  termsAccepted: false,
};

export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract'];

export const GENDER_OPTIONS = [
  'Female',
  'Male',
  'Non-binary',
  'Prefer not to disclose',
];

export const ETHNICITY_OPTIONS = [
  'American Indian or Alaska Native',
  'Asian',
  'Black or African American',
  'Hispanic or Latino',
  'Native Hawaiian or Other Pacific Islander',
  'White',
  'Two or more races',
  'Prefer not to disclose',
];

export const VETERAN_OPTIONS = [
  'I am not a protected veteran',
  'I identify as a protected veteran',
  'Prefer not to disclose',
];

export const DISABILITY_OPTIONS = [
  'Yes, I have a disability',
  'No, I do not have a disability',
  'Prefer not to disclose',
];

export const YES_NO_OPTIONS: YesNo[] = ['Yes', 'No'];

export const SECTION_LABELS = [
  'Job Information',
  'Personal Information',
  'Resume & Documents',
  'Work Experience',
  'Education',
  'Additional Questions',
  'Equal Employment Opportunity',
  'Review & Submit',
];
