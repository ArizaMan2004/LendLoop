# LendLoop — Neighborhood Tool Library

> *"Borrow what you need. Lend what you don't."*

**LendLoop** is a full-stack neighborhood tool-lending board built with **Next.js (App Router)**, **TypeScript**, **Clerk**, **Convex**, and **n8n** workflow automation. Neighbors publish the tools they don't use, request exact date ranges, approve or decline their own requests, and a signed n8n pipeline handles notifications and overdue reminders without exposing personal data.

This repository was built as the Fluence International full-stack take-home assignment. It ships an English/Spanish interface and an "Obsidian Glassmorphism" dark visual system.

---

## Requirement Coverage

| Requirement | Where it lives |
| :--- | :--- |
| Public tagline + read-only available tools (name & category only) | `src/components/landing/HeroSection.tsx` → `convex/tools.ts` `listPublicAvailable` |
| "Sign in to lend or borrow" wired to Clerk | `src/components/landing/*`, `src/app/(auth)/sign-in/[[...sign-in]]/page.tsx`, `src/proxy.ts` |
| Custom, styled sign-in / sign-up screens | `src/components/auth/{AuthShell,LoginPanel,RegisterPanel}.tsx` |
| List a tool (name, category, condition, description) | `convex/tools.ts` `create`, `src/components/dashboard/CreateToolModal.tsx` |
| Edit / delete only your own listings | `convex/tools.ts` `update` / `remove`, `convex/lib/rbac.ts`, `src/components/dashboard/ListingCard.tsx` |
| Request a tool for a date range | `convex/loans.ts` `requestBorrow`, `src/components/dashboard/BorrowRequestModal.tsx` |
| Approve / decline requests on your own tools | `convex/loans.ts` `respondToRequest`, `canRespondToLoan`, `src/components/dashboard/RequestCard.tsx` |
| Mark an approved loan as returned | `convex/loans.ts` `markReturned`, `canMarkLoanReturned` |
| All tools with availability + category filter | `convex/tools.ts` `listCatalog`, `src/components/dashboard/DashboardView.tsx` |
| "My listings", "My requests", "Incoming requests" views | `DashboardView` tabs, `tools.listMine`, `loans.listMyRequests`, `loans.listIncomingRequests` |
| Admin: remove any listing, view all loans, mark Trusted Lender | `canRemoveTool`, `loans.listAllForAdmin`, `users.setTrustedLender`, `src/components/dashboard/AdminPanel.tsx` |
| RBAC enforced inside Convex (not only UI) | `convex/lib/auth.ts`, `convex/lib/rbac.ts` |
| Request/status notification workflow | `n8n/workflows/01-request-notification.json`, `convex/notifications.ts` |
| Daily overdue reminders + write-back | `n8n/workflows/02-overdue-reminders.json`, `convex/http.ts` |
| Signed webhooks in both directions | `convex/lib/security.ts` (HMAC-SHA256, replay window, constant-time compare) |
| Idempotent reminder write-backs | `buildReminderIdempotencyKey`, `recordAutomationResultInternal`, `automationLogs.by_idempotency_key` |
| Retries + visible failures | `retryOnFail` / `maxTries` on n8n HTTP nodes, `03-error-handler.json` |
| Bonus: recent automation activity per loan | `lastAutomationSummary` / `lastAutomationAt` surfaced in `RequestCard` |
| Deliverables: repo, exported workflows, docker-compose, README | This repository |

---

## Architecture Overview

```
Browser (Next.js App Router + Clerk)
   │
   ├─ Public landing  ──────► Convex `tools:listPublicAvailable` (name + category only)
   │
   └─ /dashboard (protected by src/proxy.ts)
        └─ Authenticated workspace ──► Convex queries & mutations (server-enforced RBAC)
              │
              └─ Convex `notifications:dispatchLoanEvent` (internalAction)
                     │  HMAC-SHA256 signed + minimized payload
                     ▼
                  n8n Workflow 01 (Request & Status Notifications)
                     │
                  n8n Workflow 02 (Daily Overdue Reminders)
                     ├─ GET  /api/n8n/overdue-loans   (HMAC-signed)
                     └─ POST /api/n8n/reminder-status (HMAC-signed + idempotent write-back)
                  n8n Workflow 03 (Error Handler → Ops Alert Webhook)
```

