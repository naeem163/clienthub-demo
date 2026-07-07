import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/db';
import type { Role } from '@prisma/client';

/**
 * Data Access Layer.
 *
 * Every business query MUST resolve its scope through `requireOrg()` (or a
 * helper built on it) so rows are bound to the caller's Organization. Never
 * query Contact / Lead / Job / Activity with an `organizationId` taken from
 * user input — always use the id returned here, which is proven by a
 * Membership row.
 */

export const verifySession = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) redirect('/auth/login');
  return { isAuth: true as const, userId: session.user.id };
});

export const getUser = cache(async () => {
  const { userId } = await verifySession();
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  });
});

/**
 * Gate for the agency console. Redirects non-super-admins to their own
 * dashboard so /admin is only ever reachable by agency staff.
 */
export const requireSuperAdmin = cache(async (): Promise<{ userId: string }> => {
  const { userId } = await verifySession();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isSuperAdmin: true },
  });
  if (!user?.isSuperAdmin) redirect('/dashboard');
  return { userId };
});

export type OrgContext = {
  userId: string;
  organizationId: string;
  role: Role;
};

/**
 * Resolve the caller's active organization + role.
 *
 * A user currently has one membership; when org switching lands this will read
 * an active-org cookie instead of the first membership. Redirects to onboarding
 * when the user belongs to no org yet.
 */
export const requireOrg = cache(async (): Promise<OrgContext> => {
  const { userId } = await verifySession();

  const membership = await prisma.membership.findFirst({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: { organizationId: true, role: true },
  });

  if (!membership) redirect('/onboarding');

  return {
    userId,
    organizationId: membership.organizationId,
    role: membership.role,
  };
});

const ROLE_RANK: Record<Role, number> = {
  AGENT: 1,
  ADMIN: 2,
  OWNER: 3,
};

/** Throw if the caller's role is below `minimum`. Use in mutating actions. */
export async function requireRole(minimum: Role): Promise<OrgContext> {
  const ctx = await requireOrg();
  if (ROLE_RANK[ctx.role] < ROLE_RANK[minimum]) {
    throw new Error('Forbidden: insufficient role');
  }
  return ctx;
}

/**
 * Append-only audit trail. Call after any create/update/delete of business
 * data. Failures are swallowed so auditing never breaks a user-facing action.
 */
export async function recordAudit(input: {
  organizationId: string;
  actorUserId?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        organizationId: input.organizationId,
        actorUserId: input.actorUserId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        metadata: input.metadata ? JSON.stringify(input.metadata) : undefined,
      },
    });
  } catch {
    // Auditing must never throw into the caller's happy path.
  }
}
