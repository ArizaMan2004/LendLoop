export type UserRole = "user" | "admin";

export interface ActorRef {
  _id: string;
  role: UserRole;
}

export interface ToolRef {
  ownerId: string;
  isAvailable: boolean;
}

export interface LoanRef {
  lenderId: string;
  borrowerId: string;
  status: "pending" | "approved" | "declined" | "returned";
}

export function canEditTool(actor: ActorRef, tool: Pick<ToolRef, "ownerId">): boolean {
  return tool.ownerId === actor._id;
}

export function canRemoveTool(actor: ActorRef, tool: Pick<ToolRef, "ownerId">): boolean {
  return actor.role === "admin" || tool.ownerId === actor._id;
}

export function canRequestBorrow(
  actor: Pick<ActorRef, "_id">,
  tool: ToolRef,
): { allowed: boolean; reason?: string } {
  if (tool.ownerId === actor._id) {
    return { allowed: false, reason: "You cannot borrow your own tool." };
  }
  if (!tool.isAvailable) {
    return { allowed: false, reason: "This tool is currently unavailable." };
  }
  return { allowed: true };
}

export function canRespondToLoan(
  actor: Pick<ActorRef, "_id">,
  loan: Pick<LoanRef, "lenderId" | "status">,
): boolean {
  return loan.lenderId === actor._id && loan.status === "pending";
}

export function canMarkLoanReturned(
  actor: Pick<ActorRef, "_id">,
  loan: Pick<LoanRef, "lenderId" | "status">,
): boolean {
  return loan.lenderId === actor._id && loan.status === "approved";
}

export function canPerformAdminAction(actor: Pick<ActorRef, "role">): boolean {
  return actor.role === "admin";
}

interface UserManagementTarget {
  _id: string;
  role: UserRole;
  disabled?: boolean;
  deletedAt?: number;
}

export function canChangeUserRole(
  actor: ActorRef,
  target: UserManagementTarget,
  adminCount: number,
): { allowed: boolean; reason?: string } {
  if (actor.role !== "admin") {
    return { allowed: false, reason: "Admin role required." };
  }
  if (actor._id === target._id) {
    return { allowed: false, reason: "You cannot change your own role." };
  }
  if (target.deletedAt) {
    return { allowed: false, reason: "This account was deleted." };
  }
  if (target.role === "admin" && adminCount <= 1) {
    return { allowed: false, reason: "At least one admin must remain." };
  }
  return { allowed: true };
}

export function canDisableUser(
  actor: ActorRef,
  target: UserManagementTarget,
  adminCount: number,
): { allowed: boolean; reason?: string } {
  if (actor.role !== "admin") {
    return { allowed: false, reason: "Admin role required." };
  }
  if (actor._id === target._id) {
    return { allowed: false, reason: "You cannot disable your own account." };
  }
  if (target.deletedAt) {
    return { allowed: false, reason: "This account was deleted." };
  }
  if (target.role === "admin" && adminCount <= 1) {
    return { allowed: false, reason: "At least one admin must remain." };
  }
  return { allowed: true };
}

export function canDeleteUser(
  actor: ActorRef,
  target: UserManagementTarget,
  adminCount: number,
): { allowed: boolean; reason?: string } {
  if (actor.role !== "admin") {
    return { allowed: false, reason: "Admin role required." };
  }
  if (actor._id === target._id) {
    return { allowed: false, reason: "You cannot delete your own account." };
  }
  if (target.deletedAt) {
    return { allowed: false, reason: "This account was already deleted." };
  }
  if (target.role === "admin" && adminCount <= 1) {
    return { allowed: false, reason: "At least one admin must remain." };
  }
  return { allowed: true };
}

const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates YYYY-MM-DD calendar format and requires endDate to be after startDate.
 */
export function isValidDateRange(startDate: string, endDate: string): boolean {
  if (!YMD_PATTERN.test(startDate) || !YMD_PATTERN.test(endDate)) {
    return false;
  }
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return false;
  }
  if (
    start.toISOString().slice(0, 10) !== startDate ||
    end.toISOString().slice(0, 10) !== endDate
  ) {
    return false;
  }
  return startDate < endDate;
}
