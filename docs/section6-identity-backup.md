# Section 6: Identity, Documents & Family (saved for later)

This step was taken out of the candidate application form on 10 Dec 2026.
It will be used again later, after a candidate is selected.

**Nothing was deleted.** All of this code is still in the project:

- `src/components/IdentitySection.tsx` (the whole screen, unchanged)
- `IdentityInfo`, `FamilyMember`, `EMPTY_IDENTITY` and the option lists in `src/types.ts`
- `validateIdentity` in `src/lib/step1.ts` and `identitySchema` in `src/shared/applicationSchemas.ts`
- Family member helpers in `src/lib/api.ts` and `src/lib/draft.ts`

Blood group and Marital status were moved to the **Personal Information** step.
They are still saved in the same place (`identity.bloodGroup`, `identity.maritalStatus`),
so the server and saved drafts do not need any change.

## How to turn section 6 back on

1. `src/types.ts`: add `'Identity, Documents & Family'` back to `SECTION_LABELS`, after `'Screening Questions'`.
2. `src/App.tsx`:
   - import `IdentitySection`, `validateIdentity` and `isBlankFamilyMember` again
   - `STEP`: add `identity: 5` and make `eeo: 6`
   - `STEP_KEYS`: `['job', 'experience', 'education', 'personal', 'screening', 'screening', 'eeo']`
   - `TO_SERVER_STEP = [0, 2, 3, 1, 4, 4, 5, 6]` and `FROM_SERVER_STEP = [0, 3, 1, 2, 4, 6, 7]`
   - in `sectionErrors` add `case STEP.identity: return validateIdentity(data.identity);`
   - add the screen back in the step switch (code below)
3. `src/components/ReviewSection.tsx`: add the review card back (code below).
4. If Blood group and Marital status should stay on Personal Information, remove them from
   `IdentitySection.tsx` so they are not asked twice.

## App.tsx: the screen in the step switch

```tsx
      case STEP.identity:
        return (
          <IdentitySection
            value={data.identity}
            onChange={(v) => {
              updateField('identity', v);
              // Clear a format message as soon as that field changes.
              setErrors((prev) => {
                const changed = Object.keys(prev).filter(
                  (k) => k in v && v[k as keyof typeof v] !== data.identity[k as keyof typeof v],
                );
                if (changed.length === 0) return prev;
                const next = { ...prev };
                changed.forEach((k) => delete next[k]);
                return next;
              });
            }}
            errors={errors}
            india={india}
          />
        );
```

## ReviewSection.tsx: the review card

Also needs `import { maskId } from '../lib/region';`, `isBlankFamilyMember` from `../lib/api`, and:

```tsx
const familyMembers = data.identity.familyMembers.filter((m) => !isBlankFamilyMember(m));
const masked = (v: string) => (v ? maskId(v) : '—');
```

```tsx
      <div className="review-card">
        <h3 className="review-title">
          Identity, Documents &amp; Family <span className="badge badge-neutral">Optional</span>
        </h3>
        <div className="review-grid">
          {india && <Item label="PAN">{masked(identity.pan)}</Item>}
          {india && <Item label="Aadhaar">{masked(identity.aadhaar)}</Item>}
          {india && <Item label="UAN">{masked(identity.uan)}</Item>}
          {india && <Item label="Voter ID">{masked(identity.voterId)}</Item>}
          <Item label="Passport">{masked(identity.passportNumber)}</Item>
          <Item label="Passport expiry">{blank(identity.passportExpiry)}</Item>
          <Item label="Blood group">{blank(identity.bloodGroup)}</Item>
          <Item label="Marital status">{blank(identity.maritalStatus)}</Item>
          <Item label="Family members" full>
            {familyMembers.length === 0
              ? '—'
              : familyMembers
                  .map((m) => join([m.name, m.relationship && `(${withOther(m.relationship, m.relationshipOther)})`, m.occupation], ' ') || 'Not filled in')
                  .join('; ')}
          </Item>
        </div>
      </div>
```

## Checks (already in src/shared/applicationSchemas.ts)

