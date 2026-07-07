import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { presetFor } from '@/lib/industries';
import { BookingForm } from '@/components/BookingForm';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const org = await prisma.organization.findUnique({
    where: { slug },
    select: { name: true },
  });
  return { title: org ? `Book with ${org.name}` : 'Book' };
}

export default async function PublicBookingPage({ params }: Props) {
  const { slug } = await params;
  const org = await prisma.organization.findUnique({
    where: { slug },
    select: { name: true, industry: true },
  });
  if (!org) notFound();

  const preset = presetFor(org.industry);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <div className="w-full max-w-lg">
        <div className="mb-6 text-center">
          <p className="text-sm font-medium text-muted-foreground">{org.name}</p>
          <h1 className="mt-1 text-2xl font-semibold">{preset.booking.headline}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{preset.booking.subhead}</p>
        </div>

        <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
          <BookingForm
            slug={slug}
            serviceNoun={preset.booking.serviceNoun}
            services={preset.booking.services}
          />
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Powered by ClientHub · your details are kept private
        </p>
      </div>
    </main>
  );
}
