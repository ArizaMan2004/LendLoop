import { describe, expect, it } from "vitest";
import {
  canEditTool,
  canMarkLoanReturned,
  canPerformAdminAction,
  canRemoveTool,
  canRequestBorrow,
  canRespondToLoan,
  isValidDateRange,
} from "../convex/lib/rbac";

describe("LendLoop RBAC policy guards", () => {
  const userA = { _id: "user_a", role: "user" as const };
  const userB = { _id: "user_b", role: "user" as const };
  const admin = { _id: "user_admin", role: "admin" as const };

  const toolOwnedByA = { ownerId: "user_a", isAvailable: true };
  const unavailableToolOwnedByA = { ownerId: "user_a", isAvailable: false };

  it("allows only owners to edit tools (even admins cannot edit someone else's listing)", () => {
    expect(canEditTool(userA, toolOwnedByA)).toBe(true);
    expect(canEditTool(userB, toolOwnedByA)).toBe(false);
    expect(canEditTool(admin, toolOwnedByA)).toBe(false);
  });

  it("allows owners and admins to remove tools, but blocks other users", () => {
    expect(canRemoveTool(userA, toolOwnedByA)).toBe(true);
    expect(canRemoveTool(admin, toolOwnedByA)).toBe(true);
    expect(canRemoveTool(userB, toolOwnedByA)).toBe(false);
  });

  it("prevents borrowing own tools or unavailable tools", () => {
    expect(canRequestBorrow(userA, toolOwnedByA).allowed).toBe(false);
    expect(canRequestBorrow(userB, unavailableToolOwnedByA).allowed).toBe(false);
    expect(canRequestBorrow(userB, toolOwnedByA).allowed).toBe(true);
  });

  it("allows only the tool lender to approve/decline pending loans or mark returned", () => {
    const pendingLoan = { lenderId: "user_a", status: "pending" as const };
    const approvedLoan = { lenderId: "user_a", status: "approved" as const };

    expect(canRespondToLoan(userA, pendingLoan)).toBe(true);
    expect(canRespondToLoan(userB, pendingLoan)).toBe(false);
    expect(canRespondToLoan(userA, approvedLoan)).toBe(false);

    expect(canMarkLoanReturned(userA, approvedLoan)).toBe(true);
    expect(canMarkLoanReturned(userB, approvedLoan)).toBe(false);
    expect(canMarkLoanReturned(userA, pendingLoan)).toBe(false);
  });

  it("restricts admin actions strictly to admin role", () => {
    expect(canPerformAdminAction(admin)).toBe(true);
    expect(canPerformAdminAction(userA)).toBe(false);
  });

  it("validates YYYY-MM-DD date ranges", () => {
    expect(isValidDateRange("2026-12-01", "2026-12-05")).toBe(true);
    expect(isValidDateRange("2026-12-05", "2026-12-01")).toBe(false);
    expect(isValidDateRange("2026-02-30", "2026-03-02")).toBe(false);
    expect(isValidDateRange("12/01/2026", "12/05/2026")).toBe(false);
  });
});
