"use client";

import {
  Database,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";

const DECISIONS = [
  {
    title: "decisions.1.title",
    desc: "decisions.1.desc",
    icon: Database,
    tone: "text-amber-300 border-amber-400/20 bg-amber-400/10",
  },
  {
    title: "decisions.2.title",
    desc: "decisions.2.desc",
    icon: ShieldCheck,
    tone: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10",
  },
  {
    title: "decisions.3.title",
    desc: "decisions.3.desc",
    icon: KeyRound,
    tone: "text-sky-300 border-sky-400/20 bg-sky-400/10",
  },
  {
    title: "decisions.4.title",
    desc: "decisions.4.desc",
    icon: RefreshCw,
    tone: "text-orange-300 border-orange-400/20 bg-orange-400/10",
  },
] as const;

export function BuiltSection() {
  const { t } = useI18n();

  return (
    <section id="decisions" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
            {t("decisions.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t("decisions.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {t("decisions.subtitle")}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {DECISIONS.map((decision, index) => {
            const Icon = decision.icon;
            return (
              <Reveal
                key={decision.title}
                delay={index * 0.05}
                className="vidrio vidrio-vivo rounded-2xl p-7"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex size-10 items-center justify-center rounded-xl border ${decision.tone}`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                  {t(decision.title)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {t(decision.desc)}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
