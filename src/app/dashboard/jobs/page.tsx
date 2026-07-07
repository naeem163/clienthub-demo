import { listJobs, listContactOptions } from '@/lib/crm';
import { updateJobStatus } from '@/app/actions/crm';
import { DashboardNav } from '@/components/DashboardNav';
import { JobForm } from '@/components/crm/JobForm';
import { Button } from '@/components/ui/button';

const JOB_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;

export const metadata = { title: 'Jobs — ClientHub' };

function formatGBP(pence: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);
}

function formatWhen(d: Date | null): string {
  if (!d) return 'Unscheduled';
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export default async function JobsPage() {
  const [jobs, contacts] = await Promise.all([listJobs(), listContactOptions()]);

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <DashboardNav />
        <h1 className="mb-6 text-2xl font-semibold">Jobs</h1>

        <div className="mb-8 rounded-xl border border-border p-6">
          <h2 className="mb-4 font-medium">Book a job</h2>
          <JobForm contacts={contacts} />
        </div>

        <div className="rounded-xl border border-border">
          {jobs.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No jobs yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {jobs.map((j) => (
                <li
                  key={j.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                >
                  <div>
                    <p className="font-medium">{j.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {[j.contact?.name, formatWhen(j.scheduledAt), formatGBP(j.valuePence)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                      {j.status}
                    </span>
                    <form action={updateJobStatus} className="flex items-center gap-1">
                      <input type="hidden" name="jobId" value={j.id} />
                      <select
                        name="status"
                        defaultValue={j.status}
                        className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                      >
                        {JOB_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <Button type="submit" size="xs" variant="outline">
                        Update
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
