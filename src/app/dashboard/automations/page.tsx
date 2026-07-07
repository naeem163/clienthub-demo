import { listAutomations, recentRuns, listContactOptions } from '@/lib/crm';
import { toggleAutomation, simulateMissedCall } from '@/app/actions/crm';
import { DashboardNav } from '@/components/DashboardNav';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Automations — ClientHub' };

const RUN_BADGE: Record<string, string> = {
  SUCCESS: 'bg-emerald-500/10 text-emerald-600',
  SKIPPED: 'bg-muted text-muted-foreground',
  FAILED: 'bg-destructive/10 text-destructive',
};

function timeAgo(d: Date): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short' }).format(d);
}

export default async function AutomationsPage() {
  const [automations, runs, contacts] = await Promise.all([
    listAutomations(),
    recentRuns(15),
    listContactOptions(),
  ]);

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <DashboardNav />
        <h1 className="mb-1 text-2xl font-semibold">Automations</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Agents that draft, triage, and chase — firing on CRM events. Toggle any on or off.
        </p>

        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          {automations.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-xl border border-border p-4"
            >
              <div>
                <p className="font-medium">{a.name}</p>
                <p className="text-xs text-muted-foreground">{a._count.runs} runs</p>
              </div>
              <form action={toggleAutomation}>
                <input type="hidden" name="automationId" value={a.id} />
                <input type="hidden" name="enabled" value={a.enabled ? 'false' : 'true'} />
                <Button type="submit" size="sm" variant={a.enabled ? 'default' : 'outline'}>
                  {a.enabled ? 'On' : 'Off'}
                </Button>
              </form>
            </div>
          ))}
        </div>

        <div className="mb-8 rounded-xl border border-border p-6">
          <h2 className="mb-1 font-medium">Simulate a missed call</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Demo the missed-call-capture agent without a phone system.
          </p>
          <form action={simulateMissedCall} className="flex flex-wrap items-end gap-2">
            <select
              name="contactId"
              defaultValue=""
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">Unknown caller</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button type="submit" variant="secondary">
              Trigger missed call
            </Button>
          </form>
        </div>

        <div className="rounded-xl border border-border">
          <h2 className="border-b border-border px-6 py-3 font-medium">Recent runs</h2>
          {runs.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No runs yet — add a lead or simulate a missed call.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {runs.map((r) => (
                <li key={r.id} className="px-6 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{r.automation.name}</p>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${RUN_BADGE[r.status] ?? ''}`}
                      >
                        {r.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{timeAgo(r.createdAt)}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
                  {r.output && (
                    <p className="mt-2 rounded-md bg-muted px-3 py-2 text-sm italic">
                      “{r.output}”
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
