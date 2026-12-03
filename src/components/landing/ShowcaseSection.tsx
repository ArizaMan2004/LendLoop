"use client";

import {
  ArrowRight,
  Bell,
  LayoutDashboard,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge, StatusBadge, TrustedBadge } from "@/components/ui/Badges";
import { Ventana } from "@/components/ui/Ventana";

export function ShowcaseSection() {
  const { t } = useI18n();

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
            {t("showcase.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t("showcase.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {t("showcase.subtitle")}
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
            {[t("auth.bulletRoles"), t("auth.bulletAutomation"), t("auth.bulletPrivacy")].map(
              (item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-emerald-300"
                    strokeWidth={1.75}
                  />
                  {item}
                </li>
              ),
            )}
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="relative pb-14 sm:pr-10">
          <Ventana title={t("showcase.desktopTitle")}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-white">
                  {t("dash.greeting", { name: t("demo.maya") })}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {t("dash.subtitle")}
                </p>
              </div>
              <TrustedBadge label={t("dash.trustedBadge")} />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: t("dash.stats.available"), value: "12" },
                { label: t("dash.stats.activeLoans"), value: "2" },
                { label: t("dash.stats.pending"), value: "1" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5"
                >
                  <p className="font-mono text-sm font-semibold tabular-nums text-white">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 truncate text-[9px] text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-1.5">
              {[
                {
                  name: t("demo.circularSaw"),
                  meta: t("category.powerTools"),
                  state: "available" as const,
                },
                {
                  name: t("demo.pressureWasher"),
                  meta: t("category.garden"),
                  state: "available" as const,
                },
                {
                  name: t("demo.campingStove"),
                  meta: t("category.camping"),
                  state: "onLoan" as const,
                },
              ].map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-2.5 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-amber-300">
                      <Wrench className="h-3 w-3" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-white">
                        {tool.name}
                      </p>
                      <p className="text-[9px] text-slate-500">{tool.meta}</p>
                    </div>
                  </div>
                  {tool.state === "available" ? (
                    <Badge tone="available">{t("catalog.available")}</Badge>
                  ) : (
                    <Badge tone="busy">{t("catalog.onLoan")}</Badge>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-400/15 bg-amber-400/[0.06] px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] text-amber-200">
                <Bell className="h-3 w-3" strokeWidth={1.75} />
                {t("automation.reminderSent")}
              </span>
              <span className="font-mono text-[9px] text-amber-300/70">
                09:00 UTC
              </span>
            </div>
          </Ventana>

          <div className="absolute -bottom-2 right-0 hidden w-[188px] overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#0b0c10]/95 p-1.5 shadow-[0_24px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:block">
            <div className="relative overflow-hidden rounded-[1.4rem] border border-white/5 bg-[#07080b] p-3">
              <span
                aria-hidden
                className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-white/10"
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white">
                  <LayoutDashboard
                    className="h-3 w-3 text-amber-300"
                    strokeWidth={1.75}
                  />
                  LendLoop
                </span>
                <span className="size-5 rounded-full border border-white/10 bg-white/[0.06]" />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
                  <p className="font-mono text-[11px] font-semibold tabular-nums text-white">
                    12
                  </p>
                  <p className="text-[8px] text-slate-500">
                    {t("dash.stats.available")}
                  </p>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
                  <p className="font-mono text-[11px] font-semibold tabular-nums text-white">
                    1
                  </p>
                  <p className="text-[8px] text-slate-500">
                    {t("dash.stats.pending")}
                  </p>
                </div>
              </div>

              <div className="mt-2 space-y-1.5">
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="truncate text-[9px] font-medium text-white">
                    {t("demo.circularSaw")}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <StatusBadge
                      status="approved"
                      label={t("status.approved")}
                    />
                    <ArrowRight
                      className="h-2.5 w-2.5 text-slate-600"
                      strokeWidth={2}
                    />
                  </div>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="truncate text-[9px] font-medium text-white">
                    {t("demo.ladder")}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <StatusBadge
                      status="pending"
                      label={t("status.pending")}
                    />
                    <span className="text-[8px] text-slate-500">
                      {t("hero.preview.dates")}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-2 text-center text-[7px] text-slate-600">
                {t("showcase.phoneTitle")}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
