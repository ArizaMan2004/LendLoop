import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { httpAction } from "./_generated/server";
import {
  buildReminderIdempotencyKey,
  verifySignedRequest,
} from "./lib/security";

const http = httpRouter();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function webhookSecret(): string | null {
  return process.env.N8N_WEBHOOK_SECRET?.trim() || null;
}

/**
 * GET /api/n8n/overdue-loans
 * Authenticated via HMAC-SHA256 signature over `<timestamp>.GET./api/n8n/overdue-loans`.
 */
http.route({
  path: "/api/n8n/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const secret = webhookSecret();
    if (!secret) {
      return jsonResponse(
        { error: "Server misconfigured: N8N_WEBHOOK_SECRET is not set" },
        500,
      );
    }
    const verification = await verifySignedRequest({
      secret,
      signatureHeader: request.headers.get("X-LendLoop-Signature"),
      timestampHeader: request.headers.get("X-LendLoop-Timestamp"),
      body: "GET./api/n8n/overdue-loans",
    });

    if (!verification.ok) {
      return jsonResponse({ error: verification.reason }, 401);
    }

    const loans = await ctx.runQuery(
      internal.loans.getOverdueLoansInternal,
      {},
    );
    return jsonResponse({ loans, count: loans.length }, 200);
  }),
});

/**
 * POST /api/n8n/reminder-status
 * Idempotent write-back endpoint signed with HMAC-SHA256 over `<timestamp>.<rawBody>`.
 */
http.route({
  path: "/api/n8n/reminder-status",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = webhookSecret();
    if (!secret) {
      return jsonResponse(
        { error: "Server misconfigured: N8N_WEBHOOK_SECRET is not set" },
        500,
      );
    }
    const rawBody = await request.text();

    const verification = await verifySignedRequest({
      secret,
      signatureHeader: request.headers.get("X-LendLoop-Signature"),
      timestampHeader: request.headers.get("X-LendLoop-Timestamp"),
      body: rawBody,
    });

    if (!verification.ok) {
      return jsonResponse({ error: verification.reason }, 401);
    }

    let parsed: {
      loanId?: string;
      reminderKey?: string;
      status?: "sent" | "failed";
      channel?: string;
      summary?: string;
    };
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: "Invalid JSON payload" }, 400);
    }

    if (!parsed.loanId || (parsed.status !== "sent" && parsed.status !== "failed")) {
      return jsonResponse(
        { error: "Missing required fields: loanId and status ('sent' | 'failed')" },
        400,
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const idempotencyKey =
      parsed.reminderKey?.trim() ||
      buildReminderIdempotencyKey(parsed.loanId, today);

    try {
      const result = await ctx.runMutation(
        internal.loans.recordAutomationResultInternal,
        {
          loanId: parsed.loanId as Id<"loans">,
          idempotencyKey,
          eventType: "loan.overdue_reminder",
          status: parsed.status,
          channel: parsed.channel?.trim() || "n8n-overdue-cron",
          summary: parsed.summary?.trim() || "Reminder sent",
        },
      );
      return jsonResponse({ ok: true, ...result }, 200);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Write-back failed";
      return jsonResponse({ error: message }, 400);
    }
  }),
});

export default http;
