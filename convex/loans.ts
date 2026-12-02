import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type QueryCtx,
} from "./_generated/server";
import { requireAdmin, requireUser } from "./lib/auth";
import {
  canMarkLoanReturned,
  canRequestBorrow,
  canRespondToLoan,
  isValidDateRange,
} from "./lib/rbac";

function todayUtcYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

async function enrichLoans(ctx: QueryCtx, loans: Doc<"loans">[]) {
  const toolIds = [...new Set(loans.map((l) => l.toolId))];
  const userIds = [
    ...new Set(loans.flatMap((l) => [l.lenderId, l.borrowerId])),
  ];

  const [tools, users] = await Promise.all([
    Promise.all(toolIds.map((id) => ctx.db.get(id))),
    Promise.all(userIds.map((id) => ctx.db.get(id))),
  ]);

  const toolMap = new Map(tools.filter(Boolean).map((t) => [t!._id, t!]));
  const userMap = new Map(users.filter(Boolean).map((u) => [u!._id, u!]));
  const today = todayUtcYmd();

  return loans
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((loan) => {
      const tool = toolMap.get(loan.toolId);
      const lender = userMap.get(loan.lenderId);
      const borrower = userMap.get(loan.borrowerId);
      return {
        _id: loan._id,
        toolId: loan.toolId,
        toolName: tool?.name ?? "Removed tool",
        toolCategory: tool?.category ?? "other",
        lenderName: lender?.name ?? "Neighbor",
        lenderTrusted: lender?.trustedLender ?? false,
        borrowerName: borrower?.name ?? "Neighbor",
        startDate: loan.startDate,
        endDate: loan.endDate,
        status: loan.status,
        isOverdue: loan.status === "approved" && loan.endDate < today,
        lastAutomationSummary: loan.lastAutomationSummary ?? null,
        lastAutomationAt: loan.lastAutomationAt ?? null,
        createdAt: loan.createdAt,
        returnedAt: loan.returnedAt ?? null,
      };
    });
}

export const requestBorrow = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new ConvexError("Tool not found.");
    }

    const permission = canRequestBorrow(currentUser, tool);
    if (!permission.allowed) {
      throw new ConvexError(permission.reason ?? "Forbidden.");
    }

    if (!isValidDateRange(args.startDate, args.endDate)) {
      throw new ConvexError("Please choose a valid start and end date.");
    }

    const existingForTool = await ctx.db
      .query("loans")
      .withIndex("by_tool", (q) => q.eq("toolId", args.toolId))
      .collect();
    const alreadyPending = existingForTool.some(
      (loan) =>
        loan.borrowerId === currentUser._id && loan.status === "pending",
    );
    if (alreadyPending) {
      throw new ConvexError(
        "You already have a pending borrow request for this tool.",
      );
    }

    const now = Date.now();
    const loanId = await ctx.db.insert("loans", {
      toolId: tool._id,
      lenderId: tool.ownerId,
      borrowerId: currentUser._id,
      startDate: args.startDate,
      endDate: args.endDate,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    const owner = await ctx.db.get(tool.ownerId);
    await ctx.scheduler.runAfter(0, internal.notifications.dispatchLoanEvent, {
      eventId: `loan.requested:${loanId}:${now}`,
      eventType: "loan.requested",
      loanId,
      toolName: tool.name,
      status: "pending",
      startDate: args.startDate,
      endDate: args.endDate,
      recipientName: owner?.name ?? "Neighbor",
      recipientUserId: tool.ownerId,
    });

    return loanId;
  },
});

export const respondToRequest = mutation({
  args: {
    loanId: v.id("loans"),
    decision: v.union(v.literal("approve"), v.literal("decline")),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);
    const loan = await ctx.db.get(args.loanId);
    if (!loan) {
      throw new ConvexError("Loan request not found.");
    }
    if (!canRespondToLoan(currentUser, loan)) {
      throw new ConvexError(
        "Forbidden: only the tool owner can respond to pending requests.",
      );
    }

    const tool = await ctx.db.get(loan.toolId);
    if (!tool) {
      throw new ConvexError("Tool no longer exists.");
    }

    const now = Date.now();
    const nextStatus = args.decision === "approve" ? "approved" : "declined";

    if (nextStatus === "approved") {
      if (!tool.isAvailable) {
        throw new ConvexError("Tool is already loaned out.");
      }
      await ctx.db.patch(tool._id, { isAvailable: false, updatedAt: now });
    }

    await ctx.db.patch(loan._id, {
      status: nextStatus,
      updatedAt: now,
    });

    const borrower = await ctx.db.get(loan.borrowerId);
    const eventType =
      nextStatus === "approved" ? "loan.approved" : "loan.declined";

    await ctx.scheduler.runAfter(0, internal.notifications.dispatchLoanEvent, {
      eventId: `${eventType}:${loan._id}:${now}`,
      eventType,
      loanId: loan._id,
      toolName: tool.name,
      status: nextStatus,
      startDate: loan.startDate,
      endDate: loan.endDate,
      recipientName: borrower?.name ?? "Neighbor",
      recipientUserId: loan.borrowerId,
    });

    return { ok: true, status: nextStatus };
  },
});