### Key Directories & Files

- `src/app/` — App Router routes: public landing (`/`), protected workspace (`/dashboard`), and a `(auth)` route group with `/sign-in` and `/sign-up` sharing one persistent, animated shell.
- `src/components/landing/` — Obsidian Glassmorphism landing sections (header, hero + live board, capability strip, "why it exists", accordion "how it works", build decisions, desktop/phone showcase, FAQ, footer).
- `src/components/dashboard/` — Workspace UI: stats strip, animated tabs, catalog/listings/requests/incoming/admin, create and borrow modals.
- `src/components/auth/` — `AuthShell` plus custom `LoginPanel` / `RegisterPanel` built on Clerk's Signal-based hooks. The shell renders an animated sign-in ⇄ create-account switch (`layoutId` pill + cross-faded panel) and the register form collects first/last name, username, email, password twice (each with its own visibility toggle), then verifies the email with a resendable 6-digit code.
- `src/components/providers/` — `ClerkProvider` dark appearance, `ConvexProviderWithClerk`, and the `I18nProvider` locale store.
- `src/components/motion/` — Shared Framer Motion primitives (`SPRING_TRANSITION`, `GlassCard`, `SpringButton`, `GlassModal`, `SegmentedTabs`).
- `src/components/ui/` — `Logo`, `LanguageToggle`, badges, and the `Ventana` window chrome used by the live board.
- `src/lib/` — Typed EN/ES dictionaries, formatting helpers, shared types, and class-name utilities.
- `convex/schema.ts` — Tables for `users`, `tools`, `loans`, and `automationLogs` with targeted indexes.
- `convex/lib/rbac.ts` — Pure RBAC policy predicates enforced inside Convex functions (`tools.ts`, `loans.ts`, `users.ts`).
- `convex/lib/security.ts` — Web Crypto HMAC-SHA256 signing, replay-window verification, constant-time comparison, data-minimized payload builder, and deterministic idempotency keys.
- `convex/http.ts` — Authenticated HTTP actions for n8n (`/api/n8n/overdue-loans` and `/api/n8n/reminder-status`).
- `n8n/workflows/` — Exported n8n workflow JSON (`01-request-notification.json`, `02-overdue-reminders.json`, `03-error-handler.json`) with zero hardcoded secrets.
- `tests/` — Vitest unit suites for RBAC predicates and HMAC/security helpers.

---

## Design System

The UI follows the "Obsidian Glassmorphism" annex: a near-black canvas (`#07080b`), amber/orange accents (`#f97316`, `#fbbf24`), emerald success states (`#10b981`), frosted glass surfaces, and soft radial glows.

