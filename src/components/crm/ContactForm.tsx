'use client';
import { useActionState, useRef, useEffect } from 'react';
import { createContact } from '@/app/actions/crm';
import { Button } from '@/components/ui/button';

const input = 'rounded-md border border-border bg-background px-3 py-2 text-sm';

export function ContactForm() {
  const [state, action, pending] = useActionState(createContact, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the form after a successful create (empty state, no errors).
  useEffect(() => {
    if (state && !state.errors && !state.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input id="name" name="name" className={input} placeholder="Jane Doe" required />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" className={input} placeholder="jane@…" />
        {state?.errors?.email && (
          <p className="text-sm text-destructive">{state.errors.email[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone" className="text-sm font-medium">
          Phone
        </label>
        <input id="phone" name="phone" className={input} placeholder="07700 900000" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="notes" className="text-sm font-medium">
          Notes
        </label>
        <input id="notes" name="notes" className={input} placeholder="Optional" />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Add contact'}
        </Button>
      </div>
    </form>
  );
}
