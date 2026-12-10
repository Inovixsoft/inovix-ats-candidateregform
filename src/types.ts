export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract';
export type YesNo = 'Yes' | 'No';

export interface PersonalInfo {
  /** Where the candidate lives. Asked first: it decides which India-only questions show later. */
  country: string;
  /** Legal given name(s), as on official ID. */
  firstName: string;
  /** Legal family or last name. */
  lastName: string;
  /** Ticked when the name is also written in a local script (e.g. Hindi, Tamil). */
  hasLocalName: boolean;
  localFirstName: string;
  localLastName: string;
  hasPreferredName: boolean;
  /** Preferred (display) given name. */
  preferredName: string;
  /** Preferred (display) family name. */
  preferredLastName: string;
  /** "YYYY-MM-DD". */
  dateOfBirth: string;
  nationality: string;
  hometown: string;
  email: string;
  phoneType: string;
  phoneCountryCode: string;
  phone: string;
  /** Flat, house or apartment number and building. */
  addressLine: string;
  street: string;
  locality: string;
  city: string;
  state: string;
  postalCode: string;
  linkedIn: string;
  /** GitHub, portfolio or personal website. */
  website: string;
  howDidYouHear: string;
  /** Typed source when "How did you hear about us?" is "Other". */
  howDidYouHearOther: string;
  /**
   * Privacy policy plus data processing. Kept here so saved drafts keep their
   * shape, but it is ticked on the Resume & Experience step (the first step
   * where the candidate gives us anything).
   */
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
  /** Class 10, Class 12, Bachelor's ... (see EDUCATION_LEVELS). */
  level: string;
  /** Typed level when level is "Other". */
  levelOther: string;
  /** University (for colleges) or board (CBSE, ICSE, state board) for Class 10 and 12. */
  university: string;
  /** City, state, country of the school or college. */
  location: string;
  /** How the score is measured (see GRADE_TYPES). */
  gradeType: string;
  /** The score itself, e.g. 8.4, 3.6 or 82. */
  grade: string;
}

export interface SkillsInfo {
  /** Primary / core skills. */
  keySkills: string;
  secondarySkills: string;
  certifications: string;
  languages: string;
}

export interface AdditionalQuestions {
  interest: string;
  yearsExperience: string;
  /** Currency of every pay answer below (see CURRENCY_OPTIONS). */
  salaryCurrency: string;
  /** Current CTC: gross yearly package. India jobs only. */
  currentCtc: string;
  /** Expected CTC (gross, yearly). Shown as "Expected salary" outside India. */
  expectedSalary: string;
  /** Current in-hand pay (net, after tax). India jobs only. */
  currentInHand: string;
  /** Expected in-hand pay (net, after tax). */
  expectedInHand: string;
  /** Hourly rate for freelance or contract work. Contract jobs only. */
  hourlyRate: string;
  noticePeriod: string;
  earliestStartDate: string;
  willingRelocate: YesNo | '';
  /** See TRAVEL_OPTIONS. */
  willingToTravel: string;
  authorizedToWork: YesNo | '';
  needsSponsorship: YesNo | '';
  /** Countries the candidate may work in without sponsorship. */
  workAuthorizedCountries: string;
  /** Experience / relieving letters are available for every job listed. */
  relievingLetters: YesNo | '';
  /** Can share tax forms, visas or work permits for every job listed. */
  employmentProofs: YesNo | '';
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  /** Typed relationship when relationship is "Other". */
  relationshipOther: string;
  /** "YYYY-MM-DD". */
  dateOfBirth: string;
  occupation: string;
}

/**
 * Identity, documents and family. Every field is optional. ID numbers are
 * sensitive: they are shown masked on the Review page.
 */
export interface IdentityInfo {
  pan: string;
  aadhaar: string;
  uan: string;
  voterId: string;
  passportNumber: string;
  /** "YYYY-MM-DD". */
  passportExpiry: string;
  bloodGroup: string;
  maritalStatus: string;
  familyMembers: FamilyMember[];
  /** True when the applicant removed the family member shown by default. */
  noFamilyMembers: boolean;
}

export interface EEOInfo {
  gender: string;
  /** Typed gender when gender is "Other". */
  genderOther: string;
  /** US only. */
  hispanicLatino: string;
  /** US only. */
  race: string;
  /** US only. */
  veteranStatus: string;
  disabilityStatus: string;
  sexualOrientation: string;
  /** Typed answer when sexual orientation is "Prefer to self-describe". */
  sexualOrientationOther: string;
  /** India only. */
  religion: string;
  /** India only. Typed religion when religion is "Other". */
  religionOther: string;
  /** India only: General, OBC, SC, ST, EWS. */
  community: string;
  /** No longer asked on the form (removed Dec 2026). Kept so saved drafts and the server data keep their shape. */
  caste: string;
  /** India only: ex-serviceman (former armed forces). */
  exServiceman: string;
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
  identity: IdentityInfo;
  eeo: EEOInfo;
  documents: Documents;
  /** Optional typed cover letter, as well as or instead of an uploaded one. */
  coverLetterText: string;
  /** Optional short professional summary, in the applicant's own words. */
  professionalSummary: string;
  /** True when the applicant says they have no work experience yet (a fresher). */
  noWorkExperience: boolean;
  /** True when the applicant removed the education entry shown by default. */
  noEducation: boolean;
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
  country: '',
  firstName: '',
  lastName: '',
  hasLocalName: false,
  localFirstName: '',
  localLastName: '',
  hasPreferredName: false,
  preferredName: '',
  preferredLastName: '',
  dateOfBirth: '',
  nationality: '',
  hometown: '',
  email: '',
  phoneType: '',
  phoneCountryCode: '',
  phone: '',
  addressLine: '',
  street: '',
  locality: '',
  city: '',
  state: '',
  postalCode: '',
  linkedIn: '',
  website: '',
  howDidYouHear: '',
  howDidYouHearOther: '',
  privacyConsent: false,
};

