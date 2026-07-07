import type { AutomationEvent, AutomationKey, RunStatus } from '@prisma/client';

/**
 * Context passed to an automation handler when an event fires. It carries the
 * org scope plus the entities involved, so a handler never has to re-resolve
 * tenancy or re-query the trigger record.
 */
export type AutomationContext = {
  organizationId: string;
  event: AutomationEvent;
  contact?: { id: string; name: string; email: string | null; phone: string | null } | null;
  lead?: { id: string; title: string; status: string; valuePence: number } | null;
  job?: { id: string; title: string; status: string } | null;
};

/** What a handler returns after doing its work. */
export type AutomationResult = {
  status: RunStatus;
  /** One-line summary shown in the runs feed. */
  summary: string;
  /** The agent's drafted output (email/SMS/note body), if any. */
  output?: string;
};

export type AutomationDefinition = {
  key: AutomationKey;
  name: string;
  description: string;
  /** Events that trigger this automation. */
  events: AutomationEvent[];
  /**
   * The work. In production this is where a coding-agent drafts the reply,
   * triages the lead, or composes the chase. Here it runs deterministically so
   * the demo is reproducible; swap the body for a real model call later.
   */
  handler: (ctx: AutomationContext) => Promise<AutomationResult> | AutomationResult;
};
