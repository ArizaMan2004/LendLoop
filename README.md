# LendLoop

Neighborhood tool-lending board built with Next.js (App Router), TypeScript, Clerk, Convex and n8n.

Neighbors publish tools they are willing to lend, request a date range, and approve or decline requests on their own listings. n8n handles request notifications and daily overdue reminders. All access rules are enforced inside Convex.

## Scope

- Public landing page with the tagline, a read-only list of available tools (`name` and `category` only) and a Clerk-backed sign-in CTA.
- Authenticated dashboard with catalog, category filter, "My listings", "My requests", "Incoming requests" and an admin view.
- Users can create, edit and delete their own listings, request an available tool for a date range, and approve, decline or mark returned only on loans tied to their own tools.
- Admins can remove any listing, inspect all loans, toggle the Trusted Lender badge, promote or demote members, disable or re-enable accounts, and delete accounts after anonymizing their history.
- Clerk handles authentication. Convex verifies the Clerk JWT and enforces ownership and role checks server-side.
- Three exported n8n workflows: request/status notifications, daily overdue reminders, and a dedicated error workflow.
- English/Spanish UI. The locale is stored in `localStorage`; the server renders English first.

## Architecture

```mermaid
flowchart LR
  U[Browser<br/>Next.js App Router] -->|session cookie| C[Clerk]
  U -->|Convex queries and mutations| V[Convex deployment]
  V -->|verify Clerk JWT| C
  V -->|HMAC-signed POST| N1[n8n Workflow 01<br/>request and status events]
  N1 -->|notification| S[Notification sink<br/>Slack, Discord or mock]
  N2[n8n Workflow 02<br/>daily 09:00 UTC] -->|HMAC GET /api/n8n/overdue-loans| V
  N2 -->|reminder| S
  N2 -->|HMAC POST /api/n8n/reminder-status| V
  N1 -. failure .-> N3[n8n Workflow 03<br/>error handler]
  N2 -. failure .-> N3
  N3 -->|alert| A[Ops alert sink]
```

`src/proxy.ts` protects `/dashboard` with `clerkMiddleware`. The public page and the auth pages stay open.

### Repository layout

- `src/app/` - App Router routes: public landing, protected dashboard, and a shared `(auth)` route group for `/sign-in` and `/sign-up`.
- `src/components/landing/` - landing sections and the public tool board.
- `src/components/dashboard/` - catalog, listings, requests, admin panel and modals.
- `src/components/auth/` - custom Clerk panels with an animated sign-in/sign-up switch.
- `src/components/providers/` - Clerk, Convex and locale providers.
- `src/lib/` - typed EN/ES dictionaries, formatting helpers and shared types.
- `convex/schema.ts` - `users`, `tools`, `loans` and `automationLogs`, with the indexes used by the queries.
- `convex/lib/rbac.ts` - pure policy predicates for ownership, roles and date validation.
- `convex/lib/security.ts` - HMAC-SHA256 signing, replay-window checks, constant-time comparison, payload minimization and idempotency keys.
- `convex/http.ts` - authenticated HTTP actions consumed by n8n.
- `n8n/workflows/` - exported workflow JSON. No secrets or environment-specific URLs are stored in these files.
- `tests/` - Vitest suites for RBAC and security helpers.

## Local setup

Prerequisites: Node.js 20+, a Clerk application, a Convex account, and Docker (or n8n Cloud).

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the Clerk publishable and secret keys. The Convex CLI writes `NEXT_PUBLIC_CONVEX_URL` when the deployment is created. See the table below for the full list.

### 3. Configure Clerk

1. Copy the publishable key and secret key from **Clerk Dashboard -> Developers -> API keys** into `.env.local`.
2. Activate the Convex integration in Clerk and copy the Frontend API URL.
3. Confirm the `convex` JWT template exposes the claims used by `convex/users.ts`:

```json
{
  "aud": "convex",
  "email": "{{user.primary_email_address}}",
  "name": "{{user.full_name}}",
  "nickname": "{{user.username}}"
}
```

`aud` must be `convex`. Without `email`, `ADMIN_EMAILS` cannot match. Without `name` or `nickname`, users are stored as "Neighbor".

The sign-in and sign-up screens do not mount Clerk's prebuilt components. They use `useSignIn` and `useSignUp` directly, so the UI matches the rest of the app. The register form asks for first name, last name, username, email, password and password confirmation, then verifies the email with a 6-digit code.

