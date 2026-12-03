"use client";

import { useI18n } from "@/components/providers/I18nProvider";
import { SegmentedTabs } from "@/components/motion/Primitives";
import type { Locale } from "@/lib/i18n/dictionaries";

const LANGUAGE_OPTIONS = [
  { id: "en", label: "EN" },
  { id: "es", label: "ES" },
] as const;

interface LanguageToggleProps {
  className?: string;
  layoutId?: string;
}

export function LanguageToggle({
  className,
  layoutId = "language-toggle",
}: LanguageToggleProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <SegmentedTabs<Locale>
      options={LANGUAGE_OPTIONS}
      value={locale}
      onChange={setLocale}
      layoutId={layoutId}
      ariaLabel={t("common.switchLanguage")}
      className={className}
    />
  );
}
