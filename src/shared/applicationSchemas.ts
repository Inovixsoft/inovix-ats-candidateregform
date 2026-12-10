/**
 * Client-side Zod validation for the job application form.
 * Frontend-only: nothing here is sent to a server.
 */
import { z } from 'zod';

/* ---------- helpers ---------- */

/** Turns "" / "   " / null into undefined so optional fields can be left blank. */
const blankToUndefined = (v: unknown) =>
  v === null || (typeof v === 'string' && v.trim() === '') ? undefined : v;

/** Adds https:// when the candidate typed a URL without a protocol. */
const withProtocol = (v: string) => (/^[a-z][a-z\d+.-]*:\/\//i.test(v) ? v : `https://${v}`);

function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

function optional<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess(blankToUndefined, schema.optional());
}

/* ---------- field rules ---------- */

// Letters from any language, plus spaces, apostrophes, hyphens and periods (e.g. "Mary-Jane", "O'Neil", "Jr.").
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

const nameField = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .min(2, `${label} must be at least 2 characters`)
    .max(50, `${label} must be 50 characters or fewer`)
    .regex(NAME_PATTERN, `${label} can only contain letters, spaces, hyphens, apostrophes and periods`);

const emailField = z
  .string({ error: 'Email address is required' })
  .trim()
  .toLowerCase()
  .min(1, 'Email address is required')
  .max(254, 'Email address is too long')
  .pipe(z.email({ error: 'Enter a valid email address, e.g. name@example.com' }));

// +, digits, spaces, dashes, parentheses (and dots), with 7–15 digits in total.
const PHONE_CHARS = /^\+?[\d\s().-]+$/;
const phoneField = optional(
  z
    .string()
    .trim()
    .max(25, 'Phone number is too long')
    .regex(PHONE_CHARS, 'Phone number can only contain digits, spaces, dashes, parentheses and a leading +')
    .refine((v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15;
    }, 'Phone number must contain 7 to 15 digits'),
);

const locationField = (label: string) =>
  optional(z.string().trim().max(100, `${label} must be 100 characters or fewer`));

const linkedinField = optional(
  z
    .string()
    .trim()
    .max(300, 'LinkedIn URL is too long')
    .transform(withProtocol)
    .refine(isHttpUrl, 'Enter a valid LinkedIn URL')
    .refine(
      (v) => /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/?#\s]+/i.test(v),
      'Enter your LinkedIn profile URL, e.g. https://linkedin.com/in/your-name',
    ),
);

const preferredNameField = optional(
  z
    .string()
    .trim()
    .max(50, 'Preferred name must be 50 characters or fewer')
    .regex(NAME_PATTERN, 'Preferred name can only contain letters, spaces, hyphens, apostrophes and periods'),
);

// "+" followed by 1 to 4 digits, e.g. +1, +44, +91, +1264.
const phoneCountryCodeField = optional(
  z
    .string()
    .trim()
    .regex(/^\+?\d{1,4}$/, 'Enter a country code like +1 or +91'),
);

// Letters, digits, spaces and hyphens, e.g. 560001, SW1A 1AA, 94105-1234.
const postalCodeField = optional(
  z
    .string()
    .trim()
    .max(12, 'Postal code must be 12 characters or fewer')
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]*$/, 'Postal code can only contain letters, digits, spaces and hyphens'),
);

const websiteField = optional(
  z
    .string()
    .trim()
    .max(300, 'Website URL is too long')
    .transform(withProtocol)
    .refine(isHttpUrl, 'Enter a valid website URL starting with http:// or https://'),
);

const mustBeChecked = (message: string) =>
  z.preprocess((v) => (v === undefined || v === null ? false : v), z.literal(true, { error: message }));

