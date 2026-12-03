import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard — LendLoop",
  description: "Manage your neighborhood tool listings, requests and loans.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
