import type { Metadata } from "next";
import { RegisterPanel } from "@/components/auth/RegisterPanel";

export const metadata: Metadata = {
  title: "Create account — LendLoop",
  description: "Join the neighborhood loop and start lending or borrowing tools.",
};

export default function SignUpPage() {
  return <RegisterPanel />;
}
