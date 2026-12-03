"use client";

import { useAuth, useSignIn } from "@clerk/nextjs";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useI18n } from "@/components/providers/I18nProvider";

function clerkErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const candidate = error as { longMessage?: string; message?: string };
    return candidate.longMessage ?? candidate.message ?? fallback;
  }
  return fallback;
}

export function LoginPanel() {
  const { t } = useI18n();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signIn } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/dashboard");
    }
  }, [isSignedIn, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !signIn || submitting) {
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const created = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (created.error) {
        setError(
          clerkErrorMessage(created.error, t("auth.invalidCredentials")),
        );
        return;
      }

      const finalized = await signIn.finalize();

      if (finalized.error) {
        setError(clerkErrorMessage(finalized.error, t("auth.genericError")));
        return;
      }

      router.replace("/dashboard");
    } catch (err) {
      setError(clerkErrorMessage(err, t("auth.genericError")));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="sign-in-email"
            className="block text-xs font-medium text-slate-300"
          >
            {t("auth.email")}
          </label>
          <input
            id="sign-in-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t("auth.emailPlaceholder")}
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
          />
        </div>

        <div>
          <label
            htmlFor="sign-in-password"
            className="block text-xs font-medium text-slate-300"
          >
            {t("auth.password")}
          </label>
          <div className="relative mt-1.5">
            <input
              id="sign-in-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-3 pr-10 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword ? t("auth.hidePassword") : t("auth.showPassword")
              }
              className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-xs text-rose-200">
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
            />
            <span>{error}</span>
          </div>
        )}

        <div id="clerk-captcha" />

        <button
          type="submit"
          disabled={!isLoaded || submitting}
          className="fondo-degradado inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
          )}
          {submitting
            ? t("auth.signingIn")
            : isLoaded
              ? t("auth.signInCta")
              : t("auth.checking")}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        {t("auth.noAccount")}{" "}
        <Link
          href="/sign-up"
          className="font-medium text-amber-300 transition-colors hover:text-amber-200"
        >
          {t("auth.createAccountLink")}
        </Link>
      </p>
    </div>
  );
}
