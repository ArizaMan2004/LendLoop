"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Trash2, Wrench } from "lucide-react";
import { SPRING_TRANSITION } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge, TrustedBadge } from "@/components/ui/Badges";
import { categoryKey, conditionKey } from "@/lib/format";
import type { CatalogTool } from "@/lib/types";

interface ToolCardProps {
  tool: CatalogTool;
  isAdmin: boolean;
  onBorrow: (tool: CatalogTool) => void;
  onRemove: (toolId: CatalogTool["_id"]) => void;
}

export function ToolCard({
  tool,
  isAdmin,
  onBorrow,
  onRemove,
}: ToolCardProps) {
  const { t } = useI18n();

  return (
    <motion.article
      whileHover={{ y: -3, scale: 1.01 }}
      transition={SPRING_TRANSITION}
      className="vidrio flex flex-col rounded-2xl p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-300">
            <Wrench className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold tracking-tight text-white">
              {tool.name}
            </h3>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {t(categoryKey(tool.category))} ·{" "}
              {t(conditionKey(tool.condition))}
            </p>
          </div>
        </div>
        <Badge tone={tool.isAvailable ? "available" : "busy"}>
          {tool.isAvailable ? t("catalog.available") : t("catalog.onLoan")}
        </Badge>
      </div>

      <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-slate-400">
        {tool.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-slate-500">
          <span className="truncate">
            {tool.isMine
              ? t("catalog.listedByYou")
              : t("catalog.listedBy", { name: tool.ownerName })}
          </span>
          {tool.ownerTrustedLender && (
            <TrustedBadge label={t("catalog.trusted")} />
          )}
        </div>

        <div className="flex items-center gap-2">
          {!tool.isMine && tool.isAvailable && (
            <button
              type="button"
              onClick={() => onBorrow(tool)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-400/15"
            >
              {t("catalog.requestBorrow")}
              <ArrowRight className="h-3 w-3" strokeWidth={2} />
            </button>
          )}
          {isAdmin && !tool.isMine && (
            <button
              type="button"
              onClick={() => onRemove(tool._id)}
              aria-label={t("catalog.adminRemove")}
              title={t("catalog.adminRemove")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/20 bg-rose-400/10 p-1.5 text-rose-300 transition-colors hover:bg-rose-400/15"
            >
              <Trash2 className="h-3 w-3" strokeWidth={1.75} />
            </button>
          )}
          {tool.isMine && !isAdmin && (
            <ShieldCheck
              className="h-3.5 w-3.5 text-slate-600"
              strokeWidth={1.75}
            />
          )}
        </div>
      </div>
    </motion.article>
  );
}
