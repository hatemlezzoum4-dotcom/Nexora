# NEXORA architecture

NEXORA is a **software platform** (SaaS). Delivery companies subscribe and each
one gets an isolated workspace. NEXORA itself never handles parcels.

```
┌───────────────────────┐   ┌────────────────────────┐   ┌───────────────────────┐
│ Web (this repo)       │   │ Customer app (future)  │   │ Agent app (future)    │
│ Next.js App Router    │   │ Expo / React Native    │   │ Expo / React Native   │
│ landing + dashboard   │   │ tracking for end users │   │ delivery agents       │
└──────────┬────────────┘   └───────────┬────────────┘   └───────────┬───────────┘
           │  anon key + user session (JWT)                          │
           └───────────────────────┬──────────────────────────────────┘
                                   ▼
                    ┌───────────────────────────────┐
                    │ Supabase                      │
                    │  Auth · PostgreSQL + RLS      │
                    │  RPC: track_shipment()        │
                    └───────────────────────────────┘
```

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/app/[lang]/` | All pages, under a locale root segment (`fr`, `ar`). The root layout sets `lang` and `dir`. |
| `src/app/[lang]/(auth)/` | Login, registration, forgot / reset password. |
| `src/app/[lang]/dashboard/` | Company dashboard (overview, orders, customers, agents, employees, reports, billing, settings). |
| `src/app/auth/callback/` | Exchanges Supabase e-mail link codes for a session cookie (with open-redirect protection). |
| `src/proxy.ts` | Next 16 "proxy" (formerly middleware): locale redirect, Supabase session refresh, dashboard guard. |
| `src/i18n/` | Locale config + dictionaries. `fr.ts` is the source of truth; `ar.ts` is type-checked against it. |
| `src/lib/domain/` | **Framework-free** domain code (statuses + transitions, types, wilayas, tracking numbers). Shared with mobile later. |
| `src/lib/api/` | Typed Supabase calls that are reusable by the mobile apps. |
| `src/lib/supabase/` | Browser / server Supabase clients. Return `null` when env vars are missing. |
| `src/lib/demo/` | Fictional preview data for the dashboard UI. To be deleted once pages query the DB. |
| `supabase/migrations/` | SQL schema, triggers, RLS policies. |
| `supabase/tests/` | Tenant-isolation tests run by `npm run test:db`. |

## Internationalisation

* Routes are prefixed: `/fr/...` (LTR) and `/ar/...` (RTL). `/` redirects using
  the `NEXT_LOCALE` cookie, then `Accept-Language`.
* Layout uses Tailwind logical utilities (`ms-*`, `ps-*`, `start-*`, `end-*`),
  so the sidebar, tables and forms mirror automatically in Arabic.
* Tracking numbers, phone numbers and e-mails are rendered with `dir="ltr"` /
  `.ltr-nums` so they stay readable inside Arabic text.

## Multi-tenancy & security

* **Tenant = `companies` row.** Every operational table has `company_id`.
* **Membership** (`company_members`) links an auth user to a company with a
  role: `owner`, `admin`, `dispatcher`, `support`, `accountant`.
* **RLS on every table.** Policies call two `SECURITY DEFINER` helpers,
  `is_company_member(company_id)` and `has_company_role(company_id, roles[])`.
* **Composite foreign keys** `(id, company_id)` make it impossible for an order
  to reference another company's agent or customer, even with a forged payload.
* **Immutable tenant**: a trigger rejects any update that changes `company_id`.
* **Append-only history**: `order_status_events` rows are written only by a
  trigger; clients have no INSERT/UPDATE/DELETE right on it.
* **Status machine** enforced in SQL (`is_valid_status_transition`), mirroring
  `src/lib/domain/order-status.ts`.
* **Least privilege grants**: `anon` can read only `plans` and call
  `track_shipment`; `authenticated` gets only the verbs listed in the migration.
* **No secret keys in the client.** Only `NEXT_PUBLIC_SUPABASE_URL` and the
  anon key are used. The service-role key is not used anywhere yet.

### Policy matrix

| Table | owner | admin | dispatcher | support | accountant |
| --- | --- | --- | --- | --- | --- |
| companies | read, update | read, update | read | read | read |
| company_members | read; manage non-owners | read; manage non-owners | read | read | read |
| subscriptions, invoices | read | read | — | — | read |
| delivery_agents | CRUD | CRUD | read | read | read |
| customers | CRUD | CRUD | read, create, update | read, create, update | read |
| orders | CRUD | CRUD | read, create, update | read, update | read |
| order_status_events | read | read | read | read | read |

Company creation and membership inserts never come from clients:
`handle_new_user()` (trigger on `auth.users`) creates the company, the owner
membership and a 14-day trial from the sign-up metadata. Employee invitations
will be a server-side action using the service role (next phase).

### What the tests prove

`npm run test:db` creates a throwaway PostgreSQL cluster, loads a small stub of
Supabase's `auth` schema and roles, applies the migrations and runs
`supabase/tests/10_rls_isolation.sql` (15 groups of assertions: cross-tenant
reads/writes, composite FK, immutable tenant, status machine, forged history /
membership / subscription, per-role permissions, anonymous access, public
tracking). It is **not** a substitute for testing against a real Supabase
project, where `auth.uid()` comes from a verified JWT.

## Auth flow

1. **Register** → `supabase.auth.signUp` with company metadata → trigger creates
   the tenant → confirmation e-mail → `/auth/callback?next=/{lang}/dashboard`.
2. **Login** → `signInWithPassword` → session cookie (via `@supabase/ssr`).
3. **Forgot password** → `resetPasswordForEmail` → `/auth/callback?next=/{lang}/reset-password` → `updateUser({ password })`.
4. **Guard**: when Supabase is configured, `proxy.ts` redirects unauthenticated
   `/{lang}/dashboard/**` requests to `/{lang}/login?next=…`. When it is not
   configured, the dashboard is reachable in *preview mode* with demo data.

## Next phase: data layer

Replace `src/lib/demo/*` page by page with server-side queries through
`getServerSupabase()` (RLS applies automatically), and wire mutations
(create order, update status, agents, customers, settings) as Server Actions.
Forms already validate input and currently show an explicit "not saved" notice.
