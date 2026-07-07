'use server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole, recordAudit } from '@/lib/dal';
import { dispatch } from '@/lib/automations/engine';
import {
  ContactSchema,
  LeadSchema,
  JobSchema,
  LeadStatusSchema,
  JobStatusSchema,
} from '@/lib/definitions';
import type { CrmFormState } from '@/lib/definitions';

/**
 * All CRM mutations resolve the caller's org via `requireRole` (AGENT+) and
 * write only within that organizationId. A user-supplied `contactId` is
 * re-checked against the same org before it is linked, so cross-tenant ids
 * cannot leak in.
 */

/** Verify a contactId belongs to the caller's org; return it or null. */
async function safeContactId(
  organizationId: string,
  contactId: string | undefined,
): Promise<string | null> {
  if (!contactId) return null;
  const owned = await prisma.contact.findFirst({
    where: { id: contactId, organizationId },
    select: { id: true },
  });
  return owned?.id ?? null;
}

/** Load the contact shape the automation engine expects, scoped to the org. */
async function contactContext(organizationId: string, contactId: string | null) {
  if (!contactId) return null;
  return prisma.contact.findFirst({
    where: { id: contactId, organizationId },
    select: { id: true, name: true, email: true, phone: true },
  });
}

export async function createContact(
  _state: CrmFormState,
  formData: FormData,
): Promise<CrmFormState> {
  const { organizationId, userId } = await requireRole('AGENT');

  const parsed = ContactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email') ?? '',
    phone: formData.get('phone') ?? '',
    notes: formData.get('notes') ?? '',
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { name, email, phone, notes } = parsed.data;
  const contact = await prisma.contact.create({
    data: {
      organizationId,
      name,
      email: email || null,
      phone: phone || null,
      notes: notes || null,
    },
  });

  await prisma.activity.create({
    data: {
      organizationId,
      contactId: contact.id,
      type: 'NOTE',
      body: `Contact added: ${name}`,
    },
  });
  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'contact.created',
    entity: 'Contact',
    entityId: contact.id,
  });

  revalidatePath('/dashboard/contacts');
  revalidatePath('/dashboard');
  return {};
}

export async function createLead(_state: CrmFormState, formData: FormData): Promise<CrmFormState> {
  const { organizationId, userId } = await requireRole('AGENT');

  const parsed = LeadSchema.safeParse({
    title: formData.get('title'),
    contactId: formData.get('contactId') ?? '',
    source: formData.get('source') ?? '',
    status: formData.get('status') ?? 'NEW',
    valuePounds: formData.get('valuePounds') ?? '',
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { title, contactId, source, status, valuePounds } = parsed.data;
  const lead = await prisma.lead.create({
    data: {
      organizationId,
      contactId: await safeContactId(organizationId, contactId),
      title,
      source: source || null,
      status,
      valuePence: valuePounds,
    },
  });

  await prisma.activity.create({
    data: { organizationId, leadId: lead.id, type: 'NOTE', body: `Lead created: ${title}` },
  });
  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'lead.created',
    entity: 'Lead',
    entityId: lead.id,
  });

  await dispatch({
    organizationId,
    event: 'LEAD_CREATED',
    contact: await contactContext(organizationId, lead.contactId),
    lead: { id: lead.id, title: lead.title, status: lead.status, valuePence: lead.valuePence },
  });

  revalidatePath('/dashboard/leads');
  revalidatePath('/dashboard');
  return {};
}

export async function createJob(_state: CrmFormState, formData: FormData): Promise<CrmFormState> {
  const { organizationId, userId } = await requireRole('AGENT');

  const parsed = JobSchema.safeParse({
    title: formData.get('title'),
    contactId: formData.get('contactId') ?? '',
    status: formData.get('status') ?? 'SCHEDULED',
    scheduledAt: formData.get('scheduledAt') ?? '',
    valuePounds: formData.get('valuePounds') ?? '',
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { title, contactId, status, scheduledAt, valuePounds } = parsed.data;
  const parsedDate = scheduledAt ? new Date(scheduledAt) : null;
  const job = await prisma.job.create({
    data: {
      organizationId,
      contactId: await safeContactId(organizationId, contactId),
      title,
      status,
      scheduledAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null,
      valuePence: valuePounds,
    },
  });

  await prisma.activity.create({
    data: { organizationId, jobId: job.id, type: 'NOTE', body: `Job booked: ${title}` },
  });
  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'job.created',
    entity: 'Job',
    entityId: job.id,
  });

  await dispatch({
    organizationId,
    // A job booked straight as NO_SHOW triggers recovery; otherwise a reminder.
    event: job.status === 'NO_SHOW' ? 'JOB_NO_SHOW' : 'JOB_CREATED',
    contact: await contactContext(organizationId, job.contactId),
    job: { id: job.id, title: job.title, status: job.status },
  });

  revalidatePath('/dashboard/jobs');
  revalidatePath('/dashboard');
  return {};
}

