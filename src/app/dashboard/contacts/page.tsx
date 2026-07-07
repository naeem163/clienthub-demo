import { listContacts } from '@/lib/crm';
import { DashboardNav } from '@/components/DashboardNav';
import { ContactForm } from '@/components/crm/ContactForm';

export const metadata = { title: 'Contacts — ClientHub' };

export default async function ContactsPage() {
  const contacts = await listContacts();

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <DashboardNav />
        <h1 className="mb-6 text-2xl font-semibold">Contacts</h1>

        <div className="mb-8 rounded-xl border border-border p-6">
          <h2 className="mb-4 font-medium">Add a contact</h2>
          <ContactForm />
        </div>

        <div className="rounded-xl border border-border">
          {contacts.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No contacts yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {contacts.map((c) => (
                <li key={c.id} className="flex items-center justify-between px-6 py-3">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {[c.email, c.phone].filter(Boolean).join(' · ') || '—'}
                    </p>
                  </div>
                  {c.notes && <p className="text-sm text-muted-foreground">{c.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