```ts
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
```

## The full screen: src/components/IdentitySection.tsx

```tsx
import { useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Field, Input, Select } from './ui';
import {
  BLOOD_GROUP_OPTIONS,
  FamilyMember,
  IdentityInfo,
  MARITAL_STATUS_OPTIONS,
  RELATIONSHIP_OPTIONS,
  OTHER,
} from '../types';

type TextKey = Exclude<keyof IdentityInfo, 'familyMembers' | 'noFamilyMembers'>;

interface IdentitySectionProps {
  value: IdentityInfo;
  onChange: (value: IdentityInfo) => void;
  errors: Record<string, string>;
  /** India job: show PAN, Aadhaar, UAN and Voter ID. */
  india: boolean;
}

const MAX_FAMILY_MEMBERS = 10;

const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));

function newMember(): FamilyMember {
  return { id: crypto.randomUUID(), name: '', relationship: '', relationshipOther: '', dateOfBirth: '', occupation: '' };
}

function MemberEntry({
  member,
  index,
  onMemberChange,
  onRemove,
}: {
  member: FamilyMember;
  index: number;
  onMemberChange: (id: string, patch: Partial<FamilyMember>) => void;
  onRemove: (id: string) => void;
}) {
  const prefix = `family-${member.id}`;
  const set =
    (key: Exclude<keyof FamilyMember, 'id'>) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onMemberChange(member.id, { [key]: e.target.value });

  return (
    <div className="entry-card">
      <div className="entry-header">
        <div className="entry-title">
          Family member {index + 1}
          {member.relationship ? ` — ${member.relationship}` : ''}
        </div>
        <button type="button" className="btn-remove-entry" onClick={() => onRemove(member.id)} title="Remove family member">
          <Trash2 className="icon-sm" aria-hidden="true" />
          Remove
        </button>
      </div>
      <div className="entry-grid">
        <Field id={`${prefix}-name`} label="Name">
          <Input id={`${prefix}-name`} value={member.name} onChange={set('name')} maxLength={100} />
        </Field>
        <div className="field-stack">
          <Field id={`${prefix}-relationship`} label="Relationship">
            <Select
              id={`${prefix}-relationship`}
              value={member.relationship}
              onChange={(e) =>
                onMemberChange(member.id, {
                  relationship: e.target.value,
                  relationshipOther: e.target.value === OTHER ? member.relationshipOther : '',
                })
              }
              options={options(RELATIONSHIP_OPTIONS)}
            />
          </Field>
          {member.relationship === OTHER && (
            <Field id={`${prefix}-relationship-other`} label="Please specify the relationship" hint="e.g. Grandmother, Uncle">
              <Input
                id={`${prefix}-relationship-other`}
                value={member.relationshipOther}
                onChange={set('relationshipOther')}
                maxLength={100}
              />
            </Field>
          )}
        </div>
        <Field id={`${prefix}-dob`} label="Date of birth" hint="Optional">
          <Input id={`${prefix}-dob`} type="date" value={member.dateOfBirth} onChange={set('dateOfBirth')} />
        </Field>
        <Field id={`${prefix}-occupation`} label="Occupation" hint="Optional">
          <Input id={`${prefix}-occupation`} value={member.occupation} onChange={set('occupation')} maxLength={100} />
        </Field>
      </div>
    </div>
  );
}

/** Identity, documents and family. Everything here is optional. */
export function IdentitySection({ value, onChange, errors, india }: IdentitySectionProps) {
  const set = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...value, [key]: e.target.value });

  // ID numbers: no browser autofill or spell-check, and errors under the field.
  const id = (key: TextKey, inputId: string) => ({
    id: inputId,
    value: value[key],
    onChange: set(key),
    error: errors[key],
    autoComplete: 'off',
    spellCheck: false,
    'aria-invalid': errors[key] ? true : undefined,
  });

  // Show one empty family member by default, unless the applicant removed it.
  const needsFirstMember = !value.noFamilyMembers && value.familyMembers.length === 0;
  useEffect(() => {
    if (needsFirstMember) onChange({ ...value, familyMembers: [newMember()] });
    // Only when the list becomes empty without being cleared on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsFirstMember]);

  const addMember = () =>
    onChange({ ...value, familyMembers: [...value.familyMembers, newMember()], noFamilyMembers: false });
  const removeMember = (memberId: string) => {
    const rest = value.familyMembers.filter((m) => m.id !== memberId);
    onChange({ ...value, familyMembers: rest, noFamilyMembers: rest.length === 0 });
  };
  const changeMember = (memberId: string, patch: Partial<FamilyMember>) =>
    onChange({
      ...value,
      familyMembers: value.familyMembers.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
    });

  return (
    <>
      <section className="form-section">
        <div className="section-header">
          <h2 className="section-title">
            Identity &amp; Documents <span className="badge badge-neutral">Optional</span>
          </h2>
          <p className="section-subtitle">
            Every field on this page is optional. ID numbers are kept private and shown to the hiring team only in
            part (last 4 characters). You can also share them later if you receive an offer.
          </p>
        </div>

        <div className="form-grid">
          {india && (
            <Field id="id-pan" label="PAN (Permanent Account Number)" hint="e.g. ABCDE1234F">
              <Input {...id('pan', 'id-pan')} maxLength={10} />
            </Field>
          )}
          {india && (
            <Field id="id-aadhaar" label="Aadhaar number" hint="12 digits">
              <Input {...id('aadhaar', 'id-aadhaar')} inputMode="numeric" maxLength={14} />
            </Field>
          )}
          {india && (
            <Field id="id-uan" label="UAN (Universal Account Number, EPF)" hint="12 digits">
              <Input {...id('uan', 'id-uan')} inputMode="numeric" maxLength={12} />
            </Field>
          )}
          {india && (
            <Field id="id-voter" label="Voter ID (EPIC number)" hint="e.g. ABC1234567">
              <Input {...id('voterId', 'id-voter')} maxLength={10} />
            </Field>
          )}
          <Field id="id-passport" label="Passport number">
            <Input {...id('passportNumber', 'id-passport')} maxLength={12} />
          </Field>
          <Field id="id-passport-expiry" label="Passport expiry date">
            <Input
              id="id-passport-expiry"
              type="date"
              value={value.passportExpiry}
              onChange={set('passportExpiry')}
              error={errors.passportExpiry}
            />
          </Field>
        </div>

        <div className="section-divider" />
        <div className="section-header">
          <h3 className="section-title">Personal details</h3>
        </div>
        <div className="form-grid">
          <Field id="id-blood-group" label="Blood group">
            <Select
              id="id-blood-group"
              value={value.bloodGroup}
              onChange={set('bloodGroup')}
              options={options(BLOOD_GROUP_OPTIONS)}
            />
          </Field>
          <Field id="id-marital-status" label="Marital status">
            <Select
              id="id-marital-status"
              value={value.maritalStatus}
              onChange={set('maritalStatus')}
              options={options(MARITAL_STATUS_OPTIONS)}
            />
          </Field>
        </div>
      </section>

      <section className="form-section">
        <div className="section-header">
          <h2 className="section-title">
            Family Details <span className="badge badge-neutral">Optional</span>
          </h2>
          <p className="section-subtitle">Add the members of your family, if you wish.</p>
        </div>

        {value.familyMembers.length === 0 ? (
          <p className="empty-state">No family members added. Click "Add Family Member" to add one.</p>
        ) : (
          <div>
            {value.familyMembers.map((member, index) => (
              <MemberEntry
                key={member.id}
                member={member}
                index={index}
                onMemberChange={changeMember}
                onRemove={removeMember}
              />
            ))}
          </div>
        )}

        {value.familyMembers.length < MAX_FAMILY_MEMBERS && (
          <button type="button" className="btn-add-section" onClick={addMember}>
            <Plus className="icon-sm" aria-hidden="true" />
            Add Family Member
          </button>
        )}
      </section>
    </>
  );
}
```
