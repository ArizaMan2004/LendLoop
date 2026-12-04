"use client";

import { Power, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge } from "@/components/ui/Badges";
import { RequestCard } from "@/components/dashboard/RequestCard";
import type { AdminUser, LoanView } from "@/lib/types";

interface AdminPanelProps {
  users: AdminUser[] | undefined;
  loans: LoanView[] | undefined;
  currentUserId: string;
  onToggleTrusted: (user: AdminUser) => void;
  onToggleRole: (user: AdminUser) => void;
  onToggleDisabled: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}

const actionClass =
  "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors";

export function AdminPanel({
  users,
  loans,
  currentUserId,
  onToggleTrusted,
  onToggleRole,
  onToggleDisabled,
  onDelete,
}: AdminPanelProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold tracking-tight text-white">
          {t("admin.title")}
        </h2>
        <p className="mt-1 text-xs text-slate-500">{t("admin.subtitle")}</p>

        <div className="vidrio mt-4 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/5 bg-white/[0.02] text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("admin.member")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.role")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.status")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.listings")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(users ?? []).map((member) => {
                const isSelf = member._id === currentUserId;
                return (
                  <tr
                    key={member._id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[13px] font-medium text-white">
                        <span className="truncate">{member.name}</span>
                        {isSelf && (
                          <span className="text-[10px] font-normal text-slate-500">
                            ({t("admin.you")})
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        {member.deleted ? "—" : member.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={member.role === "admin" ? "brand" : "neutral"}
                      >
                        {member.role === "admin"
                          ? t("admin.roleAdmin")
                          : t("admin.roleUser")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          member.deleted || member.disabled
                            ? "busy"
                            : "available"
                        }
                      >
                        {member.deleted
                          ? t("admin.deleted")
                          : member.disabled
                            ? t("admin.disabled")
                            : t("admin.active")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-400">
                      {member.listingCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {member.deleted ? (
                          <span className="text-[11px] text-slate-500">
                            {t("admin.deleted")}
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onToggleTrusted(member)}
                              className={`${actionClass} ${
                                member.trustedLender
                                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                              }`}
                            >
                              <ShieldCheck
                                className="h-3 w-3"
                                strokeWidth={1.75}
                              />
                              {member.trustedLender
                                ? t("admin.trustedLender")
                                : t("admin.markTrusted")}
                            </button>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onToggleRole(member)}
                                  className={`${actionClass} border-sky-400/20 bg-sky-400/10 text-sky-300 hover:bg-sky-400/15`}
                                >
                                  <UserCog
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  {member.role === "admin"
                                    ? t("admin.demote")
                                    : t("admin.makeAdmin")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleDisabled(member)}
                                  className={`${actionClass} ${
                                    member.disabled
                                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                                      : "border-rose-400/20 bg-rose-400/10 text-rose-300 hover:bg-rose-400/15"
                                  }`}
                                >
                                  <Power
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  {member.disabled
                                    ? t("admin.enable")
                                    : t("admin.disable")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(member)}
                                  className={`${actionClass} border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20`}
                                >
                                  <Trash2
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  {t("admin.delete")}
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight text-white">
          {t("admin.loansTitle")}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {t("admin.loansSubtitle")}
        </p>

        <div className="mt-4 space-y-2">
          {loans === undefined ? (
            [0, 1, 2].map((row) => (
              <div
                key={row}
                className="h-16 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
              />
            ))
          ) : loans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-8 text-center text-sm text-slate-500">
              {t("admin.loansEmpty")}
            </div>
          ) : (
            loans.map((loan) => (
              <RequestCard key={loan._id} loan={loan} mode="admin" />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