Clerk test addresses such as `you+clerk_test@example.com` accept the fixed code `424242`.

### 4. Configure Convex

```bash
npx convex dev
```

Set the server-side variables on the deployment:

```bash
npx convex env set CLERK_FRONTEND_API_URL "https://your-instance.clerk.accounts.dev"
npx convex env set N8N_WEBHOOK_SECRET "your-32-byte-random-secret"
npx convex env set N8N_REQUEST_WEBHOOK_URL "https://your-public-n8n-host/webhook/lendloop-loan-events"
npx convex env set ADMIN_EMAILS "you@example.com"
# Same value as the Next.js CLERK_SECRET_KEY; used only by admin account deletion.
npx convex env set CLERK_SECRET_KEY "sk_test_your_key"
```

`N8N_REQUEST_WEBHOOK_URL` must be reachable from Convex. A local n8n instance needs a tunnel (`cloudflared tunnel --url http://localhost:5678` or `ngrok http 5678`) because Convex runs in the cloud. `CLERK_SECRET_KEY` on Convex is optional unless an admin deletes an account; the action fails closed with a clear error when it is missing.

Optional seed data and admin promotion:

```bash
npx convex run seed:seedDemoTools
npx convex run users:promoteToAdmin '{"email":"you@example.com"}'
```

### 5. Start n8n

```bash
docker compose --env-file .env.local up -d
```

Open `http://localhost:5678`, create the owner account, and import the workflows in this order:

1. `n8n/workflows/03-error-handler.json`
2. `n8n/workflows/01-request-notification.json`
3. `n8n/workflows/02-overdue-reminders.json`

Then select **LendLoop - 03 Error Handler** as the error workflow in workflows 01 and 02, and activate 01 and 02. The Compose file already sets `NODE_FUNCTION_ALLOW_BUILTIN=crypto` and `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`. The Code nodes need both.

If n8n runs locally, expose port `5678` through a tunnel and use the public URL for `N8N_REQUEST_WEBHOOK_URL`. n8n can reach the Convex cloud endpoint without a tunnel.

On n8n Cloud, `$env` access may be restricted. Use n8n Variables and replace `$env.NAME` with `$vars.NAME`, or self-host with the provided Compose file.

### 6. Run the app

```bash
npm run dev
npm test
npm run lint
npm run build
```

## Environment variables

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CONVEX_URL` | Next.js | Convex deployment URL written by `npx convex dev`. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js | Clerk publishable key. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Next.js | `/sign-in`; routes Clerk to the styled sign-in page. |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Next.js | `/sign-up`; routes Clerk to the styled sign-up page. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Next.js | `/dashboard` after sign-in. |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Next.js | `/dashboard` after sign-up. |
| `CLERK_SECRET_KEY` | Next.js server and Convex | Clerk secret key. Next.js uses it for Clerk; Convex uses it only for admin account deletion. Keep it out of the client bundle. |
| `CLERK_FRONTEND_API_URL` | Convex | Clerk Frontend API URL used as the JWT issuer. |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | Legacy alias for `CLERK_FRONTEND_API_URL`. |
| `ADMIN_EMAILS` | Convex | Comma-separated allowlist of admin emails. |
| `N8N_REQUEST_WEBHOOK_URL` | Convex | Public URL of Workflow 01's webhook. |
| `N8N_WEBHOOK_SECRET` | Convex and n8n | Shared secret for HMAC-SHA256 signing in both directions. |
| `CONVEX_SITE_URL` | n8n | Base URL for Convex HTTP actions (`https://<deployment>.convex.site`). |
| `N8N_NOTIFY_WEBHOOK_URL` | n8n | Notification sink for request and reminder messages. |
| `N8N_ALERT_WEBHOOK_URL` | n8n | Ops alert sink used by Workflow 03. |
| `NODE_FUNCTION_ALLOW_BUILTIN` | n8n | Must include `crypto` for the signing and verification nodes. |

## Security and data-minimization decisions

