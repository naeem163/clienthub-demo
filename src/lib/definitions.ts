import * as z from 'zod';

export const SignupFormSchema = z.object({
  name: z.string().min(2, { error: 'Name must be at least 2 characters long.' }).trim(),
  email: z.email({ error: 'Please enter a valid email.' }).trim(),
  password: z
    .string()
    .min(8, { error: 'Be at least 8 characters long.' })
    .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
    .regex(/[0-9]/, { error: 'Contain at least one number.' })
    .trim(),
});

export const LoginFormSchema = z.object({
  email: z.email({ error: 'Please enter a valid email.' }).trim(),
  password: z.string().min(1, { error: 'Password is required.' }).trim(),
});

export const OnboardingFormSchema = z.object({
  organizationName: z
    .string()
    .min(2, { error: 'Business name must be at least 2 characters long.' })
    .trim(),
  industry: z.enum(['GENERIC', 'DENTAL', 'TRADES', 'RECRUITMENT']).default('GENERIC'),
});

export type OnboardingFormState =
  | {
      errors?: {
        organizationName?: string[];
        industry?: string[];
      };
      message?: string;
    }
  | undefined;

// ── CRM entity schemas ──────────────────────────────────────────────────────
// `poundsToPence` coerces the £ amount typed in a form to integer pence.
const poundsToPence = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Math.round(Number(v) * 100) : 0))
  .refine((v) => Number.isFinite(v) && v >= 0, { error: 'Enter a valid amount.' });

export const ContactSchema = z.object({
  name: z.string().min(2, { error: 'Name must be at least 2 characters long.' }).trim(),
  email: z.union([z.email({ error: 'Enter a valid email.' }), z.literal('')]).optional(),
  phone: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const LeadSchema = z.object({
  title: z.string().min(2, { error: 'Title must be at least 2 characters long.' }).trim(),
  contactId: z.string().trim().optional(),
  source: z.string().trim().optional(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST']).default('NEW'),
  valuePounds: poundsToPence,
});

export const JobSchema = z.object({
  title: z.string().min(2, { error: 'Title must be at least 2 characters long.' }).trim(),
  contactId: z.string().trim().optional(),
  status: z
    .enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'])
    .default('SCHEDULED'),
  scheduledAt: z.string().trim().optional(),
  valuePounds: poundsToPence,
});

export const LeadStatusSchema = z.object({
  leadId: z.string().min(1),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST']),
});

export const JobStatusSchema = z.object({
  jobId: z.string().min(1),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW']),
});

export const CreateClientSchema = z.object({
  name: z.string().min(2, { error: 'Business name must be at least 2 characters.' }).trim(),
  industry: z.enum(['GENERIC', 'DENTAL', 'TRADES', 'RECRUITMENT']).default('GENERIC'),
  ownerEmail: z.email({ error: 'Enter a valid owner email.' }).trim(),
});

export type CreateClientState =
  | {
      errors?: { name?: string[]; industry?: string[]; ownerEmail?: string[] };
      message?: string;
      inviteToken?: string;
      slug?: string;
    }
  | undefined;

export const AcceptInviteSchema = z.object({
  token: z.string().min(1),
  name: z.string().min(2, { error: 'Name must be at least 2 characters long.' }).trim(),
  password: z
    .string()
    .min(8, { error: 'Be at least 8 characters long.' })
    .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
    .regex(/[0-9]/, { error: 'Contain at least one number.' })
    .trim(),
});

export type AcceptInviteState =
  | { errors?: { name?: string[]; password?: string[] }; message?: string }
  | undefined;

export const PublicBookingSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(2, { error: 'Please enter your name.' }).trim(),
  email: z.union([z.email({ error: 'Enter a valid email.' }), z.literal('')]).optional(),
  phone: z.string().trim().optional(),
  service: z.string().min(1, { error: 'Please choose a service.' }).trim(),
  preferredAt: z.string().trim().optional(),
});

export type CrmFormState = { errors?: Record<string, string[]>; message?: string } | undefined;

export type SignupFormState =
  | {
      errors?: {
        name?: string[];
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export type LoginFormState =
  | {
      errors?: {
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export type SessionPayload = {
  userId: string;
  expiresAt: Date;
};
