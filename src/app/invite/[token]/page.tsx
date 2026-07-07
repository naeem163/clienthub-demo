import { prisma } from '@/lib/db';
import { AcceptInviteForm } from '@/components/AcceptInviteForm';

export const metadata = { title: 'Accept your invite — ClientHub' };

type Props = { params: Promise<{ token: string }> };

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const invite = await prisma.invitation.findUnique({
    where: { token },
    include: { organization: { select: { name: true } } },
  });

  const invalid = !invite || invite.acceptedAt || invite.expiresAt < new Date();

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <div className="w-full max-w-md">
        {invalid ? (
          <div className="rounded-2xl border border-border bg-background p-6 text-center">
            <h1 className="text-xl font-semibold">Invite unavailable</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This invite link is invalid, already used, or expired. Ask your provider to resend it.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-semibold">Join {invite.organization.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Set your password to access your automation dashboard.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
              <AcceptInviteForm token={token} email={invite.email} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
