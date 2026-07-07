import 'server-only';
import { prisma } from '@/lib/db';
import { requireOrg } from '@/lib/dal';

/**
 * Tenant-safe read helpers. Each one resolves the caller's org first, then
 * filters every query by that organizationId — callers never pass it in.
 */

export async function listContacts() {
  const { organizationId } = await requireOrg();
  return prisma.contact.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
  });
}

/** Lightweight contact list for form dropdowns. */
export async function listContactOptions() {
  const { organizationId } = await requireOrg();
  return prisma.contact.findMany({
    where: { organizationId },
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });
}

export async function listLeads() {
  const { organizationId } = await requireOrg();
  return prisma.lead.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
    include: { contact: { select: { name: true } } },
  });
}

export async function listJobs() {
  const { organizationId } = await requireOrg();
  return prisma.job.findMany({
    where: { organizationId },
    orderBy: { scheduledAt: 'asc' },
    include: { contact: { select: { name: true } } },
  });
}

export async function recentActivity(limit = 20) {
  const { organizationId } = await requireOrg();
  return prisma.activity.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function listAutomations() {
  const { organizationId } = await requireOrg();
  return prisma.automation.findMany({
    where: { organizationId },
    orderBy: { name: 'asc' },
    include: { _count: { select: { runs: true } } },
  });
}

export async function recentRuns(limit = 20) {
  const { organizationId } = await requireOrg();
  return prisma.automationRun.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { automation: { select: { name: true } } },
  });
}

/** Headline dashboard metrics, all scoped to the caller's org. */
export async function dashboardStats() {
  const { organizationId } = await requireOrg();
  const [openLeads, upcomingJobs, wonValue] = await Promise.all([
    prisma.lead.count({
      where: { organizationId, status: { in: ['NEW', 'CONTACTED', 'QUALIFIED'] } },
    }),
    prisma.job.count({
      where: { organizationId, status: 'SCHEDULED' },
    }),
    prisma.lead.aggregate({
      where: { organizationId, status: 'WON' },
      _sum: { valuePence: true },
    }),
  ]);

  return {
    openLeads,
    upcomingJobs,
    wonValuePence: wonValue._sum.valuePence ?? 0,
  };
}
