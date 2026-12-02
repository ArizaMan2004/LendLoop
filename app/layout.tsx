import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LendLoop — Neighborhood Tool Library",
  description: "Borrow what you need. Lend what you don't.",
};

function AppLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 p-6">
      <div className="text-center">
        <p className="text-lg font-semibold tracking-tight text-stone-900">
          LendLoop
        </p>
        <p className="mt-1 text-sm text-stone-500">
          Borrow what you need. Lend what you don&apos;t.
        </p>
        <p className="mt-6 text-xs uppercase tracking-wide text-stone-400">
          Connecting to your neighborhood…
        </p>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/*
        Browser extensions sometimes inject attributes into <body> before
        hydration (e.g. `__processed_*`). That is outside the app's control, so
        suppress the resulting one-level attribute mismatch.
      */}
      <body
        suppressHydrationWarning
        className="min-h-full bg-stone-50 text-stone-900 font-sans"
      >
        {/*
          ConvexReactClient generates a random session id at construction time,
          which Cache Components flags during prerender. Isolating the
          client-only providers in a Suspense boundary keeps that work off the
          static prerender, per the Next.js "blocking-prerender-random" guidance.
        */}
        <Suspense fallback={<AppLoadingShell />}>
          <Providers
            convexUrl={process.env.NEXT_PUBLIC_CONVEX_URL}
            clerkPublishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
          >
            {children}
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