export const markReturned = mutation({
  args: {
    loanId: v.id("loans"),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);
    const loan = await ctx.db.get(args.loanId);
    if (!loan) {
      throw new ConvexError("Loan not found.");
    }
    if (!canMarkLoanReturned(currentUser, loan)) {
      throw new ConvexError(
        "Forbidden: only the tool owner can mark an approved loan as returned.",
      );
    }

    const tool = await ctx.db.get(loan.toolId);
    const now = Date.now();

    await ctx.db.patch(loan._id, {
      status: "returned",
      returnedAt: now,
      updatedAt: now,
    });

    if (tool) {
      await ctx.db.patch(tool._id, {
        isAvailable: true,
        updatedAt: now,
      });
    }

    const borrower = await ctx.db.get(loan.borrowerId);
    await ctx.scheduler.runAfter(0, internal.notifications.dispatchLoanEvent, {
      eventId: `loan.returned:${loan._id}:${now}`,
      eventType: "loan.returned",
      loanId: loan._id,
      toolName: tool?.name ?? "Tool",
      status: "returned",
      startDate: loan.startDate,
      endDate: loan.endDate,
      recipientName: borrower?.name ?? "Neighbor",
      recipientUserId: loan.borrowerId,
    });

    return { ok: true };
  },
});

export const listMyRequests = query({
  args: {},
  handler: async (ctx) => {
    const currentUser = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrower", (q) => q.eq("borrowerId", currentUser._id))
      .collect();
    return await enrichLoans(ctx, loans);
  },
});

export const listIncomingRequests = query({
  args: {},
  handler: async (ctx) => {
    const currentUser = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_lender", (q) => q.eq("lenderId", currentUser._id))
      .collect();
    return await enrichLoans(ctx, loans);
  },
});

export const listAllForAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const loans = await ctx.db.query("loans").collect();
    return await enrichLoans(ctx, loans);
  },
});

/**
 * Data-minimized internal query consumed by the authenticated n8n HTTP endpoint.
 */
export const getOverdueLoansInternal = internalQuery({
  args: {
    asOfDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const cutoff = args.asOfDate ?? todayUtcYmd();
    const approvedLoans = await ctx.db
      .query("loans")
      .withIndex("by_status_endDate", (q) =>
        q.eq("status", "approved").lt("endDate", cutoff),
      )
      .collect();

    const results = [];
    for (const loan of approvedLoans) {
      const [tool, borrower] = await Promise.all([
        ctx.db.get(loan.toolId),
        ctx.db.get(loan.borrowerId),
      ]);
      results.push({
        loanId: loan._id,
        toolName: tool?.name ?? "Tool",
        endDate: loan.endDate,
        borrowerName: borrower?.name ?? "Neighbor",
        borrowerId: loan.borrowerId,
      });
    }
    return results;
  },
});

/**
 * Idempotent automation write-back used by both outbound dispatch and n8n callback.
 */
export const recordAutomationResultInternal = internalMutation({
  args: {
    loanId: v.id("loans"),
    idempotencyKey: v.string(),
    eventType: v.string(),
    status: v.union(v.literal("sent"), v.literal("failed"), v.literal("skipped")),
    channel: v.string(),
    summary: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationLogs")
      .withIndex("by_idempotency_key", (q) =>
        q.eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();

    if (existing && existing.status === "sent") {
      return { deduplicated: true, logId: existing._id };
    }

    const loan = await ctx.db.get(args.loanId);
    if (!loan) {
      throw new ConvexError("Referenced loan does not exist.");
    }

    const now = Date.now();
    const logId = existing
      ? (await ctx.db.patch(existing._id, {
          status: args.status,
          channel: args.channel,
          summary: args.summary,
          createdAt: now,
        }),
        existing._id)
      : await ctx.db.insert("automationLogs", {
          loanId: args.loanId,
          idempotencyKey: args.idempotencyKey,
          eventType: args.eventType,
          status: args.status,
          channel: args.channel,
          summary: args.summary,
          createdAt: now,
        });

    if (args.status === "sent") {
      await ctx.db.patch(args.loanId, {
        lastAutomationSummary: args.summary,
        lastAutomationAt: now,
      });
    }

    return { deduplicated: false, logId };
  },
});
