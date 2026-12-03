"use client";

import {
  CookingPot,
  Drill,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sprout,
  Tent,
} from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";

const CAPABILITIES = [
  { key: "category.powerTools", icon: Drill, tone: "text-amber-300" },
  { key: "caps.gardenPatio", icon: Sprout, tone: "text-emerald-300" },
  { key: "caps.kitchenGear", icon: CookingPot, tone: "text-orange-300" },
  { key: "category.camping", icon: Tent, tone: "text-sky-300" },
  { key: "caps.rbac", icon: ShieldCheck, tone: "text-emerald-300" },
  { key: "caps.hmac", icon: KeyRound, tone: "text-amber-300" },
  { key: "caps.idempotent", icon: RefreshCw, tone: "text-sky-300" },
  { key: "caps.privacy", icon: EyeOff, tone: "text-slate-300" },
] as const;

export function CapabilitiesStrip() {
  const { t } = useI18n();

  return (
    <section className="border-y border-white/5 py-4" aria-label={t("nav.available")}>
      <div className="no-scrollbar mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 sm:px-6">
        {CAPABILITIES.map(({ key, icon: Icon, tone }) => (
          <span
            key={key}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3.5 py-1.5 text-[11px] font-medium tracking-tight text-slate-400"
          >
            <Icon className={`h-3.5 w-3.5 ${tone}`} strokeWidth={1.75} />
            {t(key)}
          </span>
        ))}
      </div>
    </section>
  );
}