/* ---------- dates ---------- */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(v: string): Date | null {
  if (!ISO_DATE.test(v)) return null;
  const d = new Date(`${v}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function yearsAgo(years: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setFullYear(d.getFullYear() - years);
  return d;
}

const dateOfBirthField = optional(
  z
    .string()
    .trim()
    .refine((v) => parseDay(v) !== null, 'Enter a valid date of birth')
    .refine((v) => {
      const d = parseDay(v);
      return !d || d <= yearsAgo(14);
    }, 'Please check your date of birth: you must be at least 14 years old')
    .refine((v) => {
      const d = parseDay(v);
      return !d || d >= yearsAgo(100);
    }, 'Please check your date of birth'),
);

const optionalNameField = (label: string) =>
  optional(
    z
      .string()
      .trim()
      .max(50, `${label} must be 50 characters or fewer`)
      .regex(NAME_PATTERN, `${label} can only contain letters, spaces, hyphens, apostrophes and periods`),
  );

/* ---------- Resume & Experience: privacy consent ---------- */

// The one consent, asked on the first step where the candidate gives us anything.
export const consentSchema = z.object({
  privacyConsent: mustBeChecked('Please accept the Privacy Policy and data processing to continue'),
});

/* ---------- Personal information ---------- */

export const step1Schema = z.object({
  country: locationField('Country'),
  firstName: nameField('Legal first name'),
  lastName: nameField('Legal last name'),
  localFirstName: optionalNameField('First name in local script'),
  localLastName: optionalNameField('Last name in local script'),
  preferredName: preferredNameField,
  preferredLastName: optionalNameField('Preferred last name'),
  dateOfBirth: dateOfBirthField,
  nationality: locationField('Nationality'),
  hometown: locationField('Hometown'),
  email: emailField,
  phoneType: optional(z.string().trim().max(20)),
  phoneCountryCode: phoneCountryCodeField,
  phone: phoneField,
  addressLine: locationField('Flat / house number'),
  street: locationField('Street'),
  locality: locationField('Locality / area'),
  city: locationField('City'),
  state: locationField('State / region'),
  postalCode: postalCodeField,
  linkedinUrl: linkedinField,
  websiteUrl: websiteField,
  howDidYouHear: optional(z.string().trim().max(100)),
  howDidYouHearOther: optional(z.string().trim().max(100)),
});

/* ---------- Identity, documents & family (all optional, format only) ---------- */

const idField = (pattern: RegExp, message: string, clean: (v: string) => string = (v) => v.replace(/\s+/g, '')) =>
  optional(z.string().trim().transform(clean).pipe(z.string().regex(pattern, message)));

export const identitySchema = z.object({
  // PAN: 5 letters, 4 digits, 1 letter, e.g. ABCDE1234F.
  pan: idField(/^[A-Z]{5}\d{4}[A-Z]$/, 'Enter a valid PAN, e.g. ABCDE1234F', (v) => v.replace(/\s+/g, '').toUpperCase()),
  // Aadhaar: 12 digits, never starting with 0 or 1.
  aadhaar: idField(/^[2-9]\d{11}$/, 'Enter a valid 12-digit Aadhaar number', (v) => v.replace(/[\s-]+/g, '')),
  // UAN (EPFO): 12 digits.
  uan: idField(/^\d{12}$/, 'Enter a valid 12-digit UAN'),
  // Voter ID (EPIC): 3 letters and 7 digits, e.g. ABC1234567.
  voterId: idField(/^[A-Z]{3}\d{7}$/, 'Enter a valid Voter ID, e.g. ABC1234567', (v) => v.replace(/\s+/g, '').toUpperCase()),
  // Passport numbers differ by country, so only letters and digits are checked.
  passportNumber: idField(/^[A-Z0-9]{6,12}$/, 'Enter a valid passport number (6 to 12 letters or digits)', (v) =>
    v.replace(/\s+/g, '').toUpperCase(),
  ),
  passportExpiry: optional(
    z
      .string()
      .trim()
      .refine((v) => parseDay(v) !== null, 'Enter a valid expiry date')
      .refine((v) => {
        const d = parseDay(v);
        return !d || d >= yearsAgo(0);
      }, 'This passport has expired. Please enter a valid passport'),
  ),
});

export type IdentityInput = z.input<typeof identitySchema>;

/* ---------- Review: final confirmation ---------- */

export const reviewSchema = z.object({
  accuracyConfirmed: mustBeChecked('Please confirm that your information is accurate'),
});

export type Step1Input = z.input<typeof step1Schema>;

/* ---------- error formatting ---------- */

export type FieldErrors = Record<string, string>;

/** Converts a ZodError into `{ fieldName: "first error message" }`. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join('.') : '_form';
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
