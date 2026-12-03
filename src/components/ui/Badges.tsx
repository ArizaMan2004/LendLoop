import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { LoanStatus } from "@/lib/types";

export type BadgeTone =
  | "neutral"
  | "brand"
  | "available"
  | "busy"
  | "pending"
  | "approved"
  | "declined"
  | "returned"
  | "trusted";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-white/10 bg-white/[0.04] text-slate-300",
  brand: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  available: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  busy: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  approved: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  declined: "border-white/10 bg-white/[0.04] text-slate-400",
  returned: "border-sky-400/20 bg-sky-400/10 text-sky-300",
  trusted: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function TrustedBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <Badge
      tone="trusted"
      className={className}
      icon={<ShieldCheck className="h-3 w-3" strokeWidth={1.75} />}
    >
      {label}
    </Badge>
  );
}

const STATUS_TONES: Record<LoanStatus, BadgeTone> = {
  pending: "pending",
  approved: "approved",
  declined: "declined",
  returned: "returned",
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: LoanStatus;
  label: string;
  className?: string;
}) {
  return (
    <Badge tone={STATUS_TONES[status]} className={className}>
      {label}
    </Badge>
  );
}
