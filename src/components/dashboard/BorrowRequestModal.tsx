"use client";

import { useMutation } from "convex/react";
import { CalendarDays, Loader2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { GlassModal, SpringButton } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { defaultDateOffset, nextDayYmd } from "@/lib/format";

interface BorrowRequestModalProps {
  tool: {
    _id: Id<"tools">;
    name: string;
    ownerName: string;
  };
  onClose: () => void;
  onRequested: () => void;
}

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none transition [color-scheme:dark] focus:border-amber-400/50 focus:bg-white/[0.06]";

export function BorrowRequestModal({
  tool,
  onClose,
  onRequested,
}: BorrowRequestModalProps) {
  const { t } = useI18n();
  const requestBorrow = useMutation(api.loans.requestBorrow);

  const [startDate, setStartDate] = useState(() => defaultDateOffset(0));
  const [endDate, setEndDate] = useState(() => defaultDateOffset(3));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await requestBorrow({
        toolId: tool._id,
        startDate,
        endDate,
      });
      onRequested();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("borrow.error"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlassModal open onClose={onClose} labelledBy="borrow-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="borrow-title"
            className="text-lg font-semibold tracking-tight text-white"
          >
            {t("borrow.title")}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {t("borrow.tool")}:{" "}
            <span className="text-slate-300">{tool.name}</span> ·{" "}
            {t("borrow.owner")}:{" "}
            <span className="text-slate-300">{tool.ownerName}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="borrow-start"
              className="block text-xs font-medium text-slate-300"
            >
              {t("borrow.start")}
            </label>
            <input
              id="borrow-start"
              type="date"
              required
              value={startDate}
              onChange={(event) => {
                const next = event.target.value;
                setStartDate(next);
                if (endDate <= next) {
                  setEndDate(nextDayYmd(next));
                }
              }}
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="borrow-end"
              className="block text-xs font-medium text-slate-300"
            >
              {t("borrow.end")}
            </label>
            <input
              id="borrow-end"
              type="date"
              required
              min={nextDayYmd(startDate)}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
          <CalendarDays className="h-3 w-3" strokeWidth={1.75} />
          {t("borrow.start")} → {t("borrow.end")}
        </p>

        {error && (
          <p className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <SpringButton
            onClick={onClose}
            className="border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
          >
            {t("common.cancel")}
          </SpringButton>
          <SpringButton
            type="submit"
            disabled={submitting}
            className="fondo-degradado"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
            )}
            {submitting ? t("borrow.sending") : t("borrow.submit")}
          </SpringButton>
        </div>
      </form>
    </GlassModal>
  );
}
