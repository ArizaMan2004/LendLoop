"use client";

import {
  Bell,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge, StatusBadge } from "@/components/ui/Badges";
import {
  automationSummaryLabel,
  formatDateRange,
  formatRelativeTime,
  STATUS_KEYS,
} from "@/lib/format";
import type { LoanView } from "@/lib/types";

interface RequestCardProps {
  loan: LoanView;
  mode: "mine" | "incoming" | "admin";
  onApprove?: (loanId: LoanView["_id"]) => void;
  onDecline?: (loanId: LoanView["_id"]) => void;
  onReturn?: (loanId: LoanView["_id"]) => void;
}

export function RequestCard({
  loan,
  mode,
  onApprove,
  onDecline,
  onReturn,
}: RequestCardProps) {
  const { t, locale } = useI18n();

  const automationLabel = automationSummaryLabel(
    loan.lastAutomationSummary,
    t,
  );
  const automationWhen =
    loan.lastAutomationAt !== null
      ? formatRelativeTime(loan.lastAutomationAt, t)
      : null;

  const meta =
    mode === "mine"
      ? t("requests.owner", { name: loan.lenderName })
      : mode === "incoming"
        ? t("requests.requestedBy", { name: loan.borrowerName })
        : `${loan.lenderName} → ${loan.borrowerName}`;

  return (
    <div className="vidrio flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-white">
            {loan.toolName}
          </h3>
          <StatusBadge
            status={loan.status}
            label={t(STATUS_KEYS[loan.status])}
          />
          {loan.isOverdue && (
            <Badge tone="busy">{t("requests.overdue")}</Badge>
          )}
        </div>

        <p className="mt-1 text-[11px] text-slate-500">{meta}</p>
        <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
          {formatDateRange(loan.startDate, loan.endDate, locale)}
        </p>

        {automationLabel && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <Bell className="h-3 w-3 text-emerald-300" strokeWidth={1.75} />
            {automationLabel}
            {automationWhen && (
              <span className="text-slate-600">· {automationWhen}</span>
            )}
          </p>
        )}
      </div>

      {mode === "incoming" && (
        <div className="flex flex-wrap items-center gap-2">
          {loan.status === "pending" && (
            <>
              <button
                type="button"
                onClick={() => onApprove?.(loan._id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400/15"
              >
                <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                {t("requests.approve")}
              </button>
              <button
                type="button"
                onClick={() => onDecline?.(loan._id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
              >
                <XCircle className="h-3 w-3" strokeWidth={1.75} />
                {t("requests.decline")}
              </button>
            </>
          )}
          {loan.status === "approved" && (
            <button
              type="button"
              onClick={() => onReturn?.(loan._id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-400/15"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              {t("requests.markReturned")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
