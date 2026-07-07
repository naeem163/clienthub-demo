import 'server-only';
import type { AutomationEvent, ActivityType } from '@prisma/client';
import { prisma } from '@/lib/db';
import { automationsForEvent } from './registry';
import type { AutomationContext } from './types';

/** Maps a run to the activity type shown in the CRM feed. */
const EVENT_ACTIVITY: Record<AutomationEvent, ActivityType> = {
  LEAD_CREATED: 'SYSTEM',
  LEAD_STATUS_CHANGED: 'SYSTEM',
  JOB_CREATED: 'SMS',
  JOB_NO_SHOW: 'SMS',
  JOB_COMPLETED: 'EMAIL',
  MISSED_CALL: 'CALL',
  BOOKING_RECEIVED: 'SMS',
};

type DispatchInput = Omit<AutomationContext, 'event'> & { event: AutomationEvent };

/**
 * Fire an event through the automation engine.
 *
 * For every automation that (a) subscribes to this event and (b) is enabled for
 * the org, run its handler, persist an AutomationRun, and — on success — write a
 * matching Activity so the run shows up in the live feed. Never throws into the
 * caller: a failing automation is logged as a FAILED run, not surfaced as an
 * error on the user's action.
 */
export async function dispatch(input: DispatchInput): Promise<void> {
  const { organizationId, event } = input;
  const defs = automationsForEvent(event);
  if (defs.length === 0) return;

  // Only automations the org has enabled.
  const enabled = await prisma.automation.findMany({
    where: { organizationId, enabled: true, key: { in: defs.map((d) => d.key) } },
    select: { id: true, key: true },
  });
  const byKey = new Map(enabled.map((a) => [a.key, a.id]));

  for (const def of defs) {
    const automationId = byKey.get(def.key);
    if (!automationId) continue; // not enabled for this org

    try {
      const result = await def.handler(input);

      await prisma.automationRun.create({
        data: {
          organizationId,
          automationId,
          trigger: event,
          status: result.status,
          summary: result.summary,
          output: result.output,
          contactId: input.contact?.id,
          leadId: input.lead?.id,
          jobId: input.job?.id,
        },
      });

      if (result.status === 'SUCCESS') {
        await prisma.activity.create({
          data: {
            organizationId,
            contactId: input.contact?.id,
            leadId: input.lead?.id,
            jobId: input.job?.id,
            type: EVENT_ACTIVITY[event],
            body: `🤖 ${def.name}: ${result.summary}`,
          },
        });
      }
    } catch (error) {
      await prisma.automationRun
        .create({
          data: {
            organizationId,
            automationId,
            trigger: event,
            status: 'FAILED',
            summary: `Handler error: ${error instanceof Error ? error.message : 'unknown'}`,
          },
        })
        .catch(() => {
          // Logging the failure must not itself throw into the caller.
        });
    }
  }
}
