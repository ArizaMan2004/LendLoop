"use client";

import { useAuth, useSignUp } from "@clerk/nextjs";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SPRING_TRANSITION } from "@/components/motion/Primitives";
import { useI18n } from "@/components/providers/I18nProvider";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.06]";

function clerkErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const candidate = error as { longMessage?: string; message?: string };
    return candidate.longMessage ?? candidate.message ?? fallback;
  }
  return fallback;
}

function StepIndicator({ current }: { current: 1 | 2 }) {
  const { t } = useI18n();
  const steps = [
    { id: 1, label: t("auth.stepDetails") },
    { id: 2, label: t("auth.stepVerify") },
  ];

  return (
    <div
      className="mb-5"
      role="group"
      aria-label={t("auth.stepProgress", { current, total: 2 })}
    >
      <div className="flex items-center justify-between gap-2">
        {steps.map((step) => {
          const done = step.id < current;
          const active = step.id === current;
          return (
            <span
              key={step.id}
              className={cn(
                "inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em]",
                active || done ? "text-amber-200" : "text-slate-500",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  done
                    ? "bg-emerald-400 text-[#0a0a0a]"
                    : active
                      ? "fondo-degradado"
                      : "border border-white/15 text-slate-500",
                )}
              >
                {done ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : (
                  step.id
                )}
              </span>
              {step.label}
            </span>
          );
        })}
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400"
          initial={false}
          animate={{ width: current === 1 ? "50%" : "100%" }}
          transition={SPRING_TRANSITION}
        />
      </div>
    </div>
  );
}

export function RegisterPanel() {
  const { t } = useI18n();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signUp } = useSignUp();

  const [step, setStep] = useState<"form" | "verify">("form");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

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
    // A full navigation guarantees the freshly minted Clerk session cookie is
    // sent with the request to the protected route.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the proxy must receive Clerk's new session cookie.
    window.location.assign("/dashboard");
    return true;
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !signUp || submitting) {
      return;
    }

    if (password !== confirmPassword) {
      // The inline "passwords do not match" hint already carries the message.
      document.getElementById("sign-up-confirm-password")?.focus();
      return;
    }

    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      const created = await signUp.create({
        emailAddress: email.trim(),
        username: username.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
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
    setConfirmPassword("");
    setError(null);
    setNotice(null);
  }

  if (step === "verify") {
    return (
      <div>
        <StepIndicator current={2} />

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
      </div>
    );
  }

  return (
    <div>
      <StepIndicator current={1} />

      <form onSubmit={handleCreate} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sign-up-first-name"
              className="block text-xs font-medium text-slate-300"
            >
              {t("auth.firstName")}
            </label>
            <input
              id="sign-up-first-name"
              type="text"
              required
              maxLength={50}
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder={t("auth.firstNamePlaceholder")}
              className={cn("mt-1.5", fieldClass)}
            />
          </div>

          <div>
            <label
              htmlFor="sign-up-last-name"
              className="block text-xs font-medium text-slate-300"
            >
              {t("auth.lastName")}
            </label>
            <input
              id="sign-up-last-name"
              type="text"
              required
              maxLength={50}
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder={t("auth.lastNamePlaceholder")}
              className={cn("mt-1.5", fieldClass)}
            />
          </div>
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
            className={cn("mt-1.5", fieldClass)}
          />
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            {t("auth.usernameHint")}
          </p>
        </div>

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
            className={cn("mt-1.5", fieldClass)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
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
                className={cn(fieldClass, "pr-10")}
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

          <div>
            <label
              htmlFor="sign-up-confirm-password"
              className="block text-xs font-medium text-slate-300"
            >
              {t("auth.confirmPassword")}
            </label>
            <div className="relative mt-1.5">
              <input
                id="sign-up-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder={t("auth.confirmPasswordPlaceholder")}
                className={cn(
                  fieldClass,
                  "pr-10",
                  confirmPassword.length > 0 &&
                    (passwordsMatch
                      ? "border-emerald-400/40"
                      : "border-rose-400/40"),
                )}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((value) => !value)}
                aria-label={
                  showConfirmPassword
                    ? t("auth.hidePassword")
                    : t("auth.showPassword")
                }
                className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </div>

        {confirmPassword.length > 0 ? (
          <p
            className={cn(
              "flex items-center gap-1.5 text-[11px]",
              passwordsMatch ? "text-emerald-300" : "text-rose-300",
            )}
          >
            {passwordsMatch ? (
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <X className="h-3.5 w-3.5" strokeWidth={2.5} />
            )}
            {passwordsMatch
              ? t("auth.passwordMatch")
              : t("auth.passwordMismatch")}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500">{t("auth.passwordHint")}</p>
        )}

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
    </div>
  );
}
