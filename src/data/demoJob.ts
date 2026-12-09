import type { JobInfo } from '../types';

/**
 * DEMO JOB - replace with the jobs API.
 *
 * There is no backend yet, so the job the candidate is applying for comes from
 * this one object. Edit the text here to change what the Job Information step
 * shows. When the jobs API exists, load the job from it (by jobId) instead and
 * delete this file.
 */
export const DEMO_JOB: JobInfo = {
  jobId: 'demo-001',
  companyName: 'Inovix Software Labs',
  jobTitle: 'Senior Software Engineer',
  department: 'Engineering',
  jobLocation: 'Remote',
  employmentType: 'Full-time',
  jobDescription:
    'Design, build and maintain secure, scalable web applications with a small, senior team. You will work across the frontend and backend, review code and help shape our engineering practices.',
  logoUrl: null,
};
