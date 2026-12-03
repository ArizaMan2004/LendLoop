import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LendLoop — Neighborhood Tool Library",
  description:
    "Borrow what you need. Lend what you don't. A privacy-first neighborhood tool library with automated reminders.",
  applicationName: "LendLoop",
};

export const viewport: Viewport = {
  themeColor: "#07080b",
  colorScheme: "dark",
};

function AppLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <p className="text-lg font-semibold tracking-tight text-white">
          LendLoop
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Borrow what you need. Lend what you don&apos;t.
        </p>
        <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-slate-500">
          Opening your neighborhood…
        </p>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/*
        Browser extensions sometimes inject attributes into <body> before
        hydration (e.g. `__processed_*`). That is outside the app's control, so
        suppress the resulting one-level attribute mismatch.
      */}
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#07080b] font-sans text-slate-100"
      >
        <div className="fondo-portada fixed inset-0 pointer-events-none" aria-hidden />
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
