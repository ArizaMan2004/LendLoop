"use client";

import { useAuth } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";

const FAQS = [
  { q: "faq.q1", a: "faq.a1" },
  { q: "faq.q2", a: "faq.a2" },
  { q: "faq.q3", a: "faq.a3" },
  { q: "faq.q4", a: "faq.a4" },
  { q: "faq.q5", a: "faq.a5" },
] as const;

const ALSO = [
  "also.1",
  "also.2",
  "also.3",
  "also.4",
  "also.5",
  "also.6",
  "also.7",
  "also.8",
  "also.9",
] as const;

export function FaqSection() {
  const { t } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const [open, setOpen] = useState(0);
  const signedIn = isLoaded && isSignedIn;

  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal className="text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
            <Sparkles className="h-3 w-3" strokeWidth={1.75} />
            {t("also.title")}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {ALSO.map((key) => (
              <span
                key={key}
                className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[11px] text-slate-400"
              >
                {t(key)}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-20 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
            {t("faq.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t("faq.title")}
          </h2>
        </Reveal>

        <Reveal delay={0.06} className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
            {FAQS.map((faq, index) => {
              const isOpen = open === index;
              return (
                <div
                  key={faq.q}
                  className="border-b border-white/5 last:border-b-0"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.03] sm:px-6"
                  >
                    <span className="text-sm font-medium text-white sm:text-[15px]">
                      {t(faq.q)}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      strokeWidth={1.75}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        id={`faq-panel-${index}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm leading-relaxed text-slate-400 sm:px-6">
                          {t(faq.a)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="relative mt-16 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center sm:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.22)_0%,rgba(251,191,36,0.08)_45%,transparent_72%)]"
          />
          <div className="relative">
            <h2 className="text-balance text-2xl font-black tracking-tight text-white sm:text-3xl">
              {t("closing.title")}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
              {t("closing.subtitle")}
            </p>
            <Link
              href={signedIn ? "/dashboard" : "/sign-up"}
              className="fondo-degradado mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm shadow-[0_18px_50px_-18px_rgba(249,115,22,0.9)] transition-transform hover:-translate-y-0.5"
            >
              {signedIn ? t("common.openDashboard") : t("closing.cta")}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
