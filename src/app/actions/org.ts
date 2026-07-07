'use server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { verifySession, recordAudit } from '@/lib/dal';
import { provisionAutomations } from '@/lib/automations/provision';
import { OnboardingFormSchema } from '@/lib/definitions';
import type { OnboardingFormState } from '@/lib/definitions';

/** Turn a business name into a unique, URL-safe org slug. */
async function uniqueSlug(name: string): Promise<string> {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'org';

  let slug = base;
  let n = 1;
  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

/**
 * First-run onboarding: create the caller's Organization and make them OWNER.
 * Guarded by session; a user who already has a membership is sent to dashboard.
 */
export async function createOrganization(
  state: OnboardingFormState,
  formData: FormData,
): Promise<OnboardingFormState> {
  const { userId } = await verifySession();

  const existing = await prisma.membership.findFirst({ where: { userId } });
  if (existing) redirect('/dashboard');

  const validated = OnboardingFormSchema.safeParse({
    organizationName: formData.get('organizationName'),
    industry: formData.get('industry') ?? 'GENERIC',
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { organizationName, industry } = validated.data;
  const slug = await uniqueSlug(organizationName);

  const org = await prisma.organization.create({
    data: {
      name: organizationName,
      slug,
      industry,
      memberships: { create: { userId, role: 'OWNER' } },
    },
  });

  // Provision the automation catalogue, enabling what this industry's preset wants.
  await provisionAutomations(org.id, industry);

  await recordAudit({
    organizationId: org.id,
    actorUserId: userId,
    action: 'organization.created',
    entity: 'Organization',
    entityId: org.id,
    metadata: { industry },
  });

  redirect('/dashboard');
}
