import { requireSuperAdmin } from '@/lib/dal';
import { prisma } from '@/lib/db';
import { CreateClientForm } from '@/components/admin/CreateClientForm';

export const metadata = { title: 'Agency console — ClientHub' };

export default async function AdminPage() {
  await requireSuperAdmin();

  const orgs = await prisma.organization.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      industry: true,
      _count: { select: { memberships: true, leads: true, jobs: true } },
      invitations: {
        where: { acceptedAt: null },
        select: { token: true, email: true, expiresAt: true },
      },
    },
  });

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-2xl font-semibold">Agency console</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Create client workspaces, apply their industry automations, and invite the owner.
        </p>

        <div className="mb-8 rounded-xl border border-border p-6">
          <h2 className="mb-4 font-medium">Onboard a new client</h2>
          <CreateClientForm />
        </div>

        <h2 className="mb-3 font-medium">Client workspaces ({orgs.length})</h2>
        <div className="rounded-xl border border-border">
          <ul className="divide-y divide-border">
            {orgs.map((o) => (
              <li key={o.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{o.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {o.industry} · {o._count.memberships} users · {o._count.leads} leads ·{' '}
                      {o._count.jobs} jobs
                    </p>
                  </div>
                  <a
                    href={`/book/${o.slug}`}
                    className="text-xs text-primary underline-offset-4 hover:underline"
                  >
                    /book/{o.slug}
                  </a>
                </div>
                {o.invitations.length > 0 && (
                  <div className="mt-2 rounded-md bg-muted/50 px-3 py-2 text-xs">
                    Pending invite for {o.invitations[0].email} — link:{' '}
                    <span className="font-mono">/invite/{o.invitations[0].token}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
