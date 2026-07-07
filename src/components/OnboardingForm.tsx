'use client';
import { useActionState } from 'react';
import { createOrganization } from '@/app/actions/org';
import { Button } from '@/components/ui/button';

const INDUSTRIES = [
  { value: 'GENERIC', label: 'General / Other' },
  { value: 'DENTAL', label: 'Dental / Healthcare clinic' },
  { value: 'TRADES', label: 'Trades / Home services' },
  { value: 'RECRUITMENT', label: 'Recruitment agency' },
] as const;

export default function OnboardingForm() {
  const [state, action, pending] = useActionState(createOrganization, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="organizationName" className="text-sm font-medium">
          Business name
        </label>
        <input
          id="organizationName"
          name="organizationName"
          type="text"
          placeholder="Acme Dental Practice"
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          required
        />
        {state?.errors?.organizationName && (
          <p className="text-sm text-destructive">{state.errors.organizationName[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="industry" className="text-sm font-medium">
          Industry
        </label>
        <select
          id="industry"
          name="industry"
          defaultValue="GENERIC"
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          {INDUSTRIES.map((i) => (
            <option key={i.value} value={i.value}>
              {i.label}
            </option>
          ))}
        </select>
        {state?.errors?.industry && (
          <p className="text-sm text-destructive">{state.errors.industry[0]}</p>
        )}
      </div>

      {state?.message && <p className="text-sm text-destructive">{state.message}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? 'Creating…' : 'Create workspace'}
      </Button>
    </form>
  );
}
