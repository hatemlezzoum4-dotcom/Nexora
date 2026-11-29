"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { validateEmail, validatePassword } from "./validation";

export function ForgotPasswordForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.auth.forgot;
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateEmail(email, dict.auth.errors);
    setError(err);
    setServerError(null);
    if (err) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setLoading(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(href(locale, "/reset-password"))}`;
    const { error: apiError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setLoading(false);
    if (apiError) setServerError(apiError.message || dict.auth.errors.generic);
    else setDone(true);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {serverError && <Notice tone="error">{serverError}</Notice>}
      {done ? (
        <Notice tone="success">{t.success}</Notice>
      ) : (
        <>
          <Field label={t.email} htmlFor="email" error={error}>
            <Input id="email" type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={loading || !isSupabaseConfigured}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {t.submit}
          </Button>
        </>
      )}
      <Link href={href(locale, "/login")} className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark">
        <ArrowLeft className="rtl-flip h-4 w-4" aria-hidden />
        {t.back}
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.auth.reset;
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = {
      password: validatePassword(password, dict.auth.errors),
      confirm: confirm === password ? undefined : dict.auth.errors.passwordMatch,
    };
    setErrors(next);
    setServerError(null);
    if (next.password || next.confirm) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setLoading(true);
    // Requires the recovery session established by /auth/callback.
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setServerError(error.message || dict.auth.errors.generic);
      return;
    }
    setDone(true);
    setTimeout(() => router.replace(href(locale, "/dashboard")), 1500);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {serverError && <Notice tone="error">{serverError}</Notice>}
      {done && <Notice tone="success">{t.success}</Notice>}
      <Field label={t.password} htmlFor="password" error={errors.password}>
        <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
      </Field>
      <Field label={t.confirm} htmlFor="confirm" error={errors.confirm}>
        <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={loading || done || !isSupabaseConfigured}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {t.submit}
      </Button>
    </form>
  );
}
