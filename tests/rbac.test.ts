import { describe, expect, it } from "vitest";
import {
  canChangeUserRole,
  canDeleteUser,
  canDisableUser,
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

  it("guards role changes against self-demotion and an adminless system", () => {
    expect(canChangeUserRole(userB, userA, 2).allowed).toBe(false);
    expect(canChangeUserRole(admin, admin, 2).allowed).toBe(false);

    const otherAdmin = { _id: "user_admin_2", role: "admin" as const };
    expect(canChangeUserRole(admin, otherAdmin, 1).allowed).toBe(false);
    expect(canChangeUserRole(admin, otherAdmin, 2).allowed).toBe(true);
    expect(canChangeUserRole(admin, userA, 1).allowed).toBe(true);

    const deleted = { _id: "user_deleted", role: "user" as const, deletedAt: 1 };
    expect(canChangeUserRole(admin, deleted, 2).allowed).toBe(false);
  });

  it("guards disabling against self-lockout and an adminless system", () => {
    expect(canDisableUser(userB, userA, 2).allowed).toBe(false);
    expect(canDisableUser(admin, admin, 2).allowed).toBe(false);

    const otherAdmin = { _id: "user_admin_2", role: "admin" as const };
    expect(canDisableUser(admin, otherAdmin, 1).allowed).toBe(false);
    expect(canDisableUser(admin, otherAdmin, 2).allowed).toBe(true);
    expect(canDisableUser(admin, userA, 1).allowed).toBe(true);

    const deleted = { _id: "user_deleted", role: "user" as const, deletedAt: 1 };
    expect(canDisableUser(admin, deleted, 2).allowed).toBe(false);
  });

  it("guards deletion against self-deletion, repeat deletion and an adminless system", () => {
    expect(canDeleteUser(userB, userA, 2).allowed).toBe(false);
    expect(canDeleteUser(admin, admin, 2).allowed).toBe(false);

    const alreadyDeleted = {
      _id: "user_deleted",
      role: "user" as const,
      deletedAt: 1,
    };
    expect(canDeleteUser(admin, alreadyDeleted, 2).allowed).toBe(false);

    const otherAdmin = { _id: "user_admin_2", role: "admin" as const };
    expect(canDeleteUser(admin, otherAdmin, 1).allowed).toBe(false);
    expect(canDeleteUser(admin, otherAdmin, 2).allowed).toBe(true);
    expect(canDeleteUser(admin, userA, 1).allowed).toBe(true);
  });

  it("validates YYYY-MM-DD date ranges and requires an end after the start", () => {
    expect(isValidDateRange("2026-12-01", "2026-12-05")).toBe(true);
    expect(isValidDateRange("2026-12-05", "2026-12-01")).toBe(false);
    expect(isValidDateRange("2026-12-05", "2026-12-05")).toBe(false);
    expect(isValidDateRange("2026-02-30", "2026-03-02")).toBe(false);
    expect(isValidDateRange("12/01/2026", "12/05/2026")).toBe(false);
  });
});
