"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { validateEmail } from "./validation";

const noopSubscribe = () => () => {};

function nextPath(locale: Locale): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith(`/${locale}/`) && !next.startsWith("//") ? next : href(locale, "/dashboard");
}

export function LoginForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.auth.login;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // /auth/callback redirects here with ?error=link when an e-mail link is invalid.
  const linkError = useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).get("error") === "link",
    () => false,
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = {
      email: validateEmail(email, dict.auth.errors),
      password: password ? undefined : dict.auth.errors.required,
    };
    setErrors(next);
    setServerError(null);
    if (next.email || next.password) return;

    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      setServerError(error.message || dict.auth.errors.generic);
      return;
    }
    router.replace(nextPath(locale));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {(serverError || linkError) && <Notice tone="error">{serverError ?? dict.auth.errors.link}</Notice>}
      <Field label={t.email} htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email}
        />
      </Field>
      <Field label={t.password} htmlFor="password" error={errors.password}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!errors.password}
        />
      </Field>
      <div className="flex justify-end">
        <Link href={href(locale, "/forgot-password")} className="text-sm font-medium text-brand hover:text-brand-dark">
          {t.forgot}
        </Link>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={loading || !isSupabaseConfigured}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {t.submit}
      </Button>
      <p className="text-center text-sm text-gray-600">
        {t.noAccount}{" "}
        <Link href={href(locale, "/register")} className="font-semibold text-brand hover:text-brand-dark">
          {t.createAccount}
        </Link>
      </p>
    </form>
  );
}
