'use server';
import { hashSync } from 'bcryptjs';
import { AuthError } from 'next-auth';
import { signIn } from '@/auth';
import { prisma } from '@/lib/db';
import { recordAudit } from '@/lib/dal';
import { AcceptInviteSchema } from '@/lib/definitions';
import type { AcceptInviteState } from '@/lib/definitions';

/**
 * Accept a client invite: create (or attach) the user, make them a member of
 * the invited org with the invited role, mark the invite used, then sign in.
 * Validates the token and its expiry before doing anything.
 */
export async function acceptInvite(
  _state: AcceptInviteState,
  formData: FormData,
): Promise<AcceptInviteState> {
  const parsed = AcceptInviteSchema.safeParse({
    token: formData.get('token'),
    name: formData.get('name'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { token, name, password } = parsed.data;

  const invite = await prisma.invitation.findUnique({ where: { token } });
  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
    return { message: 'This invite is invalid or has expired.' };
  }

  const email = invite.email;

  // If an account already exists for this email, DO NOT reset its password from
  // an invite link — that would be an account-takeover vector. Only create+set
  // a password for a brand-new user; existing users just gain the membership.
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.password) {
    return {
      message:
        'An account with this email already exists. Please log in instead, then open your invite.',
    };
  }

  const user = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: { name, password: hashSync(password, 10) },
      })
    : await prisma.user.create({
        data: { email, name, password: hashSync(password, 10) },
      });

  // Attach membership (idempotent on the unique [userId, organizationId]).
  await prisma.membership.upsert({
    where: {
      userId_organizationId: { userId: user.id, organizationId: invite.organizationId },
    },
    update: { role: invite.role },
    create: { userId: user.id, organizationId: invite.organizationId, role: invite.role },
  });

  await prisma.invitation.update({
    where: { id: invite.id },
    data: { acceptedAt: new Date() },
  });

  await recordAudit({
    organizationId: invite.organizationId,
    actorUserId: user.id,
    action: 'invite.accepted',
    entity: 'Membership',
    metadata: { email, role: invite.role },
  });

  try {
    await signIn('credentials', { email, password, redirectTo: '/dashboard' });
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: 'Account set up — please log in.' };
    }
    throw error;
  }
  return {};
}
