import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getAuthenticatedUser, requireAdmin } from "./lib/auth";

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
    const user = await getAuthenticatedUser(ctx);
    if (!user) {
      return null;
    }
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
