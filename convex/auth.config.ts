import type { AuthConfig } from "convex/server";

// Clerk calls this value the "Frontend API URL" in the Convex integration.
// Older Convex docs used CLERK_JWT_ISSUER_DOMAIN, so keep both names working.
const domain =
  process.env.CLERK_FRONTEND_API_URL ?? process.env.CLERK_JWT_ISSUER_DOMAIN;

if (!domain) {
  throw new Error(
    "Missing Clerk Frontend API URL. Set CLERK_FRONTEND_API_URL in the Convex " +
      "deployment environment (npx convex env set CLERK_FRONTEND_API_URL <url>).",
  );
}

export default {
  providers: [
    {
      domain,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
