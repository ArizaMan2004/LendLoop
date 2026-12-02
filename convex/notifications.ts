import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";
import {
  buildMinimizedNotificationPayload,
  signPayload,
} from "./lib/security";

export const dispatchLoanEvent = internalAction({
  args: {
    eventId: v.string(),
    eventType: v.union(
      v.literal("loan.requested"),
      v.literal("loan.approved"),
      v.literal("loan.declined"),
      v.literal("loan.returned"),
    ),
    loanId: v.id("loans"),
    toolName: v.string(),
    status: v.string(),
    startDate: v.string(),
    endDate: v.string(),
    recipientName: v.string(),
    recipientUserId: v.string(),
  },
  handler: async (ctx, args) => {
    const webhookUrl = process.env.N8N_REQUEST_WEBHOOK_URL;
    const secret = process.env.N8N_WEBHOOK_SECRET;

    if (!webhookUrl || !secret) {
      await ctx.runMutation(internal.loans.recordAutomationResultInternal, {
        loanId: args.loanId,
        idempotencyKey: args.eventId,
        eventType: args.eventType,
        status: "skipped",
        channel: "n8n-webhook",
        summary: "Webhook not configured",
      });
      return { ok: false, skipped: true };
    }

    const payload = buildMinimizedNotificationPayload(args);
    const body = JSON.stringify(payload);
    const timestamp = String(Date.now());
    const signature = await signPayload(secret, timestamp, body);

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-LendLoop-Timestamp": timestamp,
          "X-LendLoop-Signature": signature,
        },
        body,
      });

      if (!response.ok) {
        throw new Error(`n8n responded with HTTP ${response.status}`);
      }

      const labelMap: Record<typeof args.eventType, string> = {
        "loan.requested": "Request notification sent",
        "loan.approved": "Approval notification sent",
        "loan.declined": "Decline notification sent",
        "loan.returned": "Return notification sent",
      };

      await ctx.runMutation(internal.loans.recordAutomationResultInternal, {
        loanId: args.loanId,
        idempotencyKey: args.eventId,
        eventType: args.eventType,
        status: "sent",
        channel: "n8n-webhook",
        summary: labelMap[args.eventType],
      });

      return { ok: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      await ctx.runMutation(internal.loans.recordAutomationResultInternal, {
        loanId: args.loanId,
        idempotencyKey: args.eventId,
        eventType: args.eventType,
        status: "failed",
        channel: "n8n-webhook",
        summary: `Webhook failed: ${message.slice(0, 100)}`,
      });
      return { ok: false, error: message };
    }
  },
});
