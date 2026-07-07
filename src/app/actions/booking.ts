'use server';
import { prisma } from '@/lib/db';
import { recordAudit } from '@/lib/dal';
import { dispatch } from '@/lib/automations/engine';
import { PublicBookingSchema } from '@/lib/definitions';
import type { CrmFormState } from '@/lib/definitions';

/**
 * Public, unauthenticated booking from an org's /book/[slug] page.
 *
 * There is no session here, so tenancy is derived solely from the slug in the
 * form — we look up the org, and every row we create is stamped with that
 * org's id. Nothing from the request can reference another org.
 */
export async function submitBooking(
  _state: CrmFormState,
  formData: FormData,
): Promise<CrmFormState> {
  const parsed = PublicBookingSchema.safeParse({
    slug: formData.get('slug'),
    name: formData.get('name'),
    email: formData.get('email') ?? '',
    phone: formData.get('phone') ?? '',
    service: formData.get('service'),
    preferredAt: formData.get('preferredAt') ?? '',
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { slug, name, email, phone, service, preferredAt } = parsed.data;

  const org = await prisma.organization.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!org) return { message: 'This booking link is no longer active.' };
  const organizationId = org.id;

  // Reuse an existing contact (matched by email or phone) or create a new one.
  const existing =
    email || phone
      ? await prisma.contact.findFirst({
          where: {
            organizationId,
            OR: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
          },
        })
      : null;

  const contact =
    existing ??
    (await prisma.contact.create({
      data: { organizationId, name, email: email || null, phone: phone || null },
    }));

  const when = preferredAt ? new Date(preferredAt) : null;
  const job = await prisma.job.create({
    data: {
      organizationId,
      contactId: contact.id,
      title: service,
      status: 'SCHEDULED',
      scheduledAt: when && !Number.isNaN(when.getTime()) ? when : null,
    },
  });

  await prisma.activity.create({
    data: {
      organizationId,
      contactId: contact.id,
      jobId: job.id,
      type: 'SYSTEM',
      body: `Website booking received: ${service}`,
    },
  });
  await recordAudit({
    organizationId,
    action: 'booking.received',
    entity: 'Job',
    entityId: job.id,
    metadata: { via: 'public-booking', service },
  });

  await dispatch({
    organizationId,
    event: 'BOOKING_RECEIVED',
    contact: { id: contact.id, name: contact.name, email: contact.email, phone: contact.phone },
    job: { id: job.id, title: job.title, status: job.status },
  });

  return {};
}
