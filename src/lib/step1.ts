/**
 * Step 1 (Personal Information) client-side validation: maps the form's field
 * names to the Zod schema's names, validates, and maps errors back onto the
 * form's inputs.
 */
import type { PersonalInfo } from '../types';
import { step1Schema, toFieldErrors, type FieldErrors, type Step1Input } from '../shared/applicationSchemas';

/** Form field name -> schema field name (only the ones that differ). */
const FORM_TO_SCHEMA: Partial<Record<keyof PersonalInfo, keyof Step1Input>> = {
  linkedIn: 'linkedinUrl',
  website: 'websiteUrl',
};

const SCHEMA_TO_FORM: Record<string, keyof PersonalInfo> = Object.fromEntries(
  Object.entries(FORM_TO_SCHEMA).map(([form, key]) => [key, form as keyof PersonalInfo]),
);

/** Builds the schema input from the form state. */
function toStep1Input(p: PersonalInfo): Step1Input {
  return {
    firstName: p.firstName,
    lastName: p.lastName,
    preferredName: p.preferredName,
    email: p.email,
    phoneCountryCode: p.phoneCountryCode,
    phone: p.phone,
    city: p.city,
    state: p.state,
    country: p.country,
    postalCode: p.postalCode,
    linkedinUrl: p.linkedIn,
    websiteUrl: p.website,
    howDidYouHear: p.howDidYouHear,
    privacyConsent: p.privacyConsent,
  };
}

/** Renames error keys from schema names (linkedinUrl) to form names (linkedIn). */
function toFormErrors(errors: FieldErrors): FieldErrors {
  const out: FieldErrors = {};
  for (const [key, msg] of Object.entries(errors)) out[SCHEMA_TO_FORM[key] ?? key] = msg;
  return out;
}

/** Validates all of Step 1. Returns form-keyed errors (empty object = valid). */
export function validateStep1(p: PersonalInfo): FieldErrors {
  const result = step1Schema.safeParse(toStep1Input(p));
  return result.success ? {} : toFormErrors(toFieldErrors(result.error));
}

/** Validates one form field (used on blur). Returns its error message or undefined. */
export function validateStep1Field(p: PersonalInfo, field: keyof PersonalInfo): string | undefined {
  return validateStep1(p)[field];
}
