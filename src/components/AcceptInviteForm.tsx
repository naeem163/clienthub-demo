'use client';
import { useActionState } from 'react';
import { acceptInvite } from '@/app/actions/invite';
import { Button } from '@/components/ui/button';

const input = 'w-full rounded-md border border-border bg-background px-3 py-2 text-sm';

export function AcceptInviteForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(acceptInvite, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">Email</label>
        <input className={`${input} opacity-70`} value={email} disabled />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Your name
        </label>
        <input id="name" name="name" className={input} placeholder="Jane Doe" required />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Choose a password
        </label>
        <input id="password" name="password" type="password" className={input} required />
        {state?.errors?.password && (
          <p className="text-sm text-destructive">{state.errors.password[0]}</p>
        )}
      </div>

      {state?.message && <p className="text-sm text-destructive">{state.message}</p>}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? 'Setting up…' : 'Claim my account'}
      </Button>
    </form>
  );
}
