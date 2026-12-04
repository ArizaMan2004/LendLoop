import type { Id } from "@convex/_generated/dataModel";
import type { ToolCategory, ToolCondition } from "@/lib/format";

export type LoanStatus = "pending" | "approved" | "declined" | "returned";

export interface CatalogTool {
  _id: Id<"tools">;
  name: string;
  category: ToolCategory;
  condition: ToolCondition;
  description: string;
  isAvailable: boolean;
  isMine: boolean;
  ownerName: string;
  ownerTrustedLender: boolean;
  createdAt: number;
}

export interface OwnedTool {
  _id: Id<"tools">;
  name: string;
  category: ToolCategory;
  condition: ToolCondition;
  description: string;
  isAvailable: boolean;
  createdAt: number;
}

export interface LoanView {
  _id: Id<"loans">;
  toolId: Id<"tools">;
  toolName: string;
  toolCategory: ToolCategory;
  lenderName: string;
  lenderTrusted: boolean;
  borrowerName: string;
  startDate: string;
  endDate: string;
  status: LoanStatus;
  isOverdue: boolean;
  lastAutomationSummary: string | null;
  lastAutomationAt: number | null;
  createdAt: number;
  returnedAt: number | null;
}

export interface NeighborhoodUser {
  _id: Id<"users">;
  name: string;
  role: "user" | "admin";
  trustedLender: boolean;
}

export interface AdminUser extends NeighborhoodUser {
  email: string;
  disabled: boolean;
  deleted: boolean;
  listingCount: number;
  createdAt: number;
}
