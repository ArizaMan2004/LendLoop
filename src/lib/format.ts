import type { TranslationKey } from "@/lib/i18n/dictionaries";
import type { LoanStatus } from "@/lib/types";

export type TFunction = (
  key: TranslationKey,
  vars?: Record<string, string | number>,
) => string;

export const CATEGORY_OPTIONS = [
  { value: "power tools", key: "category.powerTools" },
  { value: "garden", key: "category.garden" },
  { value: "kitchen", key: "category.kitchen" },
  { value: "camping", key: "category.camping" },
  { value: "electronics", key: "category.electronics" },
  { value: "other", key: "category.other" },
] as const satisfies ReadonlyArray<{
  value: string;
  key: TranslationKey;
}>;

export type ToolCategory = (typeof CATEGORY_OPTIONS)[number]["value"];

const CATEGORY_KEYS: Record<ToolCategory, TranslationKey> = {
  "power tools": "category.powerTools",
  garden: "category.garden",
  kitchen: "category.kitchen",
  camping: "category.camping",
  electronics: "category.electronics",
  other: "category.other",
};

export function categoryKey(category: ToolCategory): TranslationKey {
  return CATEGORY_KEYS[category] ?? "category.other";
}

export const CONDITION_OPTIONS = [
  { value: "New", key: "condition.new" },
  { value: "Like New", key: "condition.likeNew" },
  { value: "Good", key: "condition.good" },
  { value: "Fair", key: "condition.fair" },
] as const satisfies ReadonlyArray<{
  value: string;
  key: TranslationKey;
}>;

export type ToolCondition = (typeof CONDITION_OPTIONS)[number]["value"];

const CONDITION_KEYS: Record<ToolCondition, TranslationKey> = {
  New: "condition.new",
  "Like New": "condition.likeNew",
  Good: "condition.good",
  Fair: "condition.fair",
};

export function conditionKey(condition: ToolCondition): TranslationKey {
  return CONDITION_KEYS[condition] ?? "condition.good";
}

export const STATUS_KEYS: Record<LoanStatus, TranslationKey> = {
  pending: "status.pending",
  approved: "status.approved",
  declined: "status.declined",
  returned: "status.returned",
};

const AUTOMATION_KEYS: Record<string, TranslationKey> = {
  "Request notification sent": "automation.requestSent",
  "Approval notification sent": "automation.approvalSent",
  "Decline notification sent": "automation.declineSent",
  "Return notification sent": "automation.returnSent",
  "Reminder sent": "automation.reminderSent",
  "Webhook not configured": "automation.notConfigured",
};

/**
 * Server-side summaries are intentionally stable English tokens; the client
 * localizes them without leaking presentation concerns into Convex.
 */
export function automationSummaryLabel(
  summary: string | null,
  t: TFunction,
): string | null {
  if (!summary) {
    return null;
  }
  if (summary.startsWith("Webhook failed")) {
    return t("automation.failed");
  }
  const key = AUTOMATION_KEYS[summary];
  return key ? t(key) : summary;
}

export function formatRelativeTime(
  timestampMs: number,
  t: TFunction,
  nowMs: number = Date.now(),
): string {
  const diffDays = Math.floor((nowMs - timestampMs) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) {
    return t("time.today");
  }
  if (diffDays === 1) {
    return t("time.yesterday");
  }
  return t("time.daysAgo", { count: diffDays });
}

export function formatToolCount(count: number, t: TFunction): string {
  return count === 1
    ? t("tools.countOne")
    : t("tools.count", { count });
}

const DATE_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
};

export function formatShortDate(ymd: string, locale: string): string {
  const date = new Date(`${ymd}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return ymd;
  }
  return new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? "en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  locale: string,
): string {
  return `${formatShortDate(startDate, locale)} → ${formatShortDate(endDate, locale)}`;
}

export function defaultDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

export function nextDayYmd(ymd: string): string {
  const date = new Date(`${ymd}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
