import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/dal';
import { prisma } from '@/lib/db';
import OnboardingForm from '@/components/OnboardingForm';

export const metadata = { title: 'Set up your workspace — ClientHub' };

export default async function OnboardingPage() {
  const { userId } = await verifySession();

  // Already in an org? Skip onboarding.
  const membership = await prisma.membership.findFirst({ where: { userId } });
  if (membership) redirect('/dashboard');

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Set up your workspace</h1>
          <p className="text-sm text-muted-foreground">
            Create the organisation that will hold your clients, leads, and automations.
          </p>
        </div>
        <OnboardingForm />
      </div>
    </main>
  );
}
