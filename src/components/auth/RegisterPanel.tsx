"use client";

import { useAuth, useSignUp } from "@clerk/nextjs";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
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

export function RegisterPanel() {
  const { t } = useI18n();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signUp } = useSignUp();

  const [step, setStep] = useState<"form" | "verify">("form");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/dashboard");
    }
  }, [isSignedIn, router]);

  async function finalizeSignUp() {
    if (!signUp) {
      return false;
    }
    const finalized = await signUp.finalize();
    if (finalized.error) {
      setError(clerkErrorMessage(finalized.error, t("auth.genericError")));
      return false;
    }
    router.replace("/dashboard");
    return true;
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !signUp || submitting) {
      return;
    }

    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      const created = await signUp.create({
        emailAddress: email.trim(),
        username: username.trim(),
        password,
      });

      if (created.error) {
        setError(clerkErrorMessage(created.error, t("auth.genericError")));
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
        return;
      }

      const sent = await signUp.verifications.sendEmailCode();

      if (sent.error) {
        setError(clerkErrorMessage(sent.error, t("auth.genericError")));
        return;
      }

      setStep("verify");
      setNotice(t("auth.verifySent", { email: email.trim() }));
    } catch (err) {
      setError(clerkErrorMessage(err, t("auth.genericError")));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !signUp || submitting) {
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const verified = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });

      if (verified.error) {
        setError(clerkErrorMessage(verified.error, t("auth.invalidCode")));
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
        return;
      }

      const missing = signUp.missingFields ?? [];
      setError(
        missing.length > 0
          ? t("auth.missingFields", { fields: missing.join(", ") })
          : t("auth.invalidCode"),
      );
    } catch (err) {
      setError(clerkErrorMessage(err, t("auth.invalidCode")));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!isLoaded || !signUp || submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const sent = await signUp.verifications.sendEmailCode();
      if (sent.error) {
        setError(clerkErrorMessage(sent.error, t("auth.genericError")));
        return;
      }
      setNotice(t("auth.resendDone"));
    } catch (err) {
      setError(clerkErrorMessage(err, t("auth.genericError")));
    } finally {
      setSubmitting(false);
    }
  }

  function handleDifferentEmail() {
    void signUp?.reset();
    setStep("form");
    setCode("");
    setPassword("");
    setError(null);
    setNotice(null);
  }

  if (step === "verify") {
    return (
      <div>
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-xs text-emerald-200">
            <p className="font-medium text-emerald-100">
              {t("auth.verifyTitle")}
            </p>
            <p className="mt-0.5">{notice}</p>
          </div>

          <div>
            <label
              htmlFor="sign-up-code"
              className="block text-xs font-medium text-slate-300"
            >
              {t("auth.code")}
            </label>
            <input
              id="sign-up-code"
              type="text"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              placeholder={t("auth.codePlaceholder")}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 font-mono text-base tracking-[0.35em] text-white placeholder:tracking-[0.35em] placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
            />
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
            disabled={!isLoaded || submitting || code.length < 6}
            className="fondo-degradado inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
            )}
            {submitting ? t("auth.verifying") : t("auth.verifyCta")}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={handleResend}
              disabled={submitting}
              className="cursor-pointer font-medium text-amber-300 transition-colors hover:text-amber-200 disabled:opacity-60"
            >
              {t("auth.resend")}
            </button>
            <button
              type="button"
              onClick={handleDifferentEmail}
              className="inline-flex cursor-pointer items-center gap-1 text-slate-400 transition-colors hover:text-slate-200"
            >
              {t("auth.differentEmail")}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          {t("auth.haveAccount")}{" "}
          <Link
            href="/sign-in"
            className="font-medium text-amber-300 transition-colors hover:text-amber-200"
          >
            {t("auth.signInLink")}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label
            htmlFor="sign-up-email"
            className="block text-xs font-medium text-slate-300"
          >
            {t("auth.email")}
          </label>
          <input
            id="sign-up-email"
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
            htmlFor="sign-up-username"
            className="block text-xs font-medium text-slate-300"
          >
            {t("auth.username")}
          </label>
          <input
            id="sign-up-username"
            type="text"
            required
            minLength={4}
            maxLength={32}
            pattern="[A-Za-z0-9_.\-]{4,32}"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder={t("auth.usernamePlaceholder")}
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]"
          />
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            {t("auth.usernameHint")}
          </p>
        </div>

        <div>
          <label
            htmlFor="sign-up-password"
            className="block text-xs font-medium text-slate-300"
          >
            {t("auth.password")}
          </label>
          <div className="relative mt-1.5">
            <input
              id="sign-up-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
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

        {notice && !error && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-xs text-emerald-200">
            <CheckCircle2
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
            />
            <span>{notice}</span>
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
            ? t("auth.signingUp")
            : isLoaded
              ? t("auth.signUpCta")
              : t("auth.checking")}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        {t("auth.haveAccount")}{" "}
        <Link
          href="/sign-in"
          className="font-medium text-amber-300 transition-colors hover:text-amber-200"
        >
          {t("auth.signInLink")}
        </Link>
      </p>
    </div>
  );
}
