"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Inbox,
  KeyRound,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge, StatusBadge, TrustedBadge } from "@/components/ui/Badges";
import { Ventana } from "@/components/ui/Ventana";

const MODULES = [
  {
    title: "modules.1.title",
    summary: "modules.1.summary",
    check1: "modules.1.check1",
    check2: "modules.1.check2",
    check3: "modules.1.check3",
    windowTitle: "modules.1.windowTitle",
    icon: ShieldCheck,
    preview: BoardPreview,
  },
  {
    title: "modules.2.title",
    summary: "modules.2.summary",
    check1: "modules.2.check1",
    check2: "modules.2.check2",
    check3: "modules.2.check3",
    windowTitle: "modules.2.windowTitle",
    icon: Inbox,
    preview: RequestPreview,
  },
  {
    title: "modules.3.title",
    summary: "modules.3.summary",
    check1: "modules.3.check1",
    check2: "modules.3.check2",
    check3: "modules.3.check3",
    windowTitle: "modules.3.windowTitle",
    icon: Bell,
    preview: AutomationPreview,
  },
  {
    title: "modules.4.title",
    summary: "modules.4.summary",
    check1: "modules.4.check1",
    check2: "modules.4.check2",
    check3: "modules.4.check3",
    windowTitle: "modules.4.windowTitle",
    icon: UserCheck,
    preview: AdminPreview,
  },
] as const;

export function HowItWorksSection() {
  const { t } = useI18n();
  const [open, setOpen] = useState(0);

  return (
    <section id="modules" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
            {t("modules.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t("modules.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {t("modules.subtitle")}
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
            {MODULES.map((module, index) => {
              const isOpen = open === index;
              const Icon = module.icon;
              const Preview = module.preview;
              const panelId = `module-panel-${index}`;
              const buttonId = `module-trigger-${index}`;

              return (
                <div
                  key={module.title}
                  className="border-b border-white/5 last:border-b-0"
                >
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    className="flex w-full cursor-pointer items-center gap-4 px-5 py-5 text-left transition-colors hover:bg-white/[0.03] sm:px-6"
                  >
                    <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[11px] font-semibold text-amber-300 sm:flex">
                      0{index + 1}
                    </span>
                    <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/15 bg-amber-400/[0.08] text-amber-300 sm:flex">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold tracking-tight text-white sm:text-base">
                        {t(module.title)}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-400 sm:text-[13px]">
                        {t(module.summary)}
                      </span>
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
                        key="content"
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 px-5 pb-6 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-start">
                          <ul className="space-y-3 pt-1">
                            {[module.check1, module.check2, module.check3].map(
                              (check) => (
                                <li
                                  key={check}
                                  className="flex items-start gap-2.5 text-sm text-slate-300"
                                >
                                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                                    <Check
                                      className="h-3 w-3"
                                      strokeWidth={2.2}
                                    />
                                  </span>
                                  <span className="leading-relaxed">
                                    {t(check)}
                                  </span>
                                </li>
                              ),
                            )}
                          </ul>

                          <Ventana title={t(module.windowTitle)}>
                            <Preview />
                          </Ventana>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function BoardPreview() {
  const { t } = useI18n();
  const rows = [
    { name: t("demo.circularSaw"), category: t("category.powerTools") },
    { name: t("demo.pressureWasher"), category: t("category.garden") },
    { name: t("demo.castIron"), category: t("category.kitchen") },
    { name: t("demo.campingStove"), category: t("category.camping") },
  ];

  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div
          key={row.name}
          className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-amber-300">
              <Wrench className="h-3 w-3" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                {row.name}
              </p>
              <p className="text-[10px] text-slate-500">{row.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="available">{t("public.available")}</Badge>
            <ArrowRight className="h-3 w-3 text-slate-600" strokeWidth={2} />
          </div>
        </div>
      ))}
      <p className="pt-1 text-[10px] text-slate-500">{t("hero.privacy")}</p>
    </div>
  );
}

function RequestPreview() {
  const { t } = useI18n();
  const rows = [
    { tool: t("demo.circularSaw"), person: t("demo.jordan") },
    { tool: t("demo.ladder"), person: t("demo.sam") },
  ];

  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div
          key={row.tool}
          className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-white">{row.tool}</p>
              <StatusBadge status="pending" label={t("status.pending")} />
            </div>
            <span className="text-[10px] text-slate-500">
              {t("hero.preview.dates")}
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            {t("requests.requestedBy", { name: row.person })}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">
              <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
              {t("requests.approve")}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-300">
              <XCircle className="h-3 w-3" strokeWidth={1.75} />
              {t("requests.decline")}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function AutomationPreview() {
  const { t } = useI18n();
  const rows = [
    {
      icon: Send,
      label: t("automation.requestSent"),
      time: t("demo.minutesAgo"),
      tone: "text-amber-300",
    },
    {
      icon: Bell,
      label: t("automation.reminderSent"),
      time: t("demo.hoursAgo"),
      tone: "text-sky-300",
    },
    {
      icon: AlertTriangle,
      label: t("automation.failed"),
      time: t("common.retry"),
      tone: "text-rose-300",
    },
  ];

  return (
    <div className="space-y-2">
      {rows.map(({ icon: Icon, label, time, tone }) => (
        <div
          key={label}
          className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5"
        >
          <div className="flex items-center gap-2.5">
            <Icon className={`h-3.5 w-3.5 ${tone}`} strokeWidth={1.75} />
            <p className="text-xs text-slate-200">{label}</p>
          </div>
          <span className="text-[10px] text-slate-500">{time}</span>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-slate-400">
          <KeyRound className="h-3 w-3 text-emerald-300" strokeWidth={1.75} />
          HMAC-SHA256
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-slate-400">
          <RefreshCw className="h-3 w-3 text-sky-300" strokeWidth={1.75} />
          idempotent
        </span>
      </div>
    </div>
  );
}

function AdminPreview() {
  const { t } = useI18n();
  const rows = [
    {
      name: t("demo.maya"),
      listings: 3,
      trusted: true,
      role: t("admin.roleAdmin"),
    },
    {
      name: t("demo.jordan"),
      listings: 1,
      trusted: false,
      role: t("admin.roleUser"),
    },
    {
      name: t("demo.sam"),
      listings: 2,
      trusted: false,
      role: t("admin.roleUser"),
    },
  ];

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-white/5">
        <table className="w-full text-left text-[10px]">
          <thead className="bg-white/[0.03] text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">{t("admin.member")}</th>
              <th className="px-3 py-2 font-medium">{t("admin.role")}</th>
              <th className="px-3 py-2 font-medium">{t("admin.listings")}</th>
              <th className="px-3 py-2 font-medium">{t("admin.trust")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-white/[0.01]">
            {rows.map((row) => (
              <tr key={row.name}>
                <td className="px-3 py-2 text-slate-200">{row.name}</td>
                <td className="px-3 py-2 text-slate-400">{row.role}</td>
                <td className="px-3 py-2 text-slate-400">{row.listings}</td>
                <td className="px-3 py-2">
                  {row.trusted ? (
                    <TrustedBadge label={t("admin.trustedLender")} />
                  ) : (
                    <span className="text-slate-500">
                      {t("admin.markTrusted")}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5">
        <p className="text-xs text-white">{t("admin.loansTitle")}</p>
        <StatusBadge status="approved" label={t("status.approved")} />
      </div>
    </div>
  );
}
