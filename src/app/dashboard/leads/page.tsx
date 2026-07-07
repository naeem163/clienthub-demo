import { listLeads, listContactOptions } from '@/lib/crm';
import { updateLeadStatus } from '@/app/actions/crm';
import { DashboardNav } from '@/components/DashboardNav';
import { LeadForm } from '@/components/crm/LeadForm';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Leads — ClientHub' };

const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'] as const;

function formatGBP(pence: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);
}

export default async function LeadsPage() {
  const [leads, contacts] = await Promise.all([listLeads(), listContactOptions()]);

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <DashboardNav />
        <h1 className="mb-6 text-2xl font-semibold">Leads</h1>

        <div className="mb-8 rounded-xl border border-border p-6">
          <h2 className="mb-4 font-medium">Add a lead</h2>
          <LeadForm contacts={contacts} />
        </div>

        <div className="rounded-xl border border-border">
          {leads.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No leads yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {leads.map((l) => (
                <li
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                >
                  <div>
                    <p className="font-medium">{l.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {[l.contact?.name, l.source, formatGBP(l.valuePence)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                      {l.status}
                    </span>
                    <form action={updateLeadStatus} className="flex items-center gap-1">
                      <input type="hidden" name="leadId" value={l.id} />
                      <select
                        name="status"
                        defaultValue={l.status}
                        className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <Button type="submit" size="xs" variant="outline">
                        Move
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
