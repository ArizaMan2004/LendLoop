"use client";

import { UserButton } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  Bell,
  CheckCircle2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Wrench,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  CATEGORY_OPTIONS,
  formatCategoryLabel,
  formatRelativeAutomation,
  LOAN_STATUS_STYLES,
  type ToolCategory,
  type ToolCondition,
} from "@/lib/format";
import { BorrowModal } from "./BorrowModal";
import { ToolFormModal } from "./ToolFormModal";

type ActiveTab =
  | "catalog"
  | "my-listings"
  | "my-requests"
  | "incoming-requests"
  | "admin";

export function LendLoopApp() {
  const { isAuthenticated } = useConvexAuth();
  const syncUser = useMutation(api.users.syncCurrentUser);
  const [synced, setSynced] = useState(false);
  const [tab, setTab] = useState<ActiveTab>("catalog");
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | "all">(
    "all",
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTool, setEditingTool] = useState<{
    _id: Id<"tools">;
    name: string;
    category: ToolCategory;
    condition: ToolCondition;
    description: string;
  } | null>(null);
  const [borrowingTool, setBorrowingTool] = useState<{
    _id: Id<"tools">;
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
      .catch((err) => {
        if (active) {
          setActionError(
            err instanceof Error ? err.message : "Failed to sync user profile.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, synced, syncUser]);

  const me = useQuery(api.users.me, synced ? {} : "skip");
  const catalog = useQuery(
    api.tools.listCatalog,
    me ? { category: categoryFilter === "all" ? undefined : categoryFilter } : "skip",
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

  async function runAction(fn: () => Promise<unknown>) {
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  const pendingIncomingCount =
    incomingRequests?.filter((r) => r.status === "pending").length ?? 0;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold tracking-tight">
                  LendLoop
                </span>
                {me?.role === "admin" && (
                  <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[11px] font-medium text-white">
                    Admin
                  </span>
                )}
                {me?.trustedLender && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                    <ShieldCheck className="h-3 w-3" />
                    Trusted Lender
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                Borrow what you need. Lend what you don&apos;t.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              List a tool
            </button>
            <UserButton />
          </div>
        </div>

        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-6 pb-0">
          {(
            [
              { id: "catalog", label: "All tools" },
              { id: "my-listings", label: "My listings" },
              { id: "my-requests", label: "My requests" },
              {
                id: "incoming-requests",
                label:
                  pendingIncomingCount > 0
                    ? `Incoming requests (${pendingIncomingCount})`
                    : "Incoming requests",
              },
              ...(me?.role === "admin"
                ? [{ id: "admin" as const, label: "Admin" }]
                : []),
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border-b-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "border-emerald-700 text-emerald-800"
                    : "border-transparent text-stone-500 hover:text-stone-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {actionError && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-medium underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {!me ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Syncing your neighborhood profile...
          </div>
        ) : (
          <>
            {tab === "catalog" && (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Neighborhood Tools</h2>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter("all")}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        categoryFilter === "all"
                          ? "bg-stone-900 text-white"
                          : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-100"
                      }`}
                    >
                      All
                    </button>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setCategoryFilter(cat.value)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                          categoryFilter === cat.value
                            ? "bg-stone-900 text-white"
                            : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-100"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {catalog === undefined ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="h-36 animate-pulse rounded-xl border border-stone-200 bg-white"
                      />
                    ))}
                  </div>
                ) : catalog.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                    No tools match this category yet.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {catalog.map((tool) => (
                      <div
                        key={tool._id}
                        className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-stone-900">
                                {tool.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-stone-500">
                                {formatCategoryLabel(tool.category)} &middot;{" "}
                                {tool.condition}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                tool.isAvailable
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {tool.isAvailable ? "Available" : "On Loan"}
                            </span>
                          </div>

                          <p className="mt-3 text-sm text-stone-600">
                            {tool.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                          <div className="flex items-center gap-1.5 text-xs text-stone-500">
                            <span>
                              {tool.isMine ? "Listed by you" : tool.ownerName}
                            </span>
                            {tool.ownerTrustedLender && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                <ShieldCheck className="h-3 w-3" />
                                Trusted
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!tool.isMine && tool.isAvailable && (
                              <button
                                type="button"
                                onClick={() =>
                                  setBorrowingTool({
                                    _id: tool._id,
                                    name: tool.name,
                                    ownerName: tool.ownerName,
                                  })
                                }
                                className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer"
                              >
                                Request borrow
                              </button>
                            )}
                            {me.role === "admin" && !tool.isMine && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(() =>
                                    removeTool({ toolId: tool._id }),
                                  )
                                }
                                className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                Admin remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === "my-listings" && (
              <section>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">My Listings</h2>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add tool
                  </button>
                </div>

                {myListings === undefined ? (
                  <p className="mt-4 text-sm text-stone-500">Loading...</p>
                ) : myListings.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                    You haven&apos;t listed any tools yet.
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {myListings.map((tool) => (
                      <div
                        key={tool._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{tool.name}</h3>
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                tool.isAvailable
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {tool.isAvailable ? "Available" : "On Loan"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-stone-500">
                            {formatCategoryLabel(tool.category)} &middot;{" "}
                            {tool.condition}
                          </p>
                          <p className="mt-2 text-sm text-stone-600">
                            {tool.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingTool({
                                _id: tool._id,
                                name: tool.name,
                                category: tool.category,
                                condition: tool.condition,
                                description: tool.description,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAction(() => removeTool({ toolId: tool._id }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === "my-requests" && (
              <section>
                <h2 className="text-lg font-semibold">My Borrow Requests</h2>
                {myRequests === undefined ? (
                  <p className="mt-4 text-sm text-stone-500">Loading...</p>
                ) : myRequests.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                    You haven&apos;t requested any tools yet.
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {myRequests.map((loan) => {
                      const badge = LOAN_STATUS_STYLES[loan.status];
                      const automationText = formatRelativeAutomation(
                        loan.lastAutomationSummary,
                        loan.lastAutomationAt,
                      );
                      return (
                        <div
                          key={loan._id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold">{loan.toolName}</h3>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                              {loan.isOverdue && (
                                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                                  Overdue
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-stone-500">
                              Owner: {loan.lenderName} &middot; {loan.startDate}{" "}
                              to {loan.endDate}
                            </p>
                            {automationText && (
                              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone-500">
                                <Bell className="h-3.5 w-3.5 text-emerald-700" />
                                {automationText}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {tab === "incoming-requests" && (
              <section>
                <h2 className="text-lg font-semibold">Incoming Requests</h2>
                {incomingRequests === undefined ? (
                  <p className="mt-4 text-sm text-stone-500">Loading...</p>
                ) : incomingRequests.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                    No neighbors have requested your tools yet.
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {incomingRequests.map((loan) => {
                      const badge = LOAN_STATUS_STYLES[loan.status];
                      const automationText = formatRelativeAutomation(
                        loan.lastAutomationSummary,
                        loan.lastAutomationAt,
                      );
                      return (
                        <div
                          key={loan._id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold">{loan.toolName}</h3>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                              {loan.isOverdue && (
                                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                                  Overdue
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-stone-500">
                              Requested by {loan.borrowerName} &middot;{" "}
                              {loan.startDate} to {loan.endDate}
                            </p>
                            {automationText && (
                              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone-500">
                                <Bell className="h-3.5 w-3.5 text-emerald-700" />
                                {automationText}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {loan.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(() =>
                                      respondToRequest({
                                        loanId: loan._id,
                                        decision: "approve",
                                      }),
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(() =>
                                      respondToRequest({
                                        loanId: loan._id,
                                        decision: "decline",
                                      }),
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Decline
                                </button>
                              </>
                            )}
                            {loan.status === "approved" && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(() =>
                                    markReturned({ loanId: loan._id }),
                                  )
                                }
                                className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer"
                              >
                                Mark as returned
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {tab === "admin" && me.role === "admin" && (
              <section className="space-y-8">
                <div>
                  <h2 className="text-lg font-semibold">
                    Admin: Neighborhood Lenders
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Mark reliable neighbors as Trusted Lenders or manage listings
                    from the catalog tab.
                  </p>
                  <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                        <tr>
                          <th className="px-4 py-3 font-medium">Member</th>
                          <th className="px-4 py-3 font-medium">Role</th>
                          <th className="px-4 py-3 font-medium">Listings</th>
                          <th className="px-4 py-3 font-medium">Trust</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {(adminUsers ?? []).map((member) => (
                          <tr key={member._id}>
                            <td className="px-4 py-3">
                              <div className="font-medium">{member.name}</div>
                              <div className="text-xs text-stone-500">
                                {member.email}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs capitalize">
                              {member.role}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {member.listingCount}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(() =>
                                    setTrustedLender({
                                      userId: member._id,
                                      trustedLender: !member.trustedLender,
                                    }),
                                  )
                                }
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                  member.trustedLender
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "border border-stone-300 text-stone-700 hover:bg-stone-50"
                                }`}
                              >
                                {member.trustedLender
                                  ? "Trusted Lender"
                                  : "Mark as Trusted"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Admin: All Loans</h2>
                  <div className="mt-4 space-y-2">
                    {(adminLoans ?? []).length === 0 ? (
                      <div className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center text-sm text-stone-500">
                        No loans recorded yet.
                      </div>
                    ) : (
                      (adminLoans ?? []).map((loan) => {
                        const badge = LOAN_STATUS_STYLES[loan.status];
                        const automationText = formatRelativeAutomation(
                          loan.lastAutomationSummary,
                          loan.lastAutomationAt,
                        );
                        return (
                          <div
                            key={loan._id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-5 py-3.5"
                          >
                            <div>
                              <span className="font-medium">{loan.toolName}</span>{" "}
                              <span className="text-xs text-stone-500">
                                ({loan.lenderName} &rarr; {loan.borrowerName})
                              </span>
                              <div className="mt-0.5 text-xs text-stone-500">
                                {loan.startDate} to {loan.endDate}
                                {automationText ? ` · ${automationText}` : ""}
                              </div>
                            </div>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {(showCreateModal || editingTool) && (
        <ToolFormModal
          initialTool={editingTool}
          onClose={() => {
            setShowCreateModal(false);
            setEditingTool(null);
          }}
        />
      )}

      {borrowingTool && (
        <BorrowModal
          tool={borrowingTool}
          onClose={() => setBorrowingTool(null)}
          onRequested={() => setTab("my-requests")}
        />
      )}
    </div>
  );
}
