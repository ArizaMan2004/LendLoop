"use client";

import { useMutation } from "convex/react";
import { Loader2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api } from "@convex/_generated/api";
import { GlassModal, SpringButton } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  type ToolCategory,
  type ToolCondition,
} from "@/lib/format";
import type { OwnedTool } from "@/lib/types";

interface CreateToolModalProps {
  initialTool?: OwnedTool | null;
  onClose: () => void;
}

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]";

export function CreateToolModal({
  initialTool,
  onClose,
}: CreateToolModalProps) {
  const { t } = useI18n();
  const createTool = useMutation(api.tools.create);
  const updateTool = useMutation(api.tools.update);

  const [name, setName] = useState(initialTool?.name ?? "");
  const [category, setCategory] = useState<ToolCategory>(
    initialTool?.category ?? "power tools",
  );
  const [condition, setCondition] = useState<ToolCondition>(
    initialTool?.condition ?? "Good",
  );
  const [description, setDescription] = useState(
    initialTool?.description ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialTool);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (initialTool) {
        await updateTool({
          toolId: initialTool._id,
          name,
          category,
          condition,
          description,
        });
      } else {
        await createTool({
          name,
          category,
          condition,
          description,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("toolModal.error"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlassModal
      open
      onClose={onClose}
      labelledBy="create-tool-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="create-tool-title"
            className="text-lg font-semibold tracking-tight text-white"
          >
            {isEditing ? t("toolModal.editTitle") : t("toolModal.createTitle")}
          </h2>
          <p className="mt-1 text-xs text-slate-500">{t("listings.subtitle")}</p>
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
        <div>
          <label
            htmlFor="tool-name"
            className="block text-xs font-medium text-slate-300"
          >
            {t("toolModal.name")}
          </label>
          <input
            id="tool-name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("toolModal.namePlaceholder")}
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="tool-category"
              className="block text-xs font-medium text-slate-300"
            >
              {t("toolModal.category")}
            </label>
            <select
              id="tool-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ToolCategory)
              }
              className={`${fieldClass} cursor-pointer [&>option]:bg-[#0b0c10]`}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.key)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tool-condition"
              className="block text-xs font-medium text-slate-300"
            >
              {t("toolModal.condition")}
            </label>
            <select
              id="tool-condition"
              value={condition}
              onChange={(event) =>
                setCondition(event.target.value as ToolCondition)
              }
              className={`${fieldClass} cursor-pointer [&>option]:bg-[#0b0c10]`}
            >
              {CONDITION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.key)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="tool-description"
            className="block text-xs font-medium text-slate-300"
          >
            {t("toolModal.description")}
          </label>
          <textarea
            id="tool-description"
            required
            rows={3}
            minLength={5}
            maxLength={400}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t("toolModal.descriptionPlaceholder")}
            className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
          />
        </div>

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
            {submitting
              ? t("toolModal.saving")
              : isEditing
                ? t("toolModal.save")
                : t("toolModal.publish")}
          </SpringButton>
        </div>
      </form>
    </GlassModal>
  );
}
