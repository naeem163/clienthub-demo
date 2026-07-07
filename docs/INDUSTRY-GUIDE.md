# Industry & Client Guide — Who to Target, What They Need, How to Pitch

This is your sales playbook. For each industry: who they are, the money they're
losing, which automations fix it, and the exact pitch angle. Everything here maps
to a preset in `src/lib/industries.ts`.

---

## The universal truth (works for every industry)

Small businesses lose money in the same three ways:

1. **Missed calls** — they're on a job, phone rings, caller hangs up and calls a
   competitor. That lead is gone.
2. **No-shows / slow follow-up** — a booked slot goes empty, or a quote request
   sits unanswered for a day and goes cold.
3. **No reviews** — happy customers never get asked, so the Google rating stalls
   and new customers pick someone else.

**Your platform fixes all three, automatically, 24/7, with no extra staff.**

The pitch is never about tech. It's about **money recovered**:
> "You're losing ~£X/month in missed calls and no-shows. This recovers it while
> you sleep. No connectors to manage — the agents just do it."

---

## Industry 1 — Dental / Healthcare clinics ⭐ (best starter)

**Preset key:** `DENTAL`

### Who they are
Private dental practices, physio clinics, aesthetics, opticians. Appointment-based,
high-value treatments, front desk always busy.

### What they're losing
- A **no-show** costs £50–200 in wasted chair time.
- Missed calls during treatments = lost new patients.
- Patients who finished treatment never leave a review.

### Automations that solve it
| Their pain | Automation |
|-----------|-----------|
| Phone rings during a filling | **Missed-call capture** → text-back + lead created |
| Patient books online | **Booking confirmation** → instant confirm |
| Appointment tomorrow | **Appointment reminder** → cuts no-shows |
| Patient didn't turn up | **No-show recovery** → rebooking offer |
| Treatment finished | **Google review request** |
| New enquiry | **New lead welcome** |

### Pitch
> "Every no-show costs you £150. This confirms appointments, reminds patients the
> day before, and rebooks the ones who miss — automatically. Plus it turns your
> happy patients into 5-star Google reviews."

### Why start here
You already have a full demo loaded: **"Bright Smile Dental"** at
`/book/bright-smile-dental`.

---

## Industry 2 — Trades / Home services (plumbers, electricians, HVAC, roofers)

**Preset key:** `TRADES`

### Who they are
Solo tradespeople and small firms. On tools all day, terrible at admin, phone is
their whole business.

### What they're losing
- **Every missed call is a lost job** — often £200–2,000. They're literally
  under a sink when it rings.
- Quote requests that aren't answered fast go to whoever replies first.
- Never ask for reviews, so they stay invisible on Google.

### Automations that solve it
| Their pain | Automation |
|-----------|-----------|
| On a job, can't answer | **Missed-call capture** → "Sorry we missed you" text + lead |
| Customer requests a visit | **Booking confirmation** → confirms the call-out |
| Job booked | **Appointment reminder** → "on our way" style |
| Quote sent, silence | **Lead follow-up** → nudge |
| Job done | **Google review request** |

### Pitch
> "When you're under a sink you can't answer the phone — and that caller just
> rings the next plumber. This texts them back instantly, books the job, and
> reminds them before you arrive. One saved job a week pays for it many times over."

### Note
Trades don't need the full dental suite — the preset switches **off** no-show
recovery and leads with **missed-call capture** (their #1 pain).

---

## Industry 3 — Recruitment agencies

**Preset key:** `RECRUITMENT`

### Who they are
Small/independent recruiters and staffing firms. Live and die on **speed** —
first to respond to a candidate usually wins the placement.

### What they're losing
- Slow candidate response = candidate goes elsewhere.
- Interview scheduling ping-pong wastes hours.
- Follow-ups drop through the cracks.

### Automations that solve it
| Their pain | Automation |
|-----------|-----------|
| New candidate registers | **New lead welcome** → instant acknowledgement |
| Candidate/client call needed | **Booking confirmation** → confirms the slot |
| Interview coming up | **Appointment reminder** |
| Candidate went quiet | **Lead follow-up** |

### Pitch
> "In recruitment, whoever replies first wins. This acknowledges every candidate
> the second they register, books their interview slot, and chases the quiet ones —
> so you place more, faster."

---

## Industry 4 — Generic / Other (fallback)

**Preset key:** `GENERIC`

Beauty salons, gyms, tutors, consultants, cleaners — any appointment-based local
business. Uses the **full** automation suite. Good default when a client doesn't
fit the three above.

---

## How presets actually work (so you can add more)

Each industry is one entry in `src/lib/industries.ts`:

- `enabledAutomations` — which agents turn on by default for that vertical.
- `booking.services` — the dropdown options on their booking page.
- `booking.headline` / `subhead` — the wording customers see.

**To add a new industry** (e.g. `SALON`):
1. Add it to the `Industry` enum in `prisma/schema.prisma`, run `npx prisma db push`.
2. Add a preset entry in `src/lib/industries.ts`.
3. Done — the booking page, automations, and admin onboarding pick it up.

---

## The sales sequence (start to finish)

1. **Pick one industry** and go deep — don't spread thin. Start with **Dental**
   (demo is ready) or **Trades** (easiest ROI story).
2. **Show the demo** — log in as the agency, show a client dashboard with agents
   already working, then their public booking page.
3. **Lead with money**, not features: "you're losing £X, this recovers it."
4. **They say yes** → in `/admin`, click "Onboard a new client", pick their
   industry, enter their email → send them the invite link.
5. **They accept** → they land in their own locked dashboard, automations already
   switched on for their industry.
6. **Go live** (when ready) → wire one real channel (WhatsApp/SMS/email) for that
   client. See the note in `WHAT-WE-BUILT.md` — it's a small change per handler.

---

## Honest status (what's demo vs live)

- ✅ **Real:** logins, tenant isolation, CRM, booking pages, the automation engine,
  agency console, client invites.
- 🟡 **Demo-simulated:** the automation *messages* are realistic drafts, not yet
  sent via a real SMS/WhatsApp/email provider. This is deliberate — pitches run
  offline and look perfect. Going live = connect Twilio/SendGrid per client.
