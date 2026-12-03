"use client";

import { Pencil, Trash2, Wrench } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge } from "@/components/ui/Badges";
import { categoryKey, conditionKey } from "@/lib/format";
import type { OwnedTool } from "@/lib/types";

interface ListingCardProps {
  tool: OwnedTool;
  onEdit: (tool: OwnedTool) => void;
  onDelete: (toolId: OwnedTool["_id"]) => void;
}

export function ListingCard({ tool, onEdit, onDelete }: ListingCardProps) {
  const { t } = useI18n();

  return (
    <div className="vidrio flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-amber-300">
            <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
          <h3 className="text-sm font-semibold tracking-tight text-white">
            {tool.name}
          </h3>
          <Badge tone={tool.isAvailable ? "available" : "busy"}>
            {tool.isAvailable ? t("catalog.available") : t("catalog.onLoan")}
          </Badge>
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {t(categoryKey(tool.category))} ·{" "}
          {t(conditionKey(tool.condition))}
        </p>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-400">
          {tool.description}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(tool)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
        >
          <Pencil className="h-3 w-3" strokeWidth={1.75} />
          {t("listings.edit")}
        </button>
        <button
          type="button"
          onClick={() => onDelete(tool._id)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-[11px] font-medium text-rose-300 transition-colors hover:bg-rose-400/15"
        >
          <Trash2 className="h-3 w-3" strokeWidth={1.75} />
          {t("listings.delete")}
        </button>
      </div>
    </div>
  );
}
