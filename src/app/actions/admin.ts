'use server';
import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireSuperAdmin, recordAudit } from '@/lib/dal';
import { provisionAutomations } from '@/lib/automations/provision';
import { CreateClientSchema } from '@/lib/definitions';
import type { CreateClientState } from '@/lib/definitions';

async function uniqueSlug(name: string): Promise<string> {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'client';
  let slug = base;
  let n = 1;
  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

/**
 * Agency action: create a client's org (with its industry preset applied) and
 * issue an invite the client uses to claim ownership. Super-admin only.
 */
export async function createClient(
  _state: CreateClientState,
  formData: FormData,
): Promise<CreateClientState> {
  const { userId } = await requireSuperAdmin();

  const parsed = CreateClientSchema.safeParse({
    name: formData.get('name'),
    industry: formData.get('industry') ?? 'GENERIC',
    ownerEmail: formData.get('ownerEmail'),
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { name, industry, ownerEmail } = parsed.data;
  const slug = await uniqueSlug(name);

  const org = await prisma.organization.create({
    data: { name, slug, industry },
  });

  // Enable the automations this industry preset wants.
  await provisionAutomations(org.id, industry);

  const token = randomBytes(24).toString('hex');
  await prisma.invitation.create({
    data: {
      organizationId: org.id,
      email: ownerEmail,
      role: 'OWNER',
      token,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  await recordAudit({
    organizationId: org.id,
    actorUserId: userId,
    action: 'client.created',
    entity: 'Organization',
    entityId: org.id,
    metadata: { industry, ownerEmail },
  });

  revalidatePath('/admin');
  // Return the invite path so the console can show a copyable link.
  return { inviteToken: token, slug };
}
