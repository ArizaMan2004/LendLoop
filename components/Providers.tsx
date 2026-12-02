"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useMemo, type ReactNode } from "react";

interface ProvidersProps {
  children: ReactNode;
  convexUrl?: string;
  clerkPublishableKey?: string;
}

export function Providers({
  children,
  convexUrl,
  clerkPublishableKey,
}: ProvidersProps) {
  const convex = useMemo(() => {
    if (!convexUrl) {
      return null;
    }
    return new ConvexReactClient(convexUrl);
  }, [convexUrl]);

  if (!convex || !clerkPublishableKey) {
    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight">LendLoop</h1>
          <p className="mt-1 text-sm text-stone-500">
            Borrow what you need. Lend what you don&apos;t.
          </p>
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-medium">Environment setup required</p>
            <p className="mt-1 text-amber-800">
              Configure <code className="font-mono">NEXT_PUBLIC_CONVEX_URL</code>{" "}
              and <code className="font-mono">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
              in <code className="font-mono">.env.local</code>, then run{" "}
              <code className="font-mono">npx convex dev</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
