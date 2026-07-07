'use client';
import { useActionState, useRef, useEffect } from 'react';
import { createLead } from '@/app/actions/crm';
import { Button } from '@/components/ui/button';

const input = 'rounded-md border border-border bg-background px-3 py-2 text-sm';
const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'] as const;

type ContactOption = { id: string; name: string };

export function LeadForm({ contacts }: { contacts: ContactOption[] }) {
  const [state, action, pending] = useActionState(createLead, undefined);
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
        <input
          id="title"
          name="title"
          className={input}
          placeholder="Invisalign consultation"
          required
        />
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
        <label htmlFor="source" className="text-sm font-medium">
          Source
        </label>
        <input id="source" name="source" className={input} placeholder="Website form" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="status" className="text-sm font-medium">
          Status
        </label>
        <select id="status" name="status" className={input} defaultValue="NEW">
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
          {pending ? 'Adding…' : 'Add lead'}
        </Button>
      </div>
    </form>
  );
}
