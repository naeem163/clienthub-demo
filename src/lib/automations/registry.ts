import type { AutomationEvent } from '@prisma/client';
import type { AutomationDefinition } from './types';

/**
 * The automation catalogue. Each entry is a rule + the agent work it performs.
 *
 * The handlers below are deterministic stand-ins for a coding-agent call so the
 * demo is reproducible offline. To go live, replace each `handler` body with a
 * model call that drafts the message from `ctx`; the engine, logging, and UI
 * around it do not change.
 */
export const AUTOMATIONS: AutomationDefinition[] = [
  {
    key: 'NEW_LEAD_WELCOME',
    name: 'New lead welcome',
    description: 'Drafts and sends a warm welcome the moment a lead comes in.',
    events: ['LEAD_CREATED'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Welcome message drafted for ${who}`,
        output: `Hi ${who}, thanks for your enquiry about "${ctx.lead?.title ?? 'our services'}". We'll be in touch shortly to arrange a time that suits you.`,
      };
    },
  },
  {
    key: 'MISSED_CALL_CAPTURE',
    name: 'Missed-call capture',
    description: 'Turns a missed call into a lead and texts the caller back.',
    events: ['MISSED_CALL'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'the caller';
      const phone = ctx.contact?.phone;
      if (!phone) {
        return { status: 'SKIPPED', summary: `No phone number on file for ${who}` };
      }
      return {
        status: 'SUCCESS',
        summary: `Text-back sent to ${who} (${phone})`,
        output: `Sorry we missed your call! This is Bright Smile Dental — reply here or call back and we'll get you booked in.`,
      };
    },
  },
  {
    key: 'NO_SHOW_RECOVERY',
    name: 'No-show recovery',
    description: 'When an appointment is marked no-show, offers a rebooking.',
    events: ['JOB_NO_SHOW'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Rebooking offer sent to ${who}`,
        output: `Hi ${who}, we missed you for "${ctx.job?.title ?? 'your appointment'}". No problem — here's a link to grab a new slot whenever suits.`,
      };
    },
  },
  {
    key: 'APPOINTMENT_REMINDER',
    name: 'Appointment reminder',
    description: 'Sends a reminder when a job is booked.',
    events: ['JOB_CREATED'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Reminder scheduled for ${who}`,
        output: `Hi ${who}, this is a reminder for your upcoming "${ctx.job?.title ?? 'appointment'}". Reply STOP to cancel or CHANGE to reschedule.`,
      };
    },
  },
  {
    key: 'LEAD_FOLLOW_UP',
    name: 'Lead follow-up',
    description: 'Nudges a lead that has been contacted but not yet won.',
    events: ['LEAD_STATUS_CHANGED'],
    handler: (ctx) => {
      // Only chase leads sitting in CONTACTED — skip everything else.
      if (ctx.lead?.status !== 'CONTACTED') {
        return { status: 'SKIPPED', summary: 'Lead not in a follow-up state' };
      }
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Follow-up drafted for ${who}`,
        output: `Hi ${who}, just following up on "${ctx.lead?.title}". Happy to answer any questions — shall I pencil you in this week?`,
      };
    },
  },
  {
    key: 'BOOKING_CONFIRMATION',
    name: 'Booking confirmation',
    description: 'Confirms a booking made through the website instantly.',
    events: ['BOOKING_RECEIVED'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Booking confirmed for ${who}`,
        output: `Hi ${who}, your booking for "${ctx.job?.title ?? 'your appointment'}" is confirmed. We'll send a reminder before the day. Reply CHANGE to reschedule.`,
      };
    },
  },
  {
    key: 'REVIEW_REQUEST',
    name: 'Google review request',
    description: 'After a completed job, asks the happy customer for a review.',
    events: ['JOB_COMPLETED'],
    handler: (ctx) => {
      const who = ctx.contact?.name ?? 'there';
      return {
        status: 'SUCCESS',
        summary: `Review request sent to ${who}`,
        output: `Hi ${who}, thanks for choosing us! If you have 30 seconds, we'd hugely appreciate a Google review: {{reviewUrl}}`,
      };
    },
  },
];

export function automationsForEvent(event: AutomationEvent) {
  return AUTOMATIONS.filter((a) => a.events.includes(event));
}
