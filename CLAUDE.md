@AGENTS.md

# ClientHub — Project Overview

ClientHub is a multi-tenant SaaS demo where businesses sign up, log in, and access a private dashboard showing their own leads and bookings. It is **not** a landing page template anymore — the existing landing page components (`Hero`, `Features`, `Testimonials`, `CTA`, `Footer`) are legacy from the original scaffold.

## What we're building

- **Auth**: sign-up / login flow (tenant registration creates an isolated account)
- **Multi-tenancy**: each business sees only its own data — leads and bookings are scoped to the authenticated tenant
- **Dashboard**: post-login view showing that tenant's leads list and bookings list
- **Public landing page**: kept as the marketing/home page at `/`, but not the focus

## Current codebase state

- Next.js app router under `src/app/`
- No auth, no database, no tenant model yet
- Landing page components exist in `src/components/` but are not wired to any backend
- shadcn/ui is configured (`components.json`), component primitives go in `src/components/ui/`
- Utility helpers live in `src/lib/`

## Architecture direction

- Route structure: `/` (landing), `/auth/login`, `/auth/signup`, `/dashboard` (protected)
- Tenant context should flow from the session into every data fetch — never cross-tenant
- Keep auth simple for the demo (credentials-based is fine; NextAuth or similar)
- Prefer server components and server actions for data operations
