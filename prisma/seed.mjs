/**
 * Demo seed — a realistic Dental clinic so the dashboard looks alive for pitches.
 *
 *   node --env-file=.env.local prisma/seed.mjs
 *
 * Idempotent: re-running wipes and rebuilds the demo org only. Real orgs and
 * user auth rows (User/Account/Session) are left untouched.
 */
import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { hashSync } from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Run with: node --env-file=.env.local prisma/seed.mjs');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaLibSql({ url: DATABASE_URL }) });

const DEMO_EMAIL = 'demo@clienthub.test';
const DEMO_PASSWORD = 'Demo1234';
const DEMO_SLUG = 'bright-smile-dental';

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);
const pounds = (p) => Math.round(p * 100);

async function main() {
  // Demo login user (upsert so the password/login always works).
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { isSuperAdmin: true },
    create: {
      email: DEMO_EMAIL,
      name: 'Demo Owner',
      password: hashSync(DEMO_PASSWORD, 10),
      isSuperAdmin: true,
    },
  });

  // Rebuild the demo org from scratch each run for a clean, predictable demo.
  const existing = await prisma.organization.findUnique({ where: { slug: DEMO_SLUG } });
  if (existing) {
    await prisma.organization.delete({ where: { id: existing.id } });
  }

  const org = await prisma.organization.create({
    data: {
      name: 'Bright Smile Dental',
      slug: DEMO_SLUG,
      industry: 'DENTAL',
      memberships: { create: { userId: user.id, role: 'OWNER' } },
    },
  });
  const organizationId = org.id;

  // Contacts — patients.
  const contactsData = [
    { name: 'Olivia Bennett', email: 'olivia.bennett@example.co.uk', phone: '07700 900101' },
    { name: 'James Whitfield', email: 'james.whitfield@example.co.uk', phone: '07700 900102' },
    { name: 'Priya Sharma', email: 'priya.sharma@example.co.uk', phone: '07700 900103' },
    { name: 'Daniel O’Connor', email: 'daniel.oconnor@example.co.uk', phone: '07700 900104' },
    { name: 'Sophie Clarke', email: 'sophie.clarke@example.co.uk', phone: '07700 900105' },
    { name: 'Mohammed Ali', email: 'mo.ali@example.co.uk', phone: '07700 900106' },
  ];
  const contacts = [];
  for (const data of contactsData) {
    contacts.push(await prisma.contact.create({ data: { organizationId, ...data } }));
  }
  const [olivia, james, priya, daniel, sophie, mo] = contacts;

  // Leads — new enquiries at different pipeline stages.
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        organizationId,
        contactId: olivia.id,
        title: 'Invisalign consultation',
        source: 'Website form',
        status: 'NEW',
        valuePence: pounds(2800),
      },
    }),
    prisma.lead.create({
      data: {
        organizationId,
        contactId: james.id,
        title: 'Teeth whitening enquiry',
        source: 'Missed call',
        status: 'CONTACTED',
        valuePence: pounds(350),
      },
    }),
    prisma.lead.create({
      data: {
        organizationId,
        contactId: priya.id,
        title: 'New patient registration',
        source: 'Google Ads',
        status: 'QUALIFIED',
        valuePence: pounds(120),
      },
    }),
    prisma.lead.create({
      data: {
        organizationId,
        contactId: daniel.id,
        title: 'Dental implant assessment',
        source: 'Referral',
        status: 'WON',
        valuePence: pounds(2400),
      },
    }),
    prisma.lead.create({
      data: {
        organizationId,
        contactId: sophie.id,
        title: 'Emergency appointment',
        source: 'Phone',
        status: 'WON',
        valuePence: pounds(180),
      },
    }),
    prisma.lead.create({
      data: {
        organizationId,
        contactId: mo.id,
        title: 'Routine check-up',
        source: 'Website form',
        status: 'LOST',
        valuePence: pounds(0),
      },
    }),
  ]);

  // Jobs — booked appointments.
  await Promise.all([
    prisma.job.create({
      data: {
        organizationId,
        contactId: daniel.id,
        leadId: leads[3].id,
        title: 'Implant fitting — stage 1',
        status: 'SCHEDULED',
        scheduledAt: daysFromNow(2),
        valuePence: pounds(2400),
      },
    }),
    prisma.job.create({
      data: {
        organizationId,
        contactId: priya.id,
        leadId: leads[2].id,
        title: 'New patient exam + X-ray',
        status: 'SCHEDULED',
        scheduledAt: daysFromNow(5),
        valuePence: pounds(120),
      },
    }),
    prisma.job.create({
      data: {
        organizationId,
        contactId: sophie.id,
        leadId: leads[4].id,
        title: 'Emergency extraction',
        status: 'COMPLETED',
        scheduledAt: daysFromNow(-1),
        valuePence: pounds(180),
      },
    }),
    prisma.job.create({
      data: {
        organizationId,
        contactId: james.id,
        title: 'Hygienist appointment',
        status: 'NO_SHOW',
        scheduledAt: daysFromNow(-3),
        valuePence: pounds(75),
      },
    }),
  ]);

  // Activity feed — the story of the week, incl. what an agent would do.
  const activities = [
    {
      type: 'SYSTEM',
      body: 'AI receptionist booked Olivia Bennett for an Invisalign consultation.',
    },
    { type: 'CALL', body: 'Missed call from James Whitfield auto-captured and logged as a lead.' },
    { type: 'SMS', body: 'Reminder sent to Priya Sharma for her new-patient exam.' },
    { type: 'EMAIL', body: 'Treatment-plan follow-up emailed to Daniel O’Connor.' },
    { type: 'SYSTEM', body: 'No-show recovery: rebooking offer sent to James Whitfield.' },
    { type: 'NOTE', body: 'Sophie Clarke seen for emergency extraction — invoice raised.' },
  ];
  for (const a of activities) {
    await prisma.activity.create({ data: { organizationId, type: a.type, body: a.body } });
  }

  // Provision the automation catalogue (kept in sync with lib/automations/registry.ts).
  const catalogue = [
    { key: 'NEW_LEAD_WELCOME', name: 'New lead welcome' },
    { key: 'MISSED_CALL_CAPTURE', name: 'Missed-call capture' },
    { key: 'NO_SHOW_RECOVERY', name: 'No-show recovery' },
    { key: 'APPOINTMENT_REMINDER', name: 'Appointment reminder' },
    { key: 'LEAD_FOLLOW_UP', name: 'Lead follow-up' },
    { key: 'BOOKING_CONFIRMATION', name: 'Booking confirmation' },
    { key: 'REVIEW_REQUEST', name: 'Google review request' },
  ];
  for (const c of catalogue) {
    await prisma.automation.create({
      data: { organizationId, key: c.key, name: c.name, enabled: true },
    });
  }
  const automations = await prisma.automation.findMany({ where: { organizationId } });
  const byKey = Object.fromEntries(automations.map((a) => [a.key, a.id]));

  // A few historical runs so the Automations page looks alive on first load.
  const runs = [
    {
      key: 'MISSED_CALL_CAPTURE',
      trigger: 'MISSED_CALL',
      status: 'SUCCESS',
      summary: `Text-back sent to ${james.name} (${james.phone})`,
      output:
        'Sorry we missed your call! This is Bright Smile Dental — reply here and we\u2019ll get you booked in.',
      contactId: james.id,
    },
    {
      key: 'NEW_LEAD_WELCOME',
      trigger: 'LEAD_CREATED',
      status: 'SUCCESS',
      summary: `Welcome message drafted for ${olivia.name}`,
      output: `Hi ${olivia.name}, thanks for your enquiry about \u201cInvisalign consultation\u201d. We\u2019ll be in touch shortly.`,
      contactId: olivia.id,
    },
    {
      key: 'NO_SHOW_RECOVERY',
      trigger: 'JOB_NO_SHOW',
      status: 'SUCCESS',
      summary: `Rebooking offer sent to ${james.name}`,
      output: `Hi ${james.name}, we missed you for your hygienist appointment. Here\u2019s a link to grab a new slot.`,
      contactId: james.id,
    },
  ];
  for (const r of runs) {
    await prisma.automationRun.create({
      data: {
        organizationId,
        automationId: byKey[r.key],
        trigger: r.trigger,
        status: r.status,
        summary: r.summary,
        output: r.output,
        contactId: r.contactId,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      organizationId,
      actorUserId: user.id,
      action: 'demo.seeded',
      entity: 'Organization',
      entityId: organizationId,
      metadata: JSON.stringify({ contacts: contacts.length, leads: leads.length }),
    },
  });

  console.log('✅ Demo seeded: Bright Smile Dental');
  console.log(`   Login → ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(
    `   ${contacts.length} contacts · ${leads.length} leads · 4 jobs · ${catalogue.length} automations · ${runs.length} runs`,
  );
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
