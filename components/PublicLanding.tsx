"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { ArrowRight, Lock, Wrench } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { formatCategoryLabel } from "@/lib/format";

export function PublicLanding() {
  const availableTools = useQuery(api.tools.listPublicAvailable);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight">LendLoop</span>
            </div>
          </div>

          <SignInButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-800 cursor-pointer"
            >
              Sign in to lend or borrow
              <ArrowRight className="h-4 w-4" />
            </button>
          </SignInButton>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <section className="rounded-2xl border border-stone-200 bg-white p-8 shadow-xs">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Neighborhood Tool Library
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
            Borrow what you need. Lend what you don&apos;t.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
            Browse tools currently available in your neighborhood. Sign in to view
            item conditions, request borrow dates, or list tools from your own
            garage.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <SignInButton mode="modal">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 cursor-pointer"
              >
                Sign in to lend or borrow
                <ArrowRight className="h-4 w-4" />
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-stone-50 cursor-pointer"
              >
                Create an account
              </button>
            </SignUpButton>
            <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
              <Lock className="h-3.5 w-3.5" />
              Owner details stay private until you sign in
            </span>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">
              Available Tools
            </h2>
            <span className="text-xs text-stone-500">
              Read-only public preview (name &amp; category)
            </span>
          </div>

          {availableTools === undefined ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-20 animate-pulse rounded-xl border border-stone-200 bg-white"
                />
              ))}
            </div>
          ) : availableTools.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
              No tools are currently listed as available. Sign in to add the first
              tool!
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {availableTools.map((tool) => (
                <div
                  key={tool._id}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-5 py-4"
                >
                  <div>
                    <h3 className="font-medium text-stone-900">{tool.name}</h3>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatCategoryLabel(tool.category)}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Available
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
