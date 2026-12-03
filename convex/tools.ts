import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { canEditTool, canRemoveTool } from "./lib/rbac";
import { categoryValidator, conditionValidator } from "./schema";

/**
 * Public read-only view of available tools.
 * Data minimization: returns ONLY id, name, and category (no owner details).
 */
export const listPublicAvailable = query({
  args: {},
  handler: async (ctx) => {
    const availableTools = await ctx.db
      .query("tools")
      .withIndex("by_available", (q) => q.eq("isAvailable", true))
      .order("desc")
      .collect();

    return availableTools.map((tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
    }));
  },
});

/**
 * Authenticated catalog view showing availability status and category filtering.
 */
export const listCatalog = query({
  args: {
    category: v.optional(categoryValidator),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);

    const tools = args.category
      ? await ctx.db
          .query("tools")
          .withIndex("by_category", (q) => q.eq("category", args.category!))
          .collect()
      : await ctx.db.query("tools").collect();

    const ownerIds = [...new Set(tools.map((t) => t.ownerId))];
    const owners = await Promise.all(ownerIds.map((id) => ctx.db.get(id)));
    const ownerMap = new Map(
      owners.filter(Boolean).map((owner) => [owner!._id, owner!]),
    );

    return tools
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((tool) => {
        const owner = ownerMap.get(tool.ownerId);
        return {
          _id: tool._id,
          name: tool.name,
          category: tool.category,
          condition: tool.condition,
          description: tool.description,
          isAvailable: tool.isAvailable,
          isMine: tool.ownerId === currentUser._id,
          ownerName: owner?.name ?? "Neighbor",
          ownerTrustedLender: owner?.trustedLender ?? false,
          createdAt: tool.createdAt,
        };
      });
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const currentUser = await requireUser(ctx);
    const tools = await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", currentUser._id))
      .collect();
    return tools.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    category: categoryValidator,
    condition: conditionValidator,
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);

    const name = args.name.trim();
    const description = args.description.trim();
    if (name.length < 2 || name.length > 80) {
      throw new ConvexError("Tool name must be between 2 and 80 characters.");
    }
    if (description.length < 5 || description.length > 400) {
      throw new ConvexError("Description must be between 5 and 400 characters.");
    }

    const now = Date.now();
    return await ctx.db.insert("tools", {
      ownerId: currentUser._id,
      name,
      category: args.category,
      condition: args.condition,
      description,
      isAvailable: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    toolId: v.id("tools"),
    name: v.string(),
    category: categoryValidator,
    condition: conditionValidator,
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new ConvexError("Tool not found.");
    }
    if (!canEditTool(currentUser, tool)) {
      throw new ConvexError("Forbidden: you can only edit your own listings.");
    }

    const name = args.name.trim();
    const description = args.description.trim();
    if (name.length < 2 || name.length > 80) {
      throw new ConvexError("Tool name must be between 2 and 80 characters.");
    }
    if (description.length < 5 || description.length > 400) {
      throw new ConvexError("Description must be between 5 and 400 characters.");
    }

    await ctx.db.patch(args.toolId, {
      name,
      category: args.category,
      condition: args.condition,
      description,
      updatedAt: Date.now(),
    });
    return { ok: true };
  },
});

export const remove = mutation({
  args: {
    toolId: v.id("tools"),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new ConvexError("Tool not found.");
    }
    if (!canRemoveTool(currentUser, tool)) {
      throw new ConvexError("Forbidden: you cannot remove this listing.");
    }

    const existingLoans = await ctx.db
      .query("loans")
      .withIndex("by_tool", (q) => q.eq("toolId", args.toolId))
      .collect();
    const hasActiveLoan = existingLoans.some(
      (loan) => loan.status === "approved",
    );
    // Owners cannot delete a listing mid-loan. Admins can remove any listing;
    // the approved loan stays visible as "Removed tool" so it can still be closed.
    if (hasActiveLoan && currentUser.role !== "admin") {
      throw new ConvexError("Cannot remove a tool with an active approved loan.");
    }

    const now = Date.now();
    for (const loan of existingLoans) {
      if (loan.status === "pending") {
        await ctx.db.patch(loan._id, {
          status: "declined",
          updatedAt: now,
        });

        const borrower = await ctx.db.get(loan.borrowerId);
        await ctx.scheduler.runAfter(
          0,
          internal.notifications.dispatchLoanEvent,
          {
            eventId: `loan.declined:${loan._id}:${now}`,
            eventType: "loan.declined",
            loanId: loan._id,
            toolName: tool.name,
            status: "declined",
            startDate: loan.startDate,
            endDate: loan.endDate,
            recipientName: borrower?.name ?? "Neighbor",
          },
        );
      }
    }

    await ctx.db.delete(args.toolId);
    return { ok: true };
  },
});
