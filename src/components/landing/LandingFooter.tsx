"use client";

import { useI18n } from "@/components/providers/I18nProvider";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { Logo } from "@/components/ui/Logo";

export function LandingFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-slate-500">{t("common.tagline")}</p>
          </div>
          <LanguageToggle layoutId="lang-footer" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5 text-[11px] text-slate-500">
          <p>{t("footer.builtWith")}</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>{t("footer.privacy")}</span>
            <span>{t("footer.rights", { year: new Date().getFullYear() })}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