export const EMPTY_SKILLS: SkillsInfo = {
  keySkills: '',
  secondarySkills: '',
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
  salaryCurrency: 'INR',
  currentCtc: '',
  expectedSalary: '',
  currentInHand: '',
  expectedInHand: '',
  hourlyRate: '',
  noticePeriod: '',
  earliestStartDate: '',
  willingRelocate: '',
  willingToTravel: '',
  authorizedToWork: '',
  needsSponsorship: '',
  workAuthorizedCountries: '',
  relievingLetters: '',
  employmentProofs: '',
};

export const EMPTY_IDENTITY: IdentityInfo = {
  pan: '',
  aadhaar: '',
  uan: '',
  voterId: '',
  passportNumber: '',
  passportExpiry: '',
  bloodGroup: '',
  maritalStatus: '',
  familyMembers: [],
  noFamilyMembers: false,
};

export const EMPTY_EEO: EEOInfo = {
  gender: '',
  genderOther: '',
  hispanicLatino: '',
  race: '',
  veteranStatus: '',
  disabilityStatus: '',
  sexualOrientation: '',
  sexualOrientationOther: '',
  religion: '',
  religionOther: '',
  community: '',
  caste: '',
  exServiceman: '',
};

export const INITIAL_FORM_DATA: FormData = {
  jobInfo: { ...EMPTY_JOB_INFO },
  personal: { ...EMPTY_PERSONAL },
  workExperience: [],
  education: [],
  skills: { ...EMPTY_SKILLS },
  additional: { ...EMPTY_ADDITIONAL },
  identity: { ...EMPTY_IDENTITY, familyMembers: [] },
  eeo: { ...EMPTY_EEO },
  documents: { ...EMPTY_DOCUMENTS },
  coverLetterText: '',
  professionalSummary: '',
  noWorkExperience: false,
  noEducation: false,
  accuracyConfirmed: false,
};

export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract'];

// EEO answers follow the US government's own wording (OFCCP veteran form
// VEVRAA and disability form CC-305), with "I do not want to answer" offered everywhere.
/** Choices that open a text box so the applicant can type their own answer. */
export const OTHER = 'Other';
export const SELF_DESCRIBE = 'Prefer to self-describe';

export const DECLINE = 'I do not want to answer';

export const GENDER_OPTIONS = [
  'Female',
  'Male',
  'Cisgender woman',
  'Cisgender man',
  'Transgender woman',
  'Transgender man',
  'Transgender',
  'Trans feminine',
  'Trans masculine',
  'Non-binary',
  'Genderqueer',
  'Genderfluid',
  'Gender non-conforming',
  'Gender variant',
  'Gender questioning',
  'Agender',
  'Bigender',
  'Polygender',
  'Pangender',
  'Demigender',
  'Demigirl',
  'Demiboy',
  'Androgynous',
  'Neutrois',
  'Intersex',
  'Two-Spirit',
  'Third gender',
  'Hijra',
  'Kinnar',
  'Aravani',
  DECLINE,
  OTHER,
];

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

// ----- India-first answer lists -----
// "Prefer not to say" is offered on every personal or sensitive question.
export const PREFER_NOT = 'Prefer not to say';

export const PHONE_TYPE_OPTIONS = ['Mobile', 'Home', 'Work'];

export const TRAVEL_OPTIONS = ['0%', '25%', '50%', '75%', '100%'];

export const CURRENCY_OPTIONS = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

export const EDUCATION_LEVELS = [
  'Class 10 (Secondary / Matriculation)',
  'Class 12 (Higher Secondary / Intermediate)',
  'Diploma',
  "Bachelor's degree",
  "Master's degree",
  'Doctorate (PhD)',
  'Other',
];

export const GRADE_TYPES = ['CGPA / DGPA (out of 10)', 'GPA (out of 4)', 'Percentage', 'Letter grade'];

export const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', PREFER_NOT];

export const MARITAL_STATUS_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed', 'Separated', PREFER_NOT];

export const RELATIONSHIP_OPTIONS = ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'];

export const SEXUAL_ORIENTATION_OPTIONS = [
  'Straight (heterosexual)',
  'Gay or lesbian',
  'Bisexual',
  'Asexual',
  SELF_DESCRIBE,
  PREFER_NOT,
];

export const RELIGION_OPTIONS = [
  'Hindu',
  'Muslim',
  'Christian',
  'Sikh',
  'Buddhist',
  'Jain',
  'Parsi (Zoroastrian)',
  'Jewish',
  'No religion',
  'Other',
  PREFER_NOT,
];

export const COMMUNITY_OPTIONS = [
  'General',
  'OBC (Other Backward Class)',
  'SC (Scheduled Caste)',
  'ST (Scheduled Tribe)',
  'EWS (Economically Weaker Section)',
  PREFER_NOT,
];

export const EX_SERVICEMAN_OPTIONS = ['Yes', 'No', PREFER_NOT];

// Step order requested by the client: Job Information first, then the
// candidate's resume, education and skills, then personal details and the
// remaining questions.
export const SECTION_LABELS = [
  'Job Information',
  'Resume & Experience',
  'Education & Skills',
  'Personal Information',
  'Screening Questions',
  // 'Identity, Documents & Family' is hidden for now: it will be asked after a
  // candidate is selected. Its code (IdentitySection, identity data, checks) is kept.
  'Equal Employment Opportunity',
  'Review & Submit',
];
