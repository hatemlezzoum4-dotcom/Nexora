"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { WILAYAS } from "@/lib/domain/wilayas";
import { normalizePhone } from "@/lib/domain/tracking";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { validateEmail, validatePassword, validatePhone } from "./validation";

type Values = {
  companyName: string;
  wilaya: string;
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirm: string;
  terms: boolean;
};
type Errors = Partial<Record<keyof Values, string>>;

export function RegisterForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.auth.register;
  const e = dict.auth.errors;
  const router = useRouter();
  const [v, setV] = useState<Values>({
    companyName: "",
    wilaya: "",
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
    terms: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k: keyof Values) => (ev: { target: { value: string } }) => setV((x) => ({ ...x, [k]: ev.target.value }));

  function validate(): Errors {
    return {
      companyName: v.companyName.trim().length >= 2 ? undefined : e.required,
      wilaya: v.wilaya ? undefined : e.required,
      fullName: v.fullName.trim().length >= 2 ? undefined : e.required,
      phone: validatePhone(v.phone, e),
      email: validateEmail(v.email, e),
      password: validatePassword(v.password, e),
      confirm: v.confirm === v.password ? undefined : e.passwordMatch,
      terms: v.terms ? undefined : e.terms,
    };
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const next = validate();
    setErrors(next);
    setServerError(null);
    if (Object.values(next).some(Boolean)) return;

    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setLoading(true);
    const callback = `${window.location.origin}/auth/callback?next=${encodeURIComponent(href(locale, "/dashboard"))}`;
    // The `handle_new_user` database trigger reads this metadata to create the
    // company, the owner membership and the trial subscription atomically.
    const { data, error } = await supabase.auth.signUp({
      email: v.email.trim(),
      password: v.password,
      options: {
        emailRedirectTo: callback,
        data: {
          company_name: v.companyName.trim(),
          wilaya_code: Number(v.wilaya),
          full_name: v.fullName.trim(),
          phone: normalizePhone(v.phone),
          locale,
        },
      },
    });
    setLoading(false);
    if (error) {
      setServerError(error.message || e.generic);
      return;
    }
    if (data.session) {
      router.replace(href(locale, "/dashboard"));
      router.refresh();
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-silver p-8 text-center">
        <MailCheck className="mx-auto h-10 w-10 text-brand" aria-hidden />
        <h2 className="mt-4 text-lg font-semibold">{t.successTitle}</h2>
        <p className="mt-2 text-sm text-gray-600">{t.successBody}</p>
      </div>
    );
  }

  const inv = (k: keyof Values) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {serverError && <Notice tone="error">{serverError}</Notice>}

      <fieldset className="space-y-4">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">{t.companySection}</legend>
        <Field label={t.companyName} htmlFor="companyName" error={errors.companyName}>
          <Input id="companyName" autoComplete="organization" value={v.companyName} onChange={set("companyName")} {...inv("companyName")} />
        </Field>
        <Field label={t.wilaya} htmlFor="wilaya" error={errors.wilaya}>
          <Select id="wilaya" value={v.wilaya} onChange={set("wilaya")} {...inv("wilaya")}>
            <option value="">{t.selectWilaya}</option>
            {WILAYAS.map((w) => (
              <option key={w.code} value={w.code}>
                {String(w.code).padStart(2, "0")} — {w[locale]}
              </option>
            ))}
          </Select>
        </Field>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">{t.ownerSection}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.fullName} htmlFor="fullName" error={errors.fullName}>
            <Input id="fullName" autoComplete="name" value={v.fullName} onChange={set("fullName")} {...inv("fullName")} />
          </Field>
          <Field label={t.phone} htmlFor="phone" error={errors.phone}>
            <Input id="phone" type="tel" dir="ltr" autoComplete="tel" placeholder="0555 12 34 56" value={v.phone} onChange={set("phone")} {...inv("phone")} />
          </Field>
        </div>
        <Field label={t.email} htmlFor="email" error={errors.email}>
          <Input id="email" type="email" dir="ltr" autoComplete="email" value={v.email} onChange={set("email")} {...inv("email")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.password} htmlFor="password" error={errors.password}>
            <Input id="password" type="password" autoComplete="new-password" value={v.password} onChange={set("password")} {...inv("password")} />
          </Field>
          <Field label={t.confirmPassword} htmlFor="confirm" error={errors.confirm}>
            <Input id="confirm" type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} {...inv("confirm")} />
          </Field>
        </div>
      </fieldset>

      <div>
        <label className="flex items-start gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={v.terms}
            onChange={(ev) => setV((x) => ({ ...x, terms: ev.target.checked }))}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
          />
          <span>{t.terms}</span>
        </label>
        {errors.terms && <p className="mt-1.5 text-xs text-red-600">{errors.terms}</p>}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading || !isSupabaseConfigured}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {t.submit}
      </Button>
      <p className="text-center text-sm text-gray-600">
        {t.haveAccount}{" "}
        <Link href={href(locale, "/login")} className="font-semibold text-brand hover:text-brand-dark">
          {dict.common.login}
        </Link>
      </p>
    </form>
  );
}
