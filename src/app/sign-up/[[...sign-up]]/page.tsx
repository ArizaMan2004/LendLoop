import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterPanel } from "@/components/auth/RegisterPanel";

export const metadata: Metadata = {
  title: "Create account — LendLoop",
  description: "Join the neighborhood loop and start lending or borrowing tools.",
};

export default function SignUpPage() {
  return (
    <AuthShell mode="signUp">
      <RegisterPanel />
    </AuthShell>
  );
}
