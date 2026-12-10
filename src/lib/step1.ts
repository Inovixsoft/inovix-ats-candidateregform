/**
 * Personal Information client-side validation (this file kept its old
 * "step 1" name; the step is now the fourth): maps the form's field
 * names to the Zod schema's names, validates, and maps errors back onto the
 * form's inputs.
 */
import type { IdentityInfo, PersonalInfo } from '../types';
import { consentSchema, identitySchema, step1Schema, toFieldErrors, type FieldErrors, type Step1Input } from '../shared/applicationSchemas';

/** Form field name -> schema field name (only the ones that differ). */
const FORM_TO_SCHEMA: Partial<Record<keyof PersonalInfo, keyof Step1Input>> = {
  linkedIn: 'linkedinUrl',
  website: 'websiteUrl',
};

const SCHEMA_TO_FORM: Record<string, keyof PersonalInfo> = Object.fromEntries(
  Object.entries(FORM_TO_SCHEMA).map(([form, key]) => [key, form as keyof PersonalInfo]),
);

/** Builds the schema input from the form state. Names behind a switch that is off are not checked. */
function toStep1Input(p: PersonalInfo): Step1Input {
  return {
    country: p.country,
    firstName: p.firstName,
    lastName: p.lastName,
    localFirstName: p.hasLocalName ? p.localFirstName : '',
    localLastName: p.hasLocalName ? p.localLastName : '',
    preferredName: p.hasPreferredName ? p.preferredName : '',
    preferredLastName: p.hasPreferredName ? p.preferredLastName : '',
    dateOfBirth: p.dateOfBirth,
    nationality: p.nationality,
    hometown: p.hometown,
    email: p.email,
    phoneType: p.phoneType,
    phoneCountryCode: p.phoneCountryCode,
    phone: p.phone,
    addressLine: p.addressLine,
    street: p.street,
    locality: p.locality,
    city: p.city,
    state: p.state,
    postalCode: p.postalCode,
    linkedinUrl: p.linkedIn,
    websiteUrl: p.website,
    howDidYouHear: p.howDidYouHear,
    howDidYouHearOther: p.howDidYouHear === 'Other' ? p.howDidYouHearOther : '',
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

/** Privacy consent, asked on Resume & Experience. */
export function validateConsent(p: PersonalInfo): FieldErrors {
  const result = consentSchema.safeParse({ privacyConsent: p.privacyConsent });
  return result.success ? {} : toFieldErrors(result.error);
}

/** Identity & documents: every field is optional, so only the format of filled-in IDs is checked. */
export function validateIdentity(v: IdentityInfo): FieldErrors {
  const result = identitySchema.safeParse({
    pan: v.pan,
    aadhaar: v.aadhaar,
    uan: v.uan,
    voterId: v.voterId,
    passportNumber: v.passportNumber,
    passportExpiry: v.passportExpiry,
  });
  return result.success ? {} : toFieldErrors(result.error);
}
