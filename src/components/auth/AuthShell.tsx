"use client";

import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/components/providers/I18nProvider";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { Logo } from "@/components/ui/Logo";

interface AuthShellProps {
  mode: "signIn" | "signUp";
  children: ReactNode;
}

export function AuthShell({ mode, children }: AuthShellProps) {
  const { t } = useI18n();
  const title =
    mode === "signIn" ? t("auth.signIn.title") : t("auth.signUp.title");
  const subtitle =
    mode === "signIn" ? t("auth.signIn.subtitle") : t("auth.signUp.subtitle");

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
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
