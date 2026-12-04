"use client";

import { UserButton } from "@clerk/nextjs";
import { useAction, useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  Inbox,
  LayoutGrid,
  ListChecks,
  Loader2,
  Package,
  Plus,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import { AdminPanel } from "@/components/dashboard/AdminPanel";
import { BorrowRequestModal } from "@/components/dashboard/BorrowRequestModal";
import { CreateToolModal } from "@/components/dashboard/CreateToolModal";
import { ListingCard } from "@/components/dashboard/ListingCard";
import { RequestCard } from "@/components/dashboard/RequestCard";
import { StatsStrip } from "@/components/dashboard/StatsStrip";
import { ToolCard } from "@/components/dashboard/ToolCard";
import {
  SegmentedTabs,
  type SegmentedOption,
} from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { Badge, TrustedBadge } from "@/components/ui/Badges";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { Logo } from "@/components/ui/Logo";
import {
  CATEGORY_OPTIONS,
  categoryKey,
  type ToolCategory,
} from "@/lib/format";
import type { CatalogTool, OwnedTool } from "@/lib/types";

type DashboardTab = "catalog" | "listings" | "requests" | "incoming" | "admin";

/**
 * Convex wraps thrown ConvexError messages in a long stack string. Prefer the
 * original payload so the UI shows the actionable sentence.
 */
function describeError(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: unknown }).data;
    if (typeof data === "string" && data.trim()) {
      return data;
    }
  }
  if (err instanceof Error) {
    const firstLine = err.message.split("\n").find((line) => line.trim());
    if (firstLine) {
      return firstLine;
    }
  }
  return fallback;
}

