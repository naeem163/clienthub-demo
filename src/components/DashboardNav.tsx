import Link from 'next/link';

const LINKS = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/leads', label: 'Leads' },
  { href: '/dashboard/contacts', label: 'Contacts' },
  { href: '/dashboard/jobs', label: 'Jobs' },
  { href: '/dashboard/automations', label: 'Automations' },
];

export function DashboardNav() {
  return (
    <nav className="mb-8 flex gap-1 border-b border-border pb-3">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
