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

/* ---------- Step 1: Personal information ---------- */

export const step1Schema = z.object({
  firstName: nameField('First name'),
  lastName: nameField('Last name'),
  preferredName: preferredNameField,
  email: emailField,
  phoneCountryCode: phoneCountryCodeField,
  phone: phoneField,
  city: locationField('City'),
  state: locationField('State / region'),
  country: locationField('Country'),
  postalCode: postalCodeField,
  linkedinUrl: linkedinField,
  websiteUrl: websiteField,
  howDidYouHear: optional(z.string().trim().max(100)),
  // One consent on this step: privacy policy and data processing together.
  privacyConsent: mustBeChecked('Please accept the Privacy Policy and data processing to continue'),
});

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
