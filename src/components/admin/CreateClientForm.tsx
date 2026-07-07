'use client';
import { useActionState } from 'react';
import { createClient } from '@/app/actions/admin';
import { Button } from '@/components/ui/button';

const input = 'w-full rounded-md border border-border bg-background px-3 py-2 text-sm';
const INDUSTRIES = [
  { value: 'GENERIC', label: 'General / Other' },
  { value: 'DENTAL', label: 'Dental / Healthcare' },
  { value: 'TRADES', label: 'Trades / Home services' },
  { value: 'RECRUITMENT', label: 'Recruitment' },
] as const;

export function CreateClientForm() {
  const [state, action, pending] = useActionState(createClient, undefined);

  // On success the action returns an invite token — show a copyable link.
  if (state?.inviteToken) {
    const link = `/invite/${state.inviteToken}`;
    return (
      <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4">
        <p className="text-sm font-medium text-emerald-700">Client workspace created ✅</p>
        <p className="mt-1 text-sm">Send the owner this invite link to claim their account:</p>
        <p className="mt-2 rounded bg-background px-3 py-2 font-mono text-sm break-all">{link}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Booking page is live at <span className="font-mono">/book/{state.slug}</span>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Business name
        </label>
        <input id="name" name="name" className={input} placeholder="Acme Plumbing" required />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="industry" className="text-sm font-medium">
          Industry
        </label>
        <select id="industry" name="industry" className={input} defaultValue="GENERIC">
          {INDUSTRIES.map((i) => (
            <option key={i.value} value={i.value}>
              {i.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="ownerEmail" className="text-sm font-medium">
          Owner email
        </label>
        <input
          id="ownerEmail"
          name="ownerEmail"
          type="email"
          className={input}
          placeholder="owner@acmeplumbing.co.uk"
          required
        />
        {state?.errors?.ownerEmail && (
          <p className="text-sm text-destructive">{state.errors.ownerEmail[0]}</p>
        )}
      </div>
      {state?.message && <p className="text-sm text-destructive sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Creating…' : 'Create client + invite'}
        </Button>
      </div>
    </form>
  );
}
