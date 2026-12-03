"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { MotionConfig } from "framer-motion";
import { useMemo, type ReactNode } from "react";
import { I18nProvider } from "@/components/providers/I18nProvider";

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
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="vidrio w-full max-w-lg rounded-3xl p-8 shadow-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            LendLoop
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Borrow what you need. Lend what you don&apos;t.
          </p>
          <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
            <p className="font-medium">Environment setup required</p>
            <p className="mt-1 text-amber-100/80">
              Configure{" "}
              <code className="font-mono text-amber-200">
                NEXT_PUBLIC_CONVEX_URL
              </code>{" "}
              and{" "}
              <code className="font-mono text-amber-200">
                NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
              </code>{" "}
              in <code className="font-mono text-amber-200">.env.local</code>,
              then run <code className="font-mono text-amber-200">npx convex dev</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: {
          colorPrimary: "#f97316",
          colorBackground: "#0b0c10",
          colorForeground: "#f8fafc",
          colorMutedForeground: "#94a3b8",
          colorInput: "rgba(255,255,255,0.04)",
          colorInputForeground: "#f8fafc",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "bg-transparent shadow-none",
          headerTitle: "text-white",
          headerSubtitle: "text-slate-400",
          socialButtonsBlockButton:
            "border border-white/10 bg-white/[0.04] text-slate-200",
          formButtonPrimary: "fondo-degradado",
          footerActionLink: "text-amber-300",
        },
      }}
    >
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <I18nProvider>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </I18nProvider>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