/** Change a job's status; a move to COMPLETED / NO_SHOW fires its automation. */
export async function updateJobStatus(formData: FormData): Promise<void> {
  const { organizationId, userId } = await requireRole('AGENT');

  const parsed = JobStatusSchema.safeParse({
    jobId: formData.get('jobId'),
    status: formData.get('status'),
  });
  if (!parsed.success) return;

  const { jobId, status } = parsed.data;
  const result = await prisma.job.updateMany({
    where: { id: jobId, organizationId },
    data: { status },
  });
  if (result.count === 0) return;

  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'job.status_changed',
    entity: 'Job',
    entityId: jobId,
    metadata: { status },
  });

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId },
    select: { id: true, title: true, status: true, contactId: true },
  });
  if (job && (status === 'COMPLETED' || status === 'NO_SHOW')) {
    await dispatch({
      organizationId,
      event: status === 'COMPLETED' ? 'JOB_COMPLETED' : 'JOB_NO_SHOW',
      contact: await contactContext(organizationId, job.contactId),
      job: { id: job.id, title: job.title, status: job.status },
    });
  }

  revalidatePath('/dashboard/jobs');
  revalidatePath('/dashboard');
}

/** Enable/disable an automation for the caller's org (ADMIN+). */
export async function toggleAutomation(formData: FormData): Promise<void> {
  const { organizationId, userId } = await requireRole('ADMIN');
  const automationId = String(formData.get('automationId') ?? '');
  const enabled = formData.get('enabled') === 'true';

  const result = await prisma.automation.updateMany({
    where: { id: automationId, organizationId },
    data: { enabled },
  });
  if (result.count === 0) return;

  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'automation.toggled',
    entity: 'Automation',
    entityId: automationId,
    metadata: { enabled },
  });

  revalidatePath('/dashboard/automations');
}

/**
 * Demo helper: simulate an inbound missed call so pitches can show the
 * missed-call-capture automation firing without a real phone system.
 */
export async function simulateMissedCall(formData: FormData): Promise<void> {
  const { organizationId } = await requireRole('AGENT');
  const contactId = await safeContactId(organizationId, String(formData.get('contactId') ?? ''));

  await dispatch({
    organizationId,
    event: 'MISSED_CALL',
    contact: await contactContext(organizationId, contactId),
  });

  revalidatePath('/dashboard/automations');
  revalidatePath('/dashboard');
}

/** Advance a lead through the pipeline; ownership enforced by org-scoped update. */
export async function updateLeadStatus(formData: FormData): Promise<void> {
  const { organizationId, userId } = await requireRole('AGENT');

  const parsed = LeadStatusSchema.safeParse({
    leadId: formData.get('leadId'),
    status: formData.get('status'),
  });
  if (!parsed.success) return;

  const { leadId, status } = parsed.data;
  // updateMany with organizationId in the filter = tenant-safe, no throw on miss.
  const result = await prisma.lead.updateMany({
    where: { id: leadId, organizationId },
    data: { status },
  });
  if (result.count === 0) return;

  await prisma.activity.create({
    data: { organizationId, leadId, type: 'SYSTEM', body: `Lead moved to ${status}` },
  });
  await recordAudit({
    organizationId,
    actorUserId: userId,
    action: 'lead.status_changed',
    entity: 'Lead',
    entityId: leadId,
    metadata: { status },
  });

  const lead = await prisma.lead.findFirst({
    where: { id: leadId, organizationId },
    select: { id: true, title: true, status: true, valuePence: true, contactId: true },
  });
  if (lead) {
    await dispatch({
      organizationId,
      event: 'LEAD_STATUS_CHANGED',
      contact: await contactContext(organizationId, lead.contactId),
      lead: { id: lead.id, title: lead.title, status: lead.status, valuePence: lead.valuePence },
    });
  }

  revalidatePath('/dashboard/leads');
  revalidatePath('/dashboard');
}
