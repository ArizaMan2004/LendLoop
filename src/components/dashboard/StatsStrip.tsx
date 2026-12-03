"use client";

import { Boxes, CalendarClock, Inbox } from "lucide-react";
import {
  FadeInStagger,
  StaggerItem,
} from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";

interface StatsStripProps {
  available: number;
  activeLoans: number;
  pending: number;
  loading: boolean;
}

export function StatsStrip({
  available,
  activeLoans,
  pending,
  loading,
}: StatsStripProps) {
  const { t } = useI18n();

  const stats = [
    {
      key: "available",
      label: t("dash.stats.available"),
      hint: t("dash.stats.availableHint"),
      value: available,
      icon: Boxes,
      tone: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10",
    },
    {
      key: "active",
      label: t("dash.stats.activeLoans"),
      hint: t("dash.stats.activeLoansHint"),
      value: activeLoans,
      icon: CalendarClock,
      tone: "text-sky-300 border-sky-400/20 bg-sky-400/10",
    },
    {
      key: "pending",
      label: t("dash.stats.pending"),
      hint: t("dash.stats.pendingHint"),
      value: pending,
      icon: Inbox,
      tone: "text-amber-300 border-amber-400/20 bg-amber-400/10",
    },
  ] as const;

  return (
    <FadeInStagger className="mt-6 grid gap-3 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <StaggerItem
            key={stat.key}
            className="vidrio flex items-center gap-3 rounded-2xl p-4"
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${stat.tone}`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xl font-semibold tabular-nums text-white">
                {loading ? "—" : stat.value}
              </p>
              <p className="truncate text-[11px] font-medium text-slate-300">
                {stat.label}
              </p>
              <p className="truncate text-[10px] text-slate-500">{stat.hint}</p>
            </div>
          </StaggerItem>
        );
      })}
    </FadeInStagger>
  );
}