1. **Public projection.** `tools.listPublicAvailable` returns only `{ _id, name, category }` for available tools. Owner ids, names, descriptions and loan history never leave Convex on the public query.
2. **Server-enforced RBAC.** Every authenticated query and mutation calls `requireUser`; admin-only functions call `requireAdmin`. Ownership checks use the authenticated Convex user record, not client-supplied ids or role flags. `canEditTool`, `canRemoveTool`, `canRequestBorrow`, `canRespondToLoan`, `canChangeUserRole`, `canDisableUser` and `canDeleteUser` live in `convex/lib/rbac.ts` and are unit tested. `ADMIN_EMAILS` grants the admin role on sync. An admin granted by `ADMIN_EMAILS` cannot be demoted or deleted from the UI; remove the address from the variable instead. Admins granted manually can be demoted from the admin panel or with `npx convex run users:promoteToAdmin '{"email":"...","role":"user"}'`.
3. **Account moderation guardrails.** Disabling an account blocks every authenticated function through `requireUser`, marks the member's listings unavailable and declines their pending requests. It is rejected while the member has an approved loan, so no loan is left without a lender who can close it. Admins cannot demote, disable or delete themselves, and the last remaining admin cannot be demoted, disabled or deleted. Re-enabling an account restores its listings but never restores declined requests.
4. **Account deletion.** The admin action revokes the Clerk user first, then replaces the member's name, email and Clerk id, marks their listings as unavailable "Removed tool" rows, declines pending requests and keeps loans and automation logs for history. A Clerk `404` is treated as already deleted so seed and orphaned rows can be cleaned up. Deletion is rejected while the member has an approved loan. If Clerk deletion succeeds but anonymization fails, retrying the action is safe; if the Clerk secret is missing, the action fails before touching Convex data.
5. **Admin override.** Admins can remove any listing, including one with an approved loan. The loan row stays in place and renders as "Removed tool" so the lender can still close it; the overdue query skips loans whose tool no longer exists. Owners cannot delete a listing while an approved loan is active.
6. **Input validation.** Tool names and descriptions are trimmed and length-checked. Borrow dates must be valid `YYYY-MM-DD` calendar dates and `endDate` must be strictly later than `startDate`. A user cannot borrow their own tool, a tool that is already on loan, or create a second pending request for the same tool.
7. **Bidirectional HMAC-SHA256.** Convex signs outbound payloads as `${timestamp}.${body}`. n8n signs its overdue query as `${timestamp}.GET./api/n8n/overdue-loans` and its write-back as `${timestamp}.${rawBody}`. Both sides send `X-LendLoop-Timestamp` and `X-LendLoop-Signature: sha256=<hex>`.
8. **Replay protection.** Receivers reject timestamps outside a 5-minute window and compare signatures with a constant-time hex comparison. A missing `N8N_WEBHOOK_SECRET` fails closed: the HTTP actions return `500`, and `verifySignedRequest` rejects the request.
9. **Payload minimization.** The notification payload carries `eventId`, `eventType`, `loanId`, `toolName`, `status`, `startDate`, `endDate` and `recipientName`. It does not include email addresses, postal addresses, Clerk ids or the internal Convex user id.
10. **Idempotent write-backs.** Overdue reminders use `overdue:<loanId>:<YYYY-MM-DD>` as the idempotency key. `recordAutomationResultInternal` checks `automationLogs.by_idempotency_key`; a retry of an already-sent reminder returns `{ deduplicated: true }` and does not create another row.
11. **Visible failures.** HTTP nodes in n8n set `retryOnFail` with `maxTries: 3`. Workflows 01 and 02 attach the dedicated error workflow, which forwards a sanitized alert to `N8N_ALERT_WEBHOOK_URL`.
12. **Secret handling.** `.env*` files are ignored except `.env.example`. Workflow JSON references only `$env.*` values. There are no hardcoded keys, fallback secrets or deployment-specific URLs in the repository.
13. **Least-privilege n8n modules.** The container enables only the Node `crypto` builtin instead of all builtins.
14. **Automation activity.** Each loan stores the latest automation summary and timestamp. The UI shows entries such as "Reminder sent 2 days ago".

## Automation workflows

| Workflow | Trigger | What it does |
| :--- | :--- | :--- |
| `01-request-notification.json` | Webhook from Convex on `loan.requested`, `loan.approved`, `loan.declined` and `loan.returned` | Verifies the HMAC signature and replay window, formats a short message and posts it to `N8N_NOTIFY_WEBHOOK_URL`. Invalid signatures return `401`. |
| `02-overdue-reminders.json` | Daily schedule at 09:00 UTC | Signs a GET to `/api/n8n/overdue-loans`, sends one reminder per overdue loan, then signs an idempotent write-back to `/api/n8n/reminder-status`. |
| `03-error-handler.json` | n8n Error Trigger | Sanitizes the failed execution details and posts an alert to `N8N_ALERT_WEBHOOK_URL`. |

