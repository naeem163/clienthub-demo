'use client';
import { useActionState } from 'react';
import { submitBooking } from '@/app/actions/booking';
import { Button } from '@/components/ui/button';

const input = 'w-full rounded-md border border-border bg-background px-3 py-2 text-sm';

type Props = {
  slug: string;
  serviceNoun: string;
  services: string[];
};

export function BookingForm({ slug, serviceNoun, services }: Props) {
  const [state, action, pending] = useActionState(submitBooking, undefined);

  // Success = action returned an empty object (no errors, no message).
  if (state && !state.errors && !state.message) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-lg font-medium text-emerald-700">You’re booked in! ✅</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We’ve sent a confirmation and will remind you before your {serviceNoun}.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="slug" value={slug} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Your name
        </label>
        <input id="name" name="name" className={input} placeholder="Jane Doe" required />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
            Mobile
          </label>
          <input id="phone" name="phone" className={input} placeholder="07700 900000" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="service" className="text-sm font-medium">
          What do you need?
        </label>
        <select id="service" name="service" className={input} defaultValue="" required>
          <option value="" disabled>
            Choose a service…
          </option>
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {state?.errors?.service && (
          <p className="text-sm text-destructive">{state.errors.service[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="preferredAt" className="text-sm font-medium">
          Preferred date & time
        </label>
        <input id="preferredAt" name="preferredAt" type="datetime-local" className={input} />
      </div>

      {state?.message && <p className="text-sm text-destructive">{state.message}</p>}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? 'Booking…' : 'Confirm booking'}
      </Button>
    </form>
  );
}
