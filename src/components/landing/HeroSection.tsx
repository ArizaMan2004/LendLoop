"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { api } from "@convex/_generated/api";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge } from "@/components/ui/Badges";
import { Ventana } from "@/components/ui/Ventana";
import {
  categoryKey,
  formatToolCount,
} from "@/lib/format";

export function HeroSection() {
  const { isLoaded, isSignedIn } = useAuth();
  const { t } = useI18n();
  const tools = useQuery(api.tools.listPublicAvailable);
  const signedIn = isLoaded && isSignedIn;
  const primaryHref = signedIn ? "/dashboard" : "/sign-in";

  return (
    <section id="inicio" className="relative overflow-hidden pt-28 pb-16 sm:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.32)_0%,rgba(251,191,36,0.12)_40%,transparent_72%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/[0.08] px-3.5 py-1.5 text-[11px] font-medium tracking-tight text-amber-200">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            {t("hero.pill")}
          </span>

          <h1 className="mt-6 text-[2.6rem] font-black leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {t("hero.title1")}
            <br />
            <span className="texto-degradado">{t("hero.title2")}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-slate-400 sm:text-lg">
            {t("hero.subtitle")}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={primaryHref}
              className="fondo-degradado inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-sm shadow-[0_18px_50px_-18px_rgba(249,115,22,0.9)] transition-transform hover:-translate-y-0.5 sm:w-auto"
            >
              {signedIn ? t("common.openDashboard") : t("hero.ctaPrimary")}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
            <a
              href="#modules"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] sm:w-auto"
            >
              {t("hero.ctaSecondary")}
            </a>
          </div>

          <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
            {t("hero.microTrust")}
          </p>
        </motion.div>

        <Reveal delay={0.12} className="relative mx-auto mt-14 max-w-4xl scroll-mt-24" >
          <div id="live-board" className="scroll-mt-28">
            <Ventana title={t("hero.boardTitle")}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold tracking-tight text-white">
                    {t("hero.boardHeading")}
                  </h2>
                  <Badge tone="available">
                    {tools === undefined
                      ? "…"
                      : formatToolCount(tools.length, t)}
                  </Badge>
                </div>
                <Link
                  href={primaryHref}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 transition-colors hover:text-amber-200"
                >
                  {t("hero.boardSignIn")}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                </Link>
              </div>

              {tools === undefined ? (
                <div className="space-y-2">
                  {[0, 1, 2, 3].map((row) => (
                    <div
                      key={row}
                      className="h-12 animate-pulse rounded-xl border border-white/5 bg-white/[0.03]"
                    />
                  ))}
                </div>
              ) : tools.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-slate-400">
                  {t("hero.boardEmpty")}
                </div>
              ) : (
                <ul className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
                  {tools.map((tool) => (
                    <li
                      key={tool._id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-amber-300">
                          <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {tool.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {t(categoryKey(tool.category))}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone="available">{t("public.available")}</Badge>
                        <Link
                          href={primaryHref}
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition-colors hover:text-white"
                        >
                          {t("hero.boardSignIn")}
                          <ArrowRight className="h-3 w-3" strokeWidth={2} />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <LockKeyhole className="h-3 w-3" strokeWidth={1.75} />
                {t("hero.privacy")}
              </p>
            </Ventana>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
