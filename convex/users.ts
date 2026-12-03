import { ConvexError, v } from "convex/values";
import {
  internalMutation,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server";
import { requireAdmin, requireUser } from "./lib/auth";
import { canChangeUserRole, canDisableUser } from "./lib/rbac";

function parseAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Syncs the authenticated Clerk user into Convex.
 * Role assignment is strictly server-controlled via ADMIN_EMAILS or CLI internalMutation.
 */
export const syncCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError("Unauthorized: please sign in.");
    }

    const email = (identity.email ?? "").trim().toLowerCase();
    const name =
      identity.name?.trim() ||
      identity.nickname?.trim() ||
      (email ? email.split("@")[0] : "Neighbor");
    const adminEmails = parseAdminEmails();
    const isEnvAdmin = email.length > 0 && adminEmails.has(email);

    const existing = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (existing) {
      if (existing.disabled) {
        throw new ConvexError(
          "This account has been disabled by an administrator.",
        );
      }
      const nextRole = isEnvAdmin ? "admin" : existing.role;
      if (
        existing.name !== name ||
        existing.email !== email ||
        existing.role !== nextRole
      ) {
        await ctx.db.patch(existing._id, {
          name,
          email,
          role: nextRole,
        });
      }
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      tokenIdentifier: identity.tokenIdentifier,
      name,
      email,
      role: isEnvAdmin ? "admin" : "user",
      trustedLender: false,
      createdAt: Date.now(),
    });
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return {
      _id: user._id,
      name: user.name,
      role: user.role,
      trustedLender: user.trustedLender,
    };
  },
});

export const listUsersForAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").collect();
    const tools = await ctx.db.query("tools").collect();

    const listingCountByOwner = new Map<string, number>();
    for (const tool of tools) {
      listingCountByOwner.set(
        tool.ownerId,
        (listingCountByOwner.get(tool.ownerId) ?? 0) + 1,
      );
    }

    return users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      trustedLender: u.trustedLender,
      disabled: u.disabled ?? false,
      listingCount: listingCountByOwner.get(u._id) ?? 0,
      createdAt: u.createdAt,
    }));
  },
});

export const setTrustedLender = mutation({
  args: {
    userId: v.id("users"),
    trustedLender: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new ConvexError("User not found.");
    }
    await ctx.db.patch(args.userId, { trustedLender: args.trustedLender });
    return { ok: true };
  },
});

async function countAdmins(ctx: MutationCtx): Promise<number> {
  const admins = await ctx.db
    .query("users")
    .filter((q) => q.eq(q.field("role"), "admin"))
    .collect();
  return admins.length;
}

export const setUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new ConvexError("User not found.");
    }
    if (target.role === args.role) {
      return { ok: true, role: target.role };
    }
    if (target.disabled) {
      throw new ConvexError(
        "Enable the account before changing its role.",
      );
    }

    const permission = canChangeUserRole(actor, target, await countAdmins(ctx));
    if (!permission.allowed) {
      throw new ConvexError(permission.reason ?? "Forbidden.");
    }

    if (args.role === "user" && parseAdminEmails().has(target.email)) {
      throw new ConvexError(
        "This admin is granted by ADMIN_EMAILS. Remove the address there instead.",
      );
    }

    await ctx.db.patch(args.userId, { role: args.role });
    return { ok: true, role: args.role };
  },
});

export const setUserDisabled = mutation({
  args: {
    userId: v.id("users"),
    disabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new ConvexError("User not found.");
    }

    const now = Date.now();
    if (args.disabled) {
      const permission = canDisableUser(actor, target, await countAdmins(ctx));
      if (!permission.allowed) {
        throw new ConvexError(permission.reason ?? "Forbidden.");
      }

      const [lending, borrowing] = await Promise.all([
        ctx.db
          .query("loans")
          .withIndex("by_lender", (q) => q.eq("lenderId", target._id))
          .collect(),
        ctx.db
          .query("loans")
          .withIndex("by_borrower", (q) => q.eq("borrowerId", target._id))
          .collect(),
      ]);
      const approved = [...lending, ...borrowing].filter(
        (loan) => loan.status === "approved",
      );
      if (approved.length > 0) {
        throw new ConvexError(
          "Resolve this member's approved loans before disabling the account.",
        );
      }

      for (const loan of [...lending, ...borrowing]) {
        if (loan.status !== "pending") {
          continue;
        }
        await ctx.db.patch(loan._id, { status: "declined", updatedAt: now });
      }

      const tools = await ctx.db
        .query("tools")
        .withIndex("by_owner", (q) => q.eq("ownerId", target._id))
        .collect();
      for (const tool of tools) {
        if (tool.isAvailable) {
          await ctx.db.patch(tool._id, { isAvailable: false, updatedAt: now });
        }
      }
    } else {
      const tools = await ctx.db
        .query("tools")
        .withIndex("by_owner", (q) => q.eq("ownerId", target._id))
        .collect();
      for (const tool of tools) {
        if (!tool.isAvailable) {
          await ctx.db.patch(tool._id, { isAvailable: true, updatedAt: now });
        }
      }
    }

    await ctx.db.patch(args.userId, { disabled: args.disabled });
    return { ok: true, disabled: args.disabled };
  },
});

/**
 * CLI-only helper for promoting an existing user to admin:
 * `npx convex run users:promoteToAdmin '{"email":"admin@example.com"}'`
 */
export const promoteToAdmin = internalMutation({
  args: {
    email: v.string(),
    role: v.optional(v.union(v.literal("user"), v.literal("admin"))),
  },
  handler: async (ctx, args) => {
    const normalized = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();
    if (!user) {
      throw new ConvexError(`No user found with email ${normalized}`);
    }
    await ctx.db.patch(user._id, { role: args.role ?? "admin" });
    return { userId: user._id, role: args.role ?? "admin" };
  },
});