## Verification

```bash
npm test        # RBAC and HMAC/security unit suites
npm run lint
npx tsc --noEmit
npm run build
```

The following behavior was verified in a browser against a local Convex deployment:

- Public landing page with tagline and name/category-only tools.
- Sign-up with first name, last name, username, email, password confirmation and the 6-digit email code.
- Sign-in, animated mode switch, route protection and the dashboard after authentication.
- Create a tool, request it as a second user, approve it, mark it returned and see it available again.
- Admin access to all loans, removal of another user's listing, and the Trusted Lender toggle.
- Promotion and demotion, disabling and re-enabling an account, and refusal of self-demotion/self-disable and last-admin demotion.
- Deleting a test account through the admin panel: the Clerk user is revoked, the Convex row is anonymized, pending requests are declined and the member shows as "Deleted".
- Invalid HMAC signature returns `401`; a correctly signed request returns `200`.

The n8n workflows were also executed against the local Convex deployment with n8n 2.35.7 on Node 22. No Docker daemon was available, so n8n ran from an npm install instead of the Compose file. Workflow 01 returned `200` for a correctly signed `loan.returned` event and `401` for a bad signature and for a timestamp outside the replay window; the notification reached the sink with the minimized payload. Workflow 02 fetched the seeded overdue loan through the signed GET, sent the borrower reminder and wrote the signed status back to Convex; three consecutive runs left a single `automationLogs` row with an unchanged `createdAt`, confirming the idempotency check. The error workflow fired when that write-back failed and posted a sanitized alert with the workflow name, failing node and execution id to the alert sink. The schedule trigger was started manually in this test because waiting for 09:00 UTC was not practical.

The first Workflow 02 run exposed a real bug: the write-back node used `specifyBody: "raw"`, which is not a valid option in HTTP Request v4.2, so n8n sent an empty body and Convex correctly rejected the signature. The node now uses `contentType: "raw"` with `rawContentType` and the body expression. The successful write-back and idempotency check above were repeated after that fix.

## Design notes

The UI uses a near-black canvas (`#07080b`), amber accents (`#f97316`, `#fbbf24`) and emerald success states (`#10b981`). The glass utilities (`.fondo-portada`, `.vidrio`, `.vidrio-vivo`, `.ventana`, `.fondo-degradado`, `.texto-degradado`) live in `src/app/globals.css`. Motion uses a shared spring and respects `prefers-reduced-motion` through `MotionConfig reducedMotion="user"`.

## What I would change for production

1. **Secret management and rotation.** Move `N8N_WEBHOOK_SECRET` and Clerk keys into AWS Secrets Manager and encrypt them with KMS. Support a current and previous HMAC key so signing keys can rotate without dropping requests.
2. **Decouple delivery with a queue.** Write notification intent to a Convex outbox table and publish to SQS or Upstash. Consumers retry independently, and a dead-letter queue keeps poison messages out of the happy path.
3. **Per-user notification routing.** Store channel preferences and delivery addresses in a private table resolved only inside a worker. Do not send every event to a shared channel.
4. **Rate limiting and edge protections.** Put AWS WAF or an equivalent in front of `/api/n8n/*` and the auth routes, with per-IP and per-key limits and request size caps.
5. **Observability.** Emit structured logs and traces to Sentry or Datadog, alert on workflow failures and HTTP error rates, and run n8n on PostgreSQL with queue mode instead of SQLite.
6. **Reservation model.** Replace the single `isAvailable` boolean with date-range overlap checks and a calendar view so future bookings cannot collide.
7. **Account lifecycle.** Deletion is admin-only; add self-service deletion and a verified Clerk webhook for profile updates, plus a documented retention window for the anonymized loan and automation history.
8. **Immutable audit trail.** Keep an append-only table for every loan and admin action with actor, timestamp, channel and result. The current `automationLogs` table stores idempotency and the latest summary, not a full history.
9. **Integration tests.** Add contract tests that run Convex HTTP actions and the n8n workflows against a disposable stack, including replay, bad-signature and retry cases.
