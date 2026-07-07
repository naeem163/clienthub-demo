import { getUser, requireOrg } from '@/lib/dal';
import { dashboardStats, recentActivity } from '@/lib/crm';
import { prisma } from '@/lib/db';
import { logout } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { DashboardNav } from '@/components/DashboardNav';

export const metadata = { title: 'Dashboard — ClientHub' };

function formatGBP(pence: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);
}

export default async function DashboardPage() {
  const [user, ctx] = await Promise.all([getUser(), requireOrg()]);
  const [org, stats, activity, me] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: ctx.organizationId },
      select: { name: true, industry: true, slug: true },
    }),
    dashboardStats(),
    recentActivity(8),
    prisma.user.findUnique({ where: { id: ctx.userId }, select: { isSuperAdmin: true } }),
  ]);

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <DashboardNav />
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{org?.name}</h1>
            <p className="text-sm text-muted-foreground">
              {user?.email} · {ctx.role} · {org?.industry}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {me?.isSuperAdmin && (
              <a
                href="/admin"
                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
              >
                Agency console
              </a>
            )}
            <form action={logout}>
              <Button variant="outline" type="submit">
                Log out
              </Button>
            </form>
          </div>
        </div>

        {org?.slug && (
          <div className="mb-8 rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-sm font-medium">Your public booking link</p>
            <p className="mt-1 font-mono text-sm text-muted-foreground">/book/{org.slug}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Share this on your website or Google profile — bookings land here automatically.
            </p>
          </div>
        )}

        <div className="mb-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-border p-6">
            <h2 className="mb-1 text-sm font-medium text-muted-foreground">Open leads</h2>
            <p className="text-3xl font-semibold">{stats.openLeads}</p>
          </div>
          <div className="rounded-xl border border-border p-6">
            <h2 className="mb-1 text-sm font-medium text-muted-foreground">Upcoming jobs</h2>
            <p className="text-3xl font-semibold">{stats.upcomingJobs}</p>
          </div>
          <div className="rounded-xl border border-border p-6">
            <h2 className="mb-1 text-sm font-medium text-muted-foreground">Won value</h2>
            <p className="text-3xl font-semibold">{formatGBP(stats.wonValuePence)}</p>
          </div>
        </div>

        <div className="rounded-xl border border-border p-6">
          <h2 className="mb-3 font-medium">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No activity yet — add contacts and leads to get started.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {activity.map((a) => (
                <li key={a.id} className="flex gap-3 text-sm">
                  <span className="font-mono text-xs text-muted-foreground">{a.type}</span>
                  <span>{a.body}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
