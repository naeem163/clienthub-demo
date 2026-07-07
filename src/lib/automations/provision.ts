import 'server-only';
import type { Industry } from '@prisma/client';
import { prisma } from '@/lib/db';
import { AUTOMATIONS } from './registry';
import { presetFor } from '@/lib/industries';

/**
 * Ensure every automation in the catalogue exists as a row for this org, with
 * each one enabled/disabled according to the industry preset. Idempotent via
 * the (organizationId, key) unique constraint, so it is safe to call on
 * onboarding and again whenever the catalogue grows.
 *
 * On re-run we only update the display name — never the `enabled` flag — so a
 * client's manual on/off choices in the UI are preserved.
 */
export async function provisionAutomations(
  organizationId: string,
  industry: Industry = 'GENERIC',
): Promise<void> {
  const enabledKeys = new Set(presetFor(industry).enabledAutomations);

  await Promise.all(
    AUTOMATIONS.map((a) =>
      prisma.automation.upsert({
        where: { organizationId_key: { organizationId, key: a.key } },
        update: { name: a.name },
        create: {
          organizationId,
          key: a.key,
          name: a.name,
          enabled: enabledKeys.has(a.key),
        },
      }),
    ),
  );
}
