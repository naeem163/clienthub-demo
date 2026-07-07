import type { Industry, AutomationKey } from '@prisma/client';

/**
 * Industry presets. One platform, re-skinned per vertical: each preset decides
 * which automations are switched on and the words used in the booking UI. The
 * automation *engine* is identical across industries — only this config changes.
 */
export type IndustryPreset = {
  label: string;
  /** Automations enabled by default for this industry. */
  enabledAutomations: AutomationKey[];
  booking: {
    /** Noun for the thing being booked, e.g. "appointment", "job". */
    serviceNoun: string;
    /** Options shown in the booking form's service dropdown. */
    services: string[];
    headline: string;
    subhead: string;
  };
};

const ALL: AutomationKey[] = [
  'NEW_LEAD_WELCOME',
  'MISSED_CALL_CAPTURE',
  'NO_SHOW_RECOVERY',
  'APPOINTMENT_REMINDER',
  'LEAD_FOLLOW_UP',
  'BOOKING_CONFIRMATION',
  'REVIEW_REQUEST',
];

export const INDUSTRY_PRESETS: Record<Industry, IndustryPreset> = {
  GENERIC: {
    label: 'General',
    enabledAutomations: ALL,
    booking: {
      serviceNoun: 'appointment',
      services: ['General enquiry', 'Consultation', 'Follow-up'],
      headline: 'Book an appointment',
      subhead: 'Pick a time that suits you and we’ll confirm right away.',
    },
  },
  DENTAL: {
    label: 'Dental / Healthcare',
    enabledAutomations: ALL,
    booking: {
      serviceNoun: 'appointment',
      services: [
        'New patient exam',
        'Check-up & clean',
        'Emergency appointment',
        'Invisalign consultation',
        'Teeth whitening',
      ],
      headline: 'Book your dental appointment',
      subhead: 'Choose a treatment and time — we’ll text you a confirmation instantly.',
    },
  },
  TRADES: {
    label: 'Trades / Home services',
    enabledAutomations: [
      'MISSED_CALL_CAPTURE',
      'NEW_LEAD_WELCOME',
      'BOOKING_CONFIRMATION',
      'APPOINTMENT_REMINDER',
      'LEAD_FOLLOW_UP',
      'REVIEW_REQUEST',
    ],
    booking: {
      serviceNoun: 'job',
      services: [
        'Emergency call-out',
        'Quote / site visit',
        'Boiler service',
        'Repair',
        'Installation',
      ],
      headline: 'Request a visit',
      subhead: 'Tell us what you need and when — we’ll confirm and text you before we arrive.',
    },
  },
  RECRUITMENT: {
    label: 'Recruitment',
    enabledAutomations: [
      'NEW_LEAD_WELCOME',
      'LEAD_FOLLOW_UP',
      'BOOKING_CONFIRMATION',
      'APPOINTMENT_REMINDER',
    ],
    booking: {
      serviceNoun: 'call',
      services: ['Candidate registration', 'Interview slot', 'Client discovery call'],
      headline: 'Book a call',
      subhead: 'Register your interest and pick a slot — we’ll confirm by email.',
    },
  },
};

export function presetFor(industry: Industry): IndustryPreset {
  return INDUSTRY_PRESETS[industry] ?? INDUSTRY_PRESETS.GENERIC;
}
