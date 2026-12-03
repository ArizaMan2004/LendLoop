import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginPanel } from "@/components/auth/LoginPanel";

export const metadata: Metadata = {
  title: "Sign in — LendLoop",
  description: "Sign in to manage your neighborhood tool loans.",
};

export default function SignInPage() {
  return (
    <AuthShell mode="signIn">
      <LoginPanel />
    </AuthShell>
  );
}