- **Tokens & utilities** — `src/app/globals.css` defines Tailwind v4 utilities: `.fondo-portada`, `.vidrio`, `.vidrio-vivo`, `.ventana`, `.fondo-degradado`, `.texto-degradado`.
- **Motion** — `whileInView` reveals (once), `AnimatePresence` height accordions, `layoutId` for the active tab and language pill, hover lift `y: -3, scale: 1.01`, tap `scale: 0.97`, and a shared spring (`stiffness: 380`, `damping: 30`, `mass: 0.8`).
- **Reduced motion** — `MotionConfig reducedMotion="user"` is applied at the provider level, so all animations respect the OS preference.
- **Internationalization** — `src/lib/i18n/dictionaries.ts` holds typed EN/ES dictionaries. `I18nProvider` defaults to English on the server, restores the saved locale from `localStorage` (`lendloop-locale`), and otherwise detects Spanish from the browser after hydration. `LanguageToggle` switches instantly without a reload.

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Where Used | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CONVEX_URL` | Next.js | Convex deployment URL (written by `npx convex dev`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js | Clerk publishable key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Next.js | `/sign-in` — required so Clerk sends users to the styled page |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Next.js | `/sign-up` — required so Clerk sends users to the styled page |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Next.js | `/dashboard` after sign-in |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Next.js | `/dashboard` after sign-up |
| `CLERK_SECRET_KEY` | Next.js server | Clerk secret key (never expose to the client) |
| `CLERK_FRONTEND_API_URL` | Convex Env | Clerk Frontend API URL from the Convex integration (the JWT `iss`) |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex Env | Legacy alias for `CLERK_FRONTEND_API_URL`; both are accepted |
| `ADMIN_EMAILS` | Convex Env | Comma-separated allowlist of admin emails promoted on sync |
| `N8N_REQUEST_WEBHOOK_URL` | Convex Env | n8n Webhook URL for Workflow 01 (`/webhook/lendloop-loan-events`) |
| `N8N_WEBHOOK_SECRET` | Convex + n8n | Shared 32+ byte secret used to sign & verify all webhook traffic |
| `CONVEX_SITE_URL` | n8n Env | Convex HTTP Actions base URL (`https://<deployment>.convex.site`) |
| `N8N_NOTIFY_WEBHOOK_URL` | n8n Env | Notification sink URL (Slack/Discord/Mock webhook) |
| `N8N_ALERT_WEBHOOK_URL` | n8n Env | Ops alert sink URL for Workflow 03 Error Handler |
| `NODE_FUNCTION_ALLOW_BUILTIN` | n8n Env | Set to `crypto` so Code nodes can sign/verify HMAC payloads |

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

Requires Node.js 20+.

### 2. Configure Clerk

The integration is already coded (`src/proxy.ts`, `src/components/providers/Providers.tsx`, `convex/auth.config.ts`, and the custom auth panels). You only need to connect it to your Clerk application:

1. Open the Clerk Dashboard for the application you want to use.
2. Go to **Developers → API keys** and copy:
   - **Publishable key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - **Secret key** → `CLERK_SECRET_KEY`
