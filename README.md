# NEXORA

Multi-tenant logistics SaaS for delivery companies in Algeria. Each delivery
company that subscribes gets its own private dashboard to manage orders,
delivery agents, employees and customers. NEXORA provides the software, the
hosting, the tracking infrastructure and the customer app. It does not deliver
anything itself.

**Stack:** Next.js 16 (App Router, Turbopack, Cache Components) · TypeScript ·
Tailwind CSS 4 · Supabase (PostgreSQL, Auth, RLS) · French (LTR) and Arabic (RTL).

## Project status (phase 1)

| Area | Status |
| --- | --- |
| Landing page (hero, features, how it works, pricing, contact) | ✅ Built. The contact form opens the visitor's mail client (`mailto:`), so no backend is involved. |
| Auth pages (register, login, forgot / reset password) | ✅ UI and validation built and wired to Supabase Auth. ⚠️ **Not yet tested against a live Supabase project.** Submit buttons stay disabled until env vars are set. |
| Dashboard UI (overview, orders, customers, agents, employees, reports, billing, settings) | ✅ Built, responsive, FR/AR. ⚠️ Shows **demo data** with a visible banner. It does not read the database yet. |
| Order management (create form, filters, detail page, status update) | ✅ UI, validation, tracking-number preview and the status state machine are built. ⚠️ Saving is **not connected**: submitting shows an explicit "not saved" notice. |
| Database schema + RLS | ✅ Migration written and **tested on local PostgreSQL 16** (`npm run test:db`, 15 isolation checks). ⚠️ Not yet applied to a hosted Supabase project. |
| Customer mobile app | 📐 Architecture prepared ([docs/MOBILE_APP.md](docs/MOBILE_APP.md)). The app itself is not built. |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the tenancy model, the RLS
policy matrix and the auth flow.

## Run locally

Requirements: Node.js ≥ 20.9 and npm.

```bash
npm install
npm run dev            # http://localhost:3000 → redirects to /fr (or /ar)
```

Without Supabase variables the app runs in **preview mode**: every page renders,
auth forms validate locally but cannot submit, and the dashboard is open and
shows demo data.

Useful URLs: `/fr`, `/ar`, `/fr/register`, `/fr/login`, `/fr/dashboard`,
`/fr/dashboard/orders`, `/fr/dashboard/orders/new`, `/ar/dashboard`.

### Production build

```bash
npm run build && npm start
```

### Quality checks

```bash
npm run lint
npm run typecheck
npm run test:db        # needs PostgreSQL ≥ 15 binaries (initdb/pg_ctl/psql); no Docker required
```

## Connect Supabase

1. Create a project at supabase.com.
2. Apply the schema: either paste
   `supabase/migrations/20261129000000_init_multitenant.sql` into the SQL editor,
   or use the Supabase CLI (`supabase link` then `supabase db push`).
3. Under **Authentication → URL configuration**, set the Site URL (for example
   `http://localhost:3000`) and add `http://localhost:3000/auth/callback` to
   the redirect URLs.
4. Copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
   ```
5. Restart `npm run dev`. Registration now creates a company, an owner
   membership and a 14-day trial (via the `handle_new_user` trigger), and
   `/dashboard` requires a login.

Never put the **service-role** key in a `NEXT_PUBLIC_*` variable or commit
it. `.env*` files are git-ignored, except `.env.example`.

## Next steps

1. Run the auth flows against a real Supabase project (sign-up, e-mail
   confirmation, login, password reset) and fix any issues that turn up.
2. Replace `src/lib/demo` with server-side queries and Server Actions (create
   order, update status, agents, customers, settings), page by page.
3. Load the signed-in user's real company and role into the dashboard shell,
   and hide actions the role is not allowed to perform.
4. Employee invitations (server-side, service role), CSV export, order import.
5. Billing: payment provider (CIB / Edahabia), invoice generation.
6. Public tracking page and the Expo customer app.
7. Rate limiting for `track_shipment`, audit logs, and E2E tests (Playwright).

## Notes

* Pricing figures on the landing page are placeholders for the launch phase.
* The default contact e-mail is `contact@example.com`. Set
  `NEXT_PUBLIC_CONTACT_EMAIL`.
* No national flags or political symbols are used in the brand identity.
