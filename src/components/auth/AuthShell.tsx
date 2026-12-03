"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SPRING_TRANSITION } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

type AuthMode = "signIn" | "signUp";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const mode: AuthMode = pathname?.startsWith("/sign-up") ? "signUp" : "signIn";
  const isSignUp = mode === "signUp";

  const title = isSignUp ? t("auth.signUp.title") : t("auth.signIn.title");
  const subtitle = isSignUp
    ? t("auth.signUp.subtitle")
    : t("auth.signIn.subtitle");
  const eyebrow = isSignUp
    ? t("auth.eyebrow.signUp")
    : t("auth.eyebrow.signIn");

  const modes = [
    {
      id: "signIn" as const,
      href: "/sign-in",
      label: t("auth.mode.signIn"),
      icon: LogIn,
    },
    {
      id: "signUp" as const,
      href: "/sign-up",
      label: t("auth.mode.signUp"),
      icon: UserPlus,
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-32 h-[520px] bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.22)_0%,rgba(251,191,36,0.08)_42%,transparent_72%)]"
      />

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("auth.back")}
        </Link>
        <LanguageToggle layoutId="lang-auth" />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-4 sm:px-6">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_0.95fr]">
          <div className="hidden lg:block">
            <div className="vidrio rounded-3xl p-8">
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/[0.08] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-amber-200">
                <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
                {t("hero.pill")}
              </p>
              <h2 className="mt-5 text-3xl font-black leading-tight tracking-tight text-white">
                {t("hero.title1")}
                <br />
                <span className="texto-degradado">{t("hero.title2")}</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                {t("hero.subtitle")}
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                {[
                  t("auth.bulletRoles"),
                  t("auth.bulletAutomation"),
                  t("auth.bulletPrivacy"),
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-emerald-300"
                      strokeWidth={1.75}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="vidrio mx-auto w-full max-w-md rounded-3xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:p-9">
            <Logo />

            <nav
              aria-label={t("auth.mode.signIn")}
              className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1"
            >
              {modes.map((option) => {
                const active = option.id === mode;
                const Icon = option.icon;
                return (
                  <Link
                    key={option.id}
                    href={option.href}
                    aria-current={active ? "page" : undefined}
                    scroll={false}
                    className={cn(
                      "relative inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors",
                      active
                        ? "text-[#0a0a0a]"
                        : "text-slate-400 hover:text-white",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        className="fondo-degradado absolute inset-0 rounded-xl shadow-[0_8px_24px_rgba(249,115,22,0.35)]"
                        transition={SPRING_TRANSITION}
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                      {option.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                <p
                  className={cn(
                    "mt-6 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em]",
                    isSignUp
                      ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-200"
                      : "border-amber-400/20 bg-amber-400/[0.08] text-amber-200",
                  )}
                >
                  {isSignUp ? (
                    <UserPlus className="h-3 w-3" strokeWidth={2} />
                  ) : (
                    <LogIn className="h-3 w-3" strokeWidth={2} />
                  )}
                  {eyebrow}
                </p>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {subtitle}
                </p>
                <div className="mt-6">{children}</div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