3. Go to the [Convex integration setup](https://dashboard.clerk.com/apps/setup/convex) and select **Activate Convex integration**. Copy the **Frontend API URL**.
4. Make sure the generated `convex` JWT template includes the claims this app reads. In **Sessions → Claims** (or **JWT templates → convex**), the claims should include:

   ```json
   {
     "aud": "convex",
     "email": "{{user.primary_email_address}}",
     "name": "{{user.full_name}}",
     "nickname": "{{user.username}}"
   }
   ```

   `aud: "convex"` is required by Convex. `email` and `name`/`nickname` are used by `users.syncCurrentUser`; without them every user appears as "Neighbor" and `ADMIN_EMAILS` cannot match.

5. Copy the **Frontend API URL**; you will set it on the Convex deployment in the next section.

   > The code also accepts `CLERK_JWT_ISSUER_DOMAIN` for compatibility with older Convex docs.

The sign-in and sign-up pages use Clerk's Signal-based hooks directly (`useSignIn`, `useSignUp`), so no prebuilt component is mounted. Both pages live under the `(auth)` route group and share `AuthShell`, which keeps the animated mode switch mounted while the URL changes. The register form collects first name, last name, **username** (this Clerk instance requires one), email, password and password confirmation — with a live match indicator and independent show/hide toggles — then verifies the email with a 6-digit code and supports resending it.

> **Creating test accounts without an inbox:** use a Clerk test email such as `you+clerk_test@example.com` and the fixed code `424242`. Regular addresses receive a real verification email.

### 3. Configure Convex

1. Start Convex and link your project (this writes `NEXT_PUBLIC_CONVEX_URL` to `.env.local`):

   ```bash
   npx convex dev
   ```

   If this first push stops because `CLERK_FRONTEND_API_URL` is not set yet, that is expected: the deployment is created and `.env.local` is written. Continue with step 2, then rerun `npx convex dev`.

2. Set the Convex server-side variables:

   ```bash
   npx convex env set CLERK_FRONTEND_API_URL "https://your-instance.clerk.accounts.dev"
   npx convex env set N8N_WEBHOOK_SECRET "your-32-byte-random-secret"
   npx convex env set N8N_REQUEST_WEBHOOK_URL "https://your-public-n8n-host/webhook/lendloop-loan-events"
   npx convex env set ADMIN_EMAILS "your-admin@example.com"
   ```

   > **Important:** Convex dev deployments run in the cloud, so `N8N_REQUEST_WEBHOOK_URL` cannot be `http://localhost:5678`. Expose local n8n with a tunnel (for example `cloudflared tunnel --url http://localhost:5678` or `ngrok http 5678`) and use the public `/webhook/lendloop-loan-events` URL, or use n8n Cloud.

3. Rerun Convex so the auth config is pushed:

   ```bash
   npx convex dev
   ```

4. *(Optional)* Seed sample available tools for the public board:

   ```bash
   npx convex run seed:seedDemoTools
   ```

5. *(Optional)* Promote an existing signed-in user to `admin` via CLI:

   ```bash
   npx convex run users:promoteToAdmin '{"email":"neighbor@example.com"}'
   ```

### 4. Start n8n (Docker or n8n Cloud)

Using Docker Compose (reads `.env` / `.env.local` or shell env vars):

```bash
docker compose --env-file .env.local up -d
```

Then:

1. Open `http://localhost:5678` and create the n8n owner account.
2. Import the workflows from `n8n/workflows/` **in this order**:
   1. `03-error-handler.json`
   2. `01-request-notification.json`
   3. `02-overdue-reminders.json`
3. In the settings of workflows `01` and `02`, select **LendLoop - 03 Error Handler** as the **Error Workflow**.
4. Activate workflows `01` and `02`.
5. Confirm the container has `NODE_FUNCTION_ALLOW_BUILTIN=crypto` and `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` (both are in `docker-compose.yml`). Without `crypto`, the Code nodes that sign HMAC payloads fail.
6. If n8n runs locally, expose port `5678` through a tunnel and use that public URL for `N8N_REQUEST_WEBHOOK_URL` (see step 3.2). n8n itself can reach the Convex cloud endpoint without a tunnel.

> If you run n8n with **Task Runners**, also set `NODE_FUNCTION_ALLOW_BUILTIN=crypto` on the runner service.
>
> For **n8n Cloud**, `$env` access may be blocked. Either self-host with the provided Compose file (recommended for this assignment) or create n8n **Variables** and replace `$env.NAME` with `$vars.NAME` in the workflows.

### 5. Run Next.js & Tests

```bash
npm run dev     # http://localhost:3000
npm test        # RBAC + HMAC/security unit suites
npm run lint
npm run build
```

---

## Verification Checklist

- [x] `npm test` — RBAC and HMAC/security unit tests pass.
- [x] `npm run lint` and `npm run build` — no errors.
- [x] Public page shows the tagline and only tool name + category (no owner data).
- [x] "Sign in to lend or borrow" opens the styled `/sign-in` page; "Create an account" opens `/sign-up`, and the animated switch between both modes is visible and keyboard-accessible.
- [x] Register form requires first/last name, username, email, password + confirmation, validates the match, and lets you reveal either password.
- [x] A signed-in user can list a tool and see it in "My listings" and the catalog.
- [x] A second user can request a tool for a date range; the owner sees it under "Incoming requests".
- [x] The owner can approve then mark an approved loan as returned; the tool becomes available again.
- [x] The catalog shows availability and filters by category, with client-side search.
- [x] Admin (email in `ADMIN_EMAILS`) sees the Admin tab, all loans, can remove another user's listing, and can toggle Trusted Lender.
- [x] EN/ES switch updates the landing, auth and dashboard copy and persists across reloads.
- [ ] n8n Workflow 01 runs on a request/status change and the execution shows a valid signature.
- [ ] n8n Workflow 02 fetches overdue loans, sends reminders, and writes back `sent` status.
- [ ] Re-running Workflow 02 on the same day does not create duplicate reminder logs (idempotency key `overdue:<loanId>:<YYYY-MM-DD>`).
- [ ] A forced n8n failure triggers Workflow 03 and posts to `N8N_ALERT_WEBHOOK_URL`.
- [x] An invalid HMAC signature returns `401` from `/api/n8n/overdue-loans` (verified against the live Convex site: bad signature → `401`, valid signature → `200`).

The remaining n8n items are unchecked because this environment had no Docker daemon, so the workflows could not be executed here. Their JSON is validated and imports cleanly; the HMAC round-trip is covered by unit tests and the endpoint itself was verified live.

---

## Security & Data-Minimization Decisions

1. **Public View Projection (`tools:listPublicAvailable`):** Unauthenticated visitors receive **only** `{ _id, name, category }`. Owner IDs, names, emails, and loan history never leave Convex on public queries.
2. **Server-Enforced RBAC (`convex/lib/rbac.ts` + `convex/lib/auth.ts`):** Every mutation and authenticated query validates `ctx.auth.getUserIdentity()` and checks ownership/role inside Convex—never trusting client-submitted user IDs or role flags.
   - `user`: can edit/delete only their own tools, request loans on others' available tools, and approve/decline/mark-returned only on loans for their own tools.
   - `admin`: assigned strictly server-side (`ADMIN_EMAILS` or `internalMutation`), can view all loans, remove any non-active listing, and toggle `Trusted Lender` badges.
   - Return confirmation is restricted to the tool owner (`lenderId`) so borrowers cannot unilaterally close an active loan.
3. **Bidirectional HMAC-SHA256 & Replay Protection (`convex/lib/security.ts`):**
   - Outbound webhooks (`Convex → n8n`) and inbound callbacks (`n8n → Convex HTTP`) sign `${timestamp}.${body}` using HMAC-SHA256 (`X-LendLoop-Signature` + `X-LendLoop-Timestamp`).
   - Receivers enforce a 5-minute replay window and constant-time comparison (`timingSafeEqualHex`).
4. **Payload Data Minimization:** Notification payloads carry only `{ eventId, eventType, loanId, toolName, status, startDate, endDate, recipientName, recipientUserId }` — omitting emails, addresses, and database internals.
5. **Idempotent Write-Backs:** Daily overdue reminders compute a deterministic `reminderKey` (`overdue:<loanId>:<YYYY-MM-DD>`). Convex checks `automationLogs` by `by_idempotency_key`; retries return `200 OK { deduplicated: true }` without creating duplicate reminder logs or overwriting history.
6. **Zero Silent Failures:** Outbound and HTTP nodes in n8n enable retries (`maxTries: 3`), and Workflows `01` & `02` attach `03-error-handler.json` (`Error Trigger`) to forward sanitized failure alerts to `N8N_ALERT_WEBHOOK_URL`.
7. **Least-Privilege n8n Modules:** The container only enables the Node `crypto` builtin (`NODE_FUNCTION_ALLOW_BUILTIN=crypto`) instead of allowing all modules, and env access is explicitly enabled for the workflow expressions (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`).
8. **Secrets Stay Out of Git:** `.env*` files are ignored except `.env.example`; workflow JSON references only `$env.*`, and the repo contains no hardcoded keys.

---

## What I Would Change for Production

1. **Clerk Webhook Synchronization:** Add a verified Clerk webhook (`svix`) to sync profile updates and account deletions/deactivations immediately instead of only on active session mount.
2. **Per-User Notification Routing & Preferences:** Store opt-in notification channel preferences (e.g., email/Slack/SMS) securely in a separate private table and resolve delivery addresses only inside a dedicated outbound worker rather than sharing a single webhook sink.
3. **Overlap & Conflict Protection:** Enforce date-range overlap checks across future approved bookings (supporting advance reservations rather than single-boolean `isAvailable` locking) and add rate limiting on `/api/n8n/*` HTTP endpoints.
4. **Observability & Secret Rotation:** Support dual-key HMAC verification (`current` + `previous` secret) for zero-downtime key rotation, ship structured logs to Sentry/Datadog, and back n8n with PostgreSQL + queue mode instead of SQLite.
5. **Managed Secrets & Hosting:** Move Clerk/Convex/n8n secrets into a managed secret store (AWS Secrets Manager, Doppler, etc.), put n8n behind HTTPS, and restrict the webhook endpoint to the Convex deployment's egress IPs.
6. **Audit Trail:** Persist a per-event automation history (not just the latest summary) and expose it to admins with actor, timestamp, and delivery channel for every loan action.
