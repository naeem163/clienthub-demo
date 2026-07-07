# What We Built — ClientHub

Plain-English guide to the whole system. Read top to bottom to understand what
each piece does, why we built it in this order, and where the code lives.

---

## The one-line summary

**A multi-client automation platform you sell to small businesses.** One system,
but every client's data is walled off from every other client. AI "agents" do
repetitive work automatically — capture missed calls, confirm bookings, chase
leads, request reviews.

---

## The big idea: one product, re-skinned per industry

You don't build a new app per client. You build **one platform** and switch on
different automations + wording per industry (Dental, Trades, Recruitment).

```
YOU (agency)  ──create client + invite──▶  CLIENT (their own locked workspace)
     │                                            │
  /admin console                            /dashboard  (CRM + automations)
                                            /book/[slug] (public booking page)
```

---

## The phases (this is also the git history)

We built in 5 phases + 2 fixes. Each was shippable on its own.

### Fix 1 — Login (NextAuth JWT strategy)

**Problem:** login submitted, then bounced back to the login page.
**Cause:** NextAuth v5 needs the **JWT session strategy** to use email/password
login. We were using the database strategy, so the session came back empty.
**Fix:** `auth.ts` — set `session: { strategy: 'jwt' }` and moved the user id
into the token via the `jwt` + `session` callbacks.

### Phase 1 — Multi-tenant CRM spine

The foundation: **every piece of business data belongs to an Organization**, and
a user reaches it only through a `Membership`. This is the "each client's data is
protected and separate" part.

- `prisma/schema.prisma` — `Organization`, `Membership` (roles OWNER/ADMIN/AGENT),
  `Contact`, `Lead`, `Job`, `Activity`, `AuditLog`.
- `src/lib/dal.ts` — the **Data Access Layer**. `requireOrg()` resolves the
  caller's org; `requireRole()` guards mutations; `recordAudit()` logs actions.
- `src/app/actions/org.ts` + `/onboarding` — new users create their org first.

**Why it matters:** the database itself enforces isolation. Client A can only
query rows stamped with Client A's id. Client B's data is unreachable.

### Phase 2 — CRM pages

Screens to actually use the data:

- `/dashboard/contacts` — add/list clients
- `/dashboard/leads` — add leads + move them through a pipeline (NEW → WON)
- `/dashboard/jobs` — book appointments, mark complete/no-show
- `src/app/actions/crm.ts` — all mutations, each tenant-safe + audited.

### Phase 3 — Automation engine

The part that makes this more than a CRM. Rules fire on events; a handler (where
an AI agent does the work) runs and logs the result.

- `src/lib/automations/registry.ts` — the catalogue of automations + their handlers.
- `src/lib/automations/engine.ts` — `dispatch(event)` runs enabled automations,
  logs an `AutomationRun`, and writes an activity to the live feed.
- `/dashboard/automations` — toggle automations on/off + see runs.

**Note:** handlers currently produce **realistic demo messages** (so pitches run
offline and look identical every time). To go live, each handler body becomes a
real AI + SMS/email call — the engine around it doesn't change.

### Phase 4 — Public booking + industry presets

- `/book/[slug]` — a **public** booking page (no login). A customer picks a
  service + time → creates a Contact + Job → fires the booking-confirmation agent.
- `src/lib/industries.ts` — the **presets**: which automations are on and what the
  booking page says, per industry. This is how one system serves many verticals.

### Phase 5 — Agency console + client invites

Your access model. How you hand a client their login.

- `/admin` (super-admins only) — see all clients, onboard a new one (creates the
  org, applies its industry automations, generates an invite link).
- `/invite/[token]` — the client sets a password → becomes OWNER of only their org.
- `src/app/actions/admin.ts` + `invite.ts` — the create-client + accept-invite logic.

### Fix 2 — Landing page buttons

The marketing homepage buttons were decorative (no links). Wired
"Get Started Free" → `/auth/signup` and added "Log in" → `/auth/login`, with real
pitch copy.

---

## The security model (how data is protected)

1. Every business row has an `organizationId`.
2. A user only reaches an org through a `Membership` row.
3. Every query in the DAL/actions filters by the org resolved from the session —
   **never** by an id taken from the request.
4. Role checks (`requireRole`) gate who can change settings.
5. `AuditLog` records who did what, when.
6. The public booking page derives its org **only** from the URL slug and stamps
   every row with that org — nothing from the request can point at another org.

---

## How to run it

```bash
cd ~/Projects/clienthub-demo
npm install          # first time only
npm run db:seed      # loads the "Bright Smile Dental" demo data
npm run dev          # start the server → http://localhost:3000
```

**Log in (super-admin demo):** `demo@clienthub.test` / `Demo1234`
**Public booking demo:** http://localhost:3000/book/bright-smile-dental

If login bounces you back, clear cookies for `localhost:3000` (a stale cookie
from before the auth fix) or use an incognito window.

## Useful commands

```bash
npm run dev           # dev server
npm run db:seed       # reset demo data
npm run typecheck     # TypeScript check
npm run lint          # ESLint
npm run format        # Prettier
npx prisma studio     # visual database browser
```

---

## File map (where things live)

```
prisma/
  schema.prisma            # the database shape (all models)
  seed.mjs                 # demo data (Bright Smile Dental)
src/
  auth.ts (root)           # NextAuth config (login)
  middleware.ts (root)     # which routes need login
  app/
    page.tsx               # marketing landing page
    auth/                  # login + signup pages
    onboarding/            # first-run: create your org
    dashboard/             # the CRM (overview, leads, contacts, jobs, automations)
    admin/                 # agency console (super-admin)
    book/[slug]/           # public booking page
    invite/[token]/        # client claims their account
    actions/               # server actions (all the writes)
  lib/
    dal.ts                 # data access layer (tenant safety)
    crm.ts                 # tenant-safe read helpers
    industries.ts          # per-industry presets
    automations/           # the automation engine
    definitions.ts         # Zod validation schemas
  components/              # UI (forms, nav, buttons)
```
