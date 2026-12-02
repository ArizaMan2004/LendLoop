export const CATEGORY_OPTIONS = [
  { value: "power tools", label: "Power Tools" },
  { value: "garden", label: "Garden" },
  { value: "kitchen", label: "Kitchen" },
  { value: "camping", label: "Camping" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
] as const;

export type ToolCategory = (typeof CATEGORY_OPTIONS)[number]["value"];

export const CONDITION_OPTIONS = ["New", "Like New", "Good", "Fair"] as const;

export type ToolCondition = (typeof CONDITION_OPTIONS)[number];

export function formatCategoryLabel(category: string): string {
  const match = CATEGORY_OPTIONS.find((item) => item.value === category);
  return match ? match.label : category;
}

export function formatRelativeAutomation(
  summary: string | null,
  timestampMs: number | null,
  nowMs: number = Date.now(),
): string | null {
  if (!summary || !timestampMs) {
    return null;
  }
  const diffDays = Math.floor((nowMs - timestampMs) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) {
    return `${summary} today`;
  }
  if (diffDays === 1) {
    return `${summary} 1 day ago`;
  }
  return `${summary} ${diffDays} days ago`;
}

export const LOAN_STATUS_STYLES: Record<
  "pending" | "approved" | "declined" | "returned",
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  declined: {
    label: "Declined",
    className: "bg-stone-100 text-stone-600 border-stone-200",
  },
  returned: {
    label: "Returned",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
};
