import { internalMutation } from "./_generated/server";

/**
 * Optional CLI-only seed helper so evaluators can immediately populate sample tools:
 * `npx convex run seed:seedDemoTools`
 */
export const seedDemoTools = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existingTools = await ctx.db.query("tools").take(1);
    if (existingTools.length > 0) {
      return { seeded: false, message: "Catalog already contains tools." };
    }

    const now = Date.now();
    const demoOwnerId = await ctx.db.insert("users", {
      clerkId: "demo_owner_seed",
      tokenIdentifier: "seed|demo_owner",
      name: "Maya Lin",
      email: "maya.seed@lendloop.local",
      role: "user",
      trustedLender: true,
      createdAt: now,
    });

    const sampleTools = [
      {
        name: "DeWalt 20V Cordless Hammer Drill",
        category: "power tools" as const,
        condition: "Like New" as const,
        description: "Includes two charged batteries, charger, and masonry bit kit.",
      },
      {
        name: "Fiskars Telescoping Tree Pruner",
        category: "garden" as const,
        condition: "Good" as const,
        description: "Extends up to 12 ft for clean branch trimming without a ladder.",
      },
      {
        name: "KitchenAid Stand Mixer (5 Qt)",
        category: "kitchen" as const,
        condition: "Like New" as const,
        description: "Comes with dough hook, flat beater, and wire whip attachments.",
      },
      {
        name: "Coleman 4-Person Dome Tent",
        category: "camping" as const,
        condition: "Good" as const,
        description: "Weatherproof rainfly included, packs cleanly into a carry bag.",
      },
    ];

    for (const item of sampleTools) {
      await ctx.db.insert("tools", {
        ownerId: demoOwnerId,
        name: item.name,
        category: item.category,
        condition: item.condition,
        description: item.description,
        isAvailable: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { seeded: true, count: sampleTools.length };
  },
});
