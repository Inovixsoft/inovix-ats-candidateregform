/**
 * Which country's questions to show.
 *
 * The form is mostly used for India-based hiring. India-only questions
 * (PAN, Aadhaar, UAN, Voter ID, current CTC, community, caste, religion) show
 * for India jobs. US-only questions (Hispanic or Latino, US race list, US
 * veteran status) show for every other job.
 *
 * Rule: if the job's location is known, it decides. If not (for example while
 * no backend is connected), the candidate's country decides, and a blank
 * country counts as India.
 */
import type { JobInfo, PersonalInfo } from '../types';

const INDIA = /\b(india|bharat)\b/i;

export function isIndiaHiring(job: Pick<JobInfo, 'jobLocation'>, personal: Pick<PersonalInfo, 'country'>): boolean {
  if (job.jobLocation.trim()) return INDIA.test(job.jobLocation);
  const country = personal.country.trim();
  return country === '' || INDIA.test(country);
}

/** Shows only the last 4 characters of an ID number, e.g. "•••• •••• 1234". */
export function maskId(value: string): string {
  const v = value.replace(/[\s-]+/g, '').toUpperCase();
  if (!v) return '';
  if (v.length <= 4) return '••••';
  return `${'•'.repeat(Math.min(v.length - 4, 8))} ${v.slice(-4)}`;
}
