'use client';
import { useActionState, useRef, useEffect } from 'react';
import { createJob } from '@/app/actions/crm';
import { Button } from '@/components/ui/button';

const input = 'rounded-md border border-border bg-background px-3 py-2 text-sm';
const STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;

type ContactOption = { id: string; name: string };

export function JobForm({ contacts }: { contacts: ContactOption[] }) {
  const [state, action, pending] = useActionState(createJob, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.errors && !state.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input id="title" name="title" className={input} placeholder="Implant fitting" required />
        {state?.errors?.title && (
          <p className="text-sm text-destructive">{state.errors.title[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contactId" className="text-sm font-medium">
          Contact
        </label>
        <select id="contactId" name="contactId" className={input} defaultValue="">
          <option value="">— none —</option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="scheduledAt" className="text-sm font-medium">
          Scheduled
        </label>
        <input id="scheduledAt" name="scheduledAt" type="datetime-local" className={input} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="status" className="text-sm font-medium">
          Status
        </label>
        <select id="status" name="status" className={input} defaultValue="SCHEDULED">
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="valuePounds" className="text-sm font-medium">
          Value (£)
        </label>
        <input
          id="valuePounds"
          name="valuePounds"
          type="number"
          min="0"
          step="0.01"
          className={input}
          placeholder="0"
        />
        {state?.errors?.valuePounds && (
          <p className="text-sm text-destructive">{state.errors.valuePounds[0]}</p>
        )}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Booking…' : 'Book job'}
        </Button>
      </div>
    </form>
  );
}
