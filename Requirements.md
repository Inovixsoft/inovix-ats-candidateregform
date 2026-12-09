# Project: Greenhouse-Inspired Job Application Form UI

## Objective
Build a modern, professional, responsive Job Application Form UI inspired by the Greenhouse recruitment platform.

Reference website:
https://my.greenhouse.io/dashboard

Create a candidate-facing job application page where candidates can enter their personal details, upload their resume, provide work experience, add education details, and answer application questions.

**IMPORTANT: This is a FRONTEND-ONLY PROJECT. Do not implement any backend, server-side functions, database, API integrations, authentication, or real data submission.**

## 1. Design Requirements

Create a clean, modern recruitment application interface with:
- Professional corporate appearance.
- Minimal and elegant design.
- White background with light grey sections.
- Green accent color for primary buttons and progress indicators.
- Rounded input fields and subtle borders.
- Consistent spacing and typography.
- Responsive design for desktop, tablet, and mobile.
- Easy-to-use navigation and form controls.

Use Greenhouse as a design reference for the overall recruitment workflow. Do not copy its logo or branding.

## 2. Application Form Layout

Create the following sections:

### Section 1: Job Information
- Company logo placeholder.
- Company name.
- Job title.
- Job location.
- Employment type (Full-time, Part-time, Contract).
- Job description summary.
- Apply for this position heading.

### Section 2: Personal Information
Fields:
- First Name *
- Last Name *
- Email Address *
- Phone Number *
- Current Location
- City
- State
- Country
- LinkedIn Profile URL
- Portfolio / Personal Website

### Section 3: Resume and Documents
Create a professional drag-and-drop file upload area.

Features:
- Upload Resume (PDF, DOC, DOCX).
- Upload Cover Letter.
- Upload Additional Documents.
- Show selected filename.
- Show file size.
- Remove selected file.
- Replace uploaded file.

Use browser-side file selection only. Do not upload files to any server.

### Section 4: Work Experience

Allow candidates to add multiple work experience entries.

Fields:
- Company Name
- Job Title
- Employment Type
- Start Date
- End Date
- Currently Working Here checkbox
- Job Responsibilities

Include:
- Add Another Experience button.
- Remove Experience button.

### Section 5: Education Details

Fields:
- School / University Name
- Degree
- Field of Study
- Start Year
- Graduation Year
- Grade / Percentage

Include Add Education and Remove Education functionality.

### Section 6: Additional Questions

Create different types of questions:
- Why are you interested in this position?
- What are your key skills?
- Total years of experience.
- Current Salary.
- Expected Salary.
- Notice Period.
- Are you willing to relocate? (Yes/No)
- Are you legally authorized to work in this location? (Yes/No)

Use appropriate text fields, dropdowns, radio buttons and text areas.

### Section 7: Equal Employment Opportunity (Optional)

Create an optional diversity information section.

Fields:
- Gender
- Ethnicity
- Veteran Status
- Disability Status

Include a "Prefer not to disclose" option.

Clearly indicate that these questions are optional.

### Section 8: Final Review and Submission

Display:
- Personal information summary.
- Resume filename.
- Work experience summary.
- Education summary.
- Additional answers.

Include:
- Back to Edit button.
- Privacy Policy checkbox.
- Terms and Conditions checkbox.
- Submit Application button.

The Submit Application button must NOT send data anywhere. On clicking it, show a frontend-only success confirmation screen.

## 3. UI Functionality

Implement all interactions using frontend state only.

Required interactions:
1. Input fields must accept user data.
2. Dropdowns must work.
3. Radio buttons and checkboxes must work.
4. Resume upload should display the selected filename.
5. Users should be able to remove and replace selected files.
6. Add and remove work experience dynamically.
7. Add and remove education entries dynamically.
8. Form validation for required fields.
9. Show clear validation error messages.
10. Display a progress indicator for form completion.
11. Allow users to move between form sections.
12. Provide a review screen before final submission.
13. Display a success screen after simulated submission.

Use mock data only where necessary.

## 4. Technical Requirements

- Use the existing project framework and folder structure.
- Follow the existing design system if one is available.
- Reuse existing components wherever possible.
- Use React components if the project uses React.
- Use CSS or the existing styling framework.
- Use frontend state management only (React useState/useReducer where appropriate).
- Keep components reusable and maintainable.
- Use clean and readable code.
- Do not unnecessarily install additional dependencies.

## 5. Strict Restrictions

DO NOT implement:
- Backend APIs.
- Server-side functions.
- Node.js backend services.
- Express.js.
- Database connections.
- PostgreSQL or MongoDB.
- Authentication or login.
- Real email notifications.
- Real resume uploads.
- External API integrations.
- Real application submission.
- Server-side form validation.

All functionality must work locally in the browser using mock data and frontend state.

## 6. Expected Output

Generate a complete, polished frontend Job Application Form UI.

The final result should:
- Look like a professional recruitment platform.
- Be visually inspired by Greenhouse.
- Have a clean and intuitive candidate experience.
- Support all form interactions.
- Work on desktop and mobile.
- Contain no backend or server-side functionality.

Before coding, inspect the existing project structure and identify the framework, styling approach, and available components. Then implement the UI without disturbing existing project functionality.

**Priority: UI DESIGN + FRONTEND INTERACTIONS ONLY. NO BACKEND.**