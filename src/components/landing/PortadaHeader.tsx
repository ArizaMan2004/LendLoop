"use client";

import { useAuth } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/providers/I18nProvider";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { Logo } from "@/components/ui/Logo";

const NAV_LINKS = [
  { href: "#live-board", key: "nav.available" },
  { href: "#modules", key: "nav.howItWorks" },
  { href: "#decisions", key: "nav.security" },
  { href: "#faq", key: "nav.faq" },
] as const;

export function PortadaHeader() {
  const { isLoaded, isSignedIn } = useAuth();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const signedIn = isLoaded && isSignedIn;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#07080b]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-2 text-[13px] font-medium text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle
            layoutId="lang-header"
            className="hidden sm:flex"
          />
          <Link
            href={signedIn ? "/dashboard" : "/sign-in"}
            className="fondo-degradado hidden items-center gap-1.5 rounded-full px-4 py-2 text-[13px] shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            {signedIn ? (
              <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <LogIn className="h-4 w-4" strokeWidth={1.75} />
            )}
            {signedIn ? t("common.openDashboard") : t("common.signIn")}
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>

          <button
            type="button"
            aria-label={t("nav.menu")}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition hover:bg-white/[0.08] md:hidden"
          >
            {open ? (
              <X className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="overflow-hidden border-t border-white/5 md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                >
                  {t(link.key)}
                </a>
              ))}
              <div className="flex items-center justify-between gap-3 pt-2">
                <LanguageToggle layoutId="lang-mobile" />
                <Link
                  href={signedIn ? "/dashboard" : "/sign-in"}
                  onClick={() => setOpen(false)}
                  className="fondo-degradado inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px]"
                >
                  {signedIn
                    ? t("common.openDashboard")
                    : t("common.signIn")}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