export function DashboardView() {
  const { t } = useI18n();
  const { isAuthenticated } = useConvexAuth();
  const syncUser = useMutation(api.users.syncCurrentUser);

  const [synced, setSynced] = useState(false);
  const [tab, setTab] = useState<DashboardTab>("catalog");
  const [category, setCategory] = useState<ToolCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<OwnedTool | null>(null);
  const [borrowing, setBorrowing] = useState<{
    _id: CatalogTool["_id"];
    name: string;
    ownerName: string;
  } | null>(null);

  useEffect(() => {
    if (!isAuthenticated || synced) {
      return;
    }
    let active = true;
    syncUser()
      .then(() => {
        if (active) {
          setSynced(true);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setActionError(describeError(err, t("dash.syncError")));
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, synced, syncUser, t]);

  const me = useQuery(api.users.me, synced ? {} : "skip");
  const allCatalog = useQuery(api.tools.listCatalog, me ? {} : "skip");
  const catalog = useQuery(
    api.tools.listCatalog,
    me ? { category: category === "all" ? undefined : category } : "skip",
  );
  const myListings = useQuery(api.tools.listMine, me ? {} : "skip");
  const myRequests = useQuery(api.loans.listMyRequests, me ? {} : "skip");
  const incomingRequests = useQuery(
    api.loans.listIncomingRequests,
    me ? {} : "skip",
  );
  const adminLoans = useQuery(
    api.loans.listAllForAdmin,
    me?.role === "admin" ? {} : "skip",
  );
  const adminUsers = useQuery(
    api.users.listUsersForAdmin,
    me?.role === "admin" ? {} : "skip",
  );

  const removeTool = useMutation(api.tools.remove);
  const respondToRequest = useMutation(api.loans.respondToRequest);
  const markReturned = useMutation(api.loans.markReturned);
  const setTrustedLender = useMutation(api.users.setTrustedLender);
  const setUserRole = useMutation(api.users.setUserRole);
  const setUserDisabled = useMutation(api.users.setUserDisabled);
  const deleteUser = useAction(api.users.deleteUser);

  const ready = Boolean(me);

  async function runAction(action: () => Promise<unknown>) {
    setActionError(null);
    try {
      await action();
    } catch (err) {
      setActionError(describeError(err, t("dash.actionError")));
    }
  }

  const pendingIncoming =
    incomingRequests?.filter((loan) => loan.status === "pending").length ?? 0;
  const availableCount =
    allCatalog?.filter((tool) => tool.isAvailable).length ?? 0;
  const activeLoans =
    myRequests?.filter((loan) => loan.status === "approved").length ?? 0;

  const tabOptions: SegmentedOption<DashboardTab>[] = [
    {
      id: "catalog",
      label: t("dash.tabs.all"),
      icon: <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
    {
      id: "listings",
      label: t("dash.tabs.mine"),
      icon: <Package className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
    {
      id: "requests",
      label: t("dash.tabs.requests"),
      icon: <Send className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
    {
      id: "incoming",
      label:
        pendingIncoming > 0
          ? t("dash.tabs.incomingCount", { count: pendingIncoming })
          : t("dash.tabs.incoming"),
      icon: <Inbox className="h-3.5 w-3.5" strokeWidth={1.75} />,
    },
  ];

  if (me?.role === "admin") {
    tabOptions.push({
      id: "admin",
      label: t("dash.tabs.admin"),
      icon: <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />,
    });
  }

  const categoryOptions: SegmentedOption<ToolCategory | "all">[] = [
    { id: "all", label: t("category.all") },
    ...CATEGORY_OPTIONS.map((option) => ({
      id: option.value,
      label: t(option.key),
    })),
  ];

  const needle = search.trim().toLowerCase();
  const visibleCatalog =
    catalog === undefined
      ? undefined
      : needle.length === 0
        ? catalog
        : catalog.filter((tool) =>
            [
              tool.name,
              tool.description,
              tool.ownerName,
              t(categoryKey(tool.category)),
            ].some((value) => value.toLowerCase().includes(needle)),
          );

  return (
    <div className="relative min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07080b]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />

          <div className="flex items-center gap-2">
            <LanguageToggle
              layoutId="lang-dashboard"
              className="hidden sm:flex"
            />
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              disabled={!ready}
              className="fondo-degradado hidden h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs sm:inline-flex disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
              {t("dash.listTool")}
            </button>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              {t("dash.subtitle")}
            </p>
            <h1 className="mt-1.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
              {me
                ? t("dash.greeting", { name: me.name })
                : t("dash.greetingFallback")}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {me && (
                <Badge tone={me.role === "admin" ? "brand" : "neutral"}>
                  {me.role === "admin"
                    ? t("dash.adminBadge")
                    : t("dash.memberBadge")}
                </Badge>
              )}
              {me?.trustedLender && (
                <TrustedBadge label={t("dash.trustedBadge")} />
              )}
              <LanguageToggle
                layoutId="lang-dashboard-mobile"
                className="sm:hidden"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(true)}
            disabled={!ready}
            className="fondo-degradado inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 self-start rounded-full px-5 text-xs sm:hidden disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
            {t("dash.listTool")}
          </button>
        </section>

        <StatsStrip
          available={availableCount}
          activeLoans={activeLoans}
          pending={pendingIncoming}
          loading={!ready}
        />

        {actionError && (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="cursor-pointer text-[11px] font-medium text-rose-100 underline underline-offset-2"
            >
              {t("common.dismiss")}
            </button>
          </div>
        )}

        {!ready ? (
          <div className="vidrio mt-6 flex items-center gap-3 rounded-2xl p-6 text-sm text-slate-400">
            <Loader2
              className="h-4 w-4 animate-spin text-amber-300"
              strokeWidth={2}
            />
            {t("dash.syncing")}
          </div>
        ) : (
          <>
            <div className="mt-6">
              <SegmentedTabs<DashboardTab>
                options={tabOptions}
                value={tab}
                onChange={setTab}
                layoutId="dashboard-tab-pill"
                ariaLabel={t("dash.subtitle")}
                size="md"
              />
            </div>

            <div className="mt-6">
              {tab === "catalog" && (
                <section>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight text-white">
                        {t("catalog.title")}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {t("catalog.subtitle")}
                      </p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                        strokeWidth={1.75}
                      />
                      <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t("dash.searchPlaceholder")}
                        aria-label={t("dash.searchPlaceholder")}
                        className="h-10 w-full rounded-full border border-white/10 bg-white/[0.04] pl-9 pr-3 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <SegmentedTabs<ToolCategory | "all">
                      options={categoryOptions}
                      value={category}
                      onChange={setCategory}
                      layoutId="dashboard-category-pill"
                      ariaLabel={t("catalog.filterLabel")}
                    />
                  </div>

                  {visibleCatalog === undefined ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {[0, 1, 2, 3, 4, 5].map((row) => (
                        <div
                          key={row}
                          className="h-40 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                        />
                      ))}
                    </div>
                  ) : visibleCatalog.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-12 text-center text-sm text-slate-500">
                      {needle.length > 0
                        ? t("dash.noResults")
                        : t("catalog.empty")}
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {visibleCatalog.map((tool) => (
                        <ToolCard
                          key={tool._id}
                          tool={tool}
                          isAdmin={me?.role === "admin"}
                          onBorrow={(selected) =>
                            setBorrowing({
                              _id: selected._id,
                              name: selected.name,
                              ownerName: selected.ownerName,
                            })
                          }
                          onRemove={(toolId) =>
                            runAction(() => removeTool({ toolId }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {tab === "listings" && (
                <section>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight text-white">
                        {t("listings.title")}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {t("listings.subtitle")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreate(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
                    >
                      <Plus className="h-3 w-3" strokeWidth={2} />
                      {t("listings.add")}
                    </button>
                  </div>

                  {myListings === undefined ? (
                    <div className="mt-4 space-y-2">
                      {[0, 1].map((row) => (
                        <div
                          key={row}
                          className="h-24 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                        />
                      ))}
                    </div>
                  ) : myListings.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center">
                      <ListChecks
                        className="mx-auto h-6 w-6 text-slate-600"
                        strokeWidth={1.75}
                      />
                      <p className="mt-3 text-sm text-slate-400">
                        {t("listings.empty")}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowCreate(true)}
                        className="fondo-degradado mt-4 inline-flex cursor-pointer items-center gap-1 rounded-full px-4 py-2 text-[11px]"
                      >
                        <Plus className="h-3 w-3" strokeWidth={2} />
                        {t("listings.emptyCta")}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2">
                      {myListings.map((tool) => (
                        <ListingCard
                          key={tool._id}
                          tool={tool}
                          onEdit={setEditing}
                          onDelete={(toolId) =>
                            runAction(() => removeTool({ toolId }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {tab === "requests" && (
                <section>
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    {t("requests.myTitle")}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {t("requests.mySubtitle")}
                  </p>

                  {myRequests === undefined ? (
                    <div className="mt-4 space-y-2">
                      {[0, 1].map((row) => (
                        <div
                          key={row}
                          className="h-20 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                        />
                      ))}
                    </div>
                  ) : myRequests.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-slate-500">
                      {t("requests.empty")}
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2">
                      {myRequests.map((loan) => (
                        <RequestCard key={loan._id} loan={loan} mode="mine" />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {tab === "incoming" && (
                <section>
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    {t("requests.incomingTitle")}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {t("requests.incomingSubtitle")}
                  </p>

                  {incomingRequests === undefined ? (
                    <div className="mt-4 space-y-2">
                      {[0, 1].map((row) => (
                        <div
                          key={row}
                          className="h-20 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                        />
                      ))}
                    </div>
                  ) : incomingRequests.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-slate-500">
                      {t("requests.incomingEmpty")}
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2">
                      {incomingRequests.map((loan) => (
                        <RequestCard
                          key={loan._id}
                          loan={loan}
                          mode="incoming"
                          onApprove={(loanId) =>
                            runAction(() =>
                              respondToRequest({
                                loanId,
                                decision: "approve",
                              }),
                            )
                          }
                          onDecline={(loanId) =>
                            runAction(() =>
                              respondToRequest({
                                loanId,
                                decision: "decline",
                              }),
                            )
                          }
                          onReturn={(loanId) =>
                            runAction(() => markReturned({ loanId }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {tab === "admin" && me?.role === "admin" && (
                <AdminPanel
                  users={adminUsers}
                  loans={adminLoans}
                  currentUserId={me?._id ?? ""}
                  onToggleTrusted={(member) =>
                    runAction(() =>
                      setTrustedLender({
                        userId: member._id,
                        trustedLender: !member.trustedLender,
                      }),
                    )
                  }
                  onToggleRole={(member) =>
                    runAction(() =>
                      setUserRole({
                        userId: member._id,
                        role: member.role === "admin" ? "user" : "admin",
                      }),
                    )
                  }
                  onToggleDisabled={(member) =>
                    runAction(() =>
                      setUserDisabled({
                        userId: member._id,
                        disabled: !member.disabled,
                      }),
                    )
                  }
                  onDelete={(member) => {
                    if (
                      !window.confirm(
                        t("admin.deleteConfirm", { name: member.name }),
                      )
                    ) {
                      return;
                    }
                    runAction(() => deleteUser({ userId: member._id }));
                  }}
                />
              )}
            </div>
          </>
        )}
      </main>

      {(showCreate || editing) && (
        <CreateToolModal
          initialTool={editing}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}

      {borrowing && (
        <BorrowRequestModal
          tool={borrowing}
          onClose={() => setBorrowing(null)}
          onRequested={() => setTab("requests")}
        />
      )}
    </div>
  );
}
