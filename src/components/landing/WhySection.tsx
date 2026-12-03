"use client";

import { Quote } from "lucide-react";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";

const PROBLEMS = [
  { q: "why.q1", a: "why.a1" },
  { q: "why.q2", a: "why.a2" },
  { q: "why.q3", a: "why.a3" },
  { q: "why.q4", a: "why.a4" },
] as const;

export function WhySection() {
  const { t } = useI18n();

  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
            {t("why.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t("why.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {t("why.subtitle")}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map((problem, index) => (
            <Reveal
              key={problem.q}
              delay={index * 0.05}
              className="vidrio vidrio-vivo group relative rounded-2xl p-6"
            >
              <Quote
                className="h-5 w-5 text-amber-300/60"
                strokeWidth={1.75}
                aria-hidden
              />
              <h3 className="mt-4 text-base font-semibold tracking-tight text-white">
                {t(problem.q)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {t(problem.a)}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
