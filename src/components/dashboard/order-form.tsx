"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { MapPin, Package, RefreshCw, User, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { demoAgents } from "@/lib/demo/data";
import { DZ_PHONE_PATTERN, generateTrackingNumber, normalizePhone } from "@/lib/domain/tracking";
import { WILAYAS, wilayaName } from "@/lib/domain/wilayas";
import { formatMoney } from "@/lib/format";

type Values = {
  recipientName: string;
  recipientPhone: string;
  wilaya: string;
  commune: string;
  address: string;
  cod: string;
  fee: string;
  weight: string;
  notes: string;
  agentId: string;
  initialStatus: "pending" | "confirmed";
};
type Errors = Partial<Record<keyof Values, string>>;

const initial: Values = {
  recipientName: "",
  recipientPhone: "",
  wilaya: "",
  commune: "",
  address: "",
  cod: "",
  fee: "400",
  weight: "",
  notes: "",
  agentId: "",
  initialStatus: "pending",
};

function Section({ icon: Icon, title, children }: { icon: typeof User; title: string; children: ReactNode }) {
  return (
    <Card>
      <div className="flex items-center gap-3 border-b border-silver/70 px-5 py-4">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <h2 className="text-sm font-semibold text-navy-900">{title}</h2>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

export function OrderForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.orderForm;
  const e = dict.auth.errors;
  const [v, setV] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [tracking, setTracking] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Generated after mount so server and client markup match.
  useEffect(() => {
    const id = requestAnimationFrame(() => setTracking(generateTrackingNumber()));
    return () => cancelAnimationFrame(id);
  }, []);

  const set = (k: keyof Values) => (ev: { target: { value: string } }) => {
    setSubmitted(false);
    setV((x) => ({ ...x, [k]: ev.target.value }));
  };

  // Agents covering the destination wilaya are listed first.
  const agents = useMemo(() => {
    const code = Number(v.wilaya);
    const active = demoAgents.filter((a) => a.status === "active");
    return [...active].sort((a, b) => Number(b.wilaya_codes.includes(code)) - Number(a.wilaya_codes.includes(code)));
  }, [v.wilaya]);

  const cod = Number(v.cod) || 0;
  const fee = Number(v.fee) || 0;

  function validate(): Errors {
    const num = (s: string, required: boolean) => {
      if (!s.trim()) return required ? e.required : undefined;
      return Number.isFinite(Number(s)) && Number(s) >= 0 ? undefined : e.required;
    };
    return {
      recipientName: v.recipientName.trim().length >= 2 ? undefined : e.required,
      recipientPhone: !v.recipientPhone.trim() ? e.required : DZ_PHONE_PATTERN.test(normalizePhone(v.recipientPhone)) ? undefined : e.phone,
      wilaya: v.wilaya ? undefined : e.required,
      commune: v.commune.trim() ? undefined : e.required,
      address: v.address.trim().length >= 5 ? undefined : e.required,
      cod: num(v.cod, true),
      fee: num(v.fee, true),
      weight: num(v.weight, false),
    };
  }

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const next = validate();
    setErrors(next);
    setSubmitted(!Object.values(next).some(Boolean));
  }

  const inv = (k: keyof Values) => ({ "aria-invalid": !!errors[k] });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <Section icon={User} title={t.sections.recipient}>
          <Field label={t.recipientName} htmlFor="recipientName" error={errors.recipientName}>
            <Input id="recipientName" value={v.recipientName} onChange={set("recipientName")} autoComplete="off" {...inv("recipientName")} />
          </Field>
          <Field label={t.recipientPhone} htmlFor="recipientPhone" error={errors.recipientPhone}>
            <Input id="recipientPhone" type="tel" dir="ltr" placeholder="0555 12 34 56" value={v.recipientPhone} onChange={set("recipientPhone")} {...inv("recipientPhone")} />
          </Field>
        </Section>

        <Section icon={MapPin} title={t.sections.destination}>
          <Field label={t.wilaya} htmlFor="wilaya" error={errors.wilaya}>
            <Select id="wilaya" value={v.wilaya} onChange={set("wilaya")} {...inv("wilaya")}>
              <option value="">{dict.auth.register.selectWilaya}</option>
              {WILAYAS.map((w) => (
                <option key={w.code} value={w.code}>
                  {String(w.code).padStart(2, "0")} — {w[locale]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t.commune} htmlFor="commune" error={errors.commune}>
            <Input id="commune" value={v.commune} onChange={set("commune")} {...inv("commune")} />
          </Field>
          <Field label={t.address} htmlFor="address" error={errors.address} className="sm:col-span-2">
            <Textarea id="address" rows={2} placeholder={t.addressPlaceholder} value={v.address} onChange={set("address")} {...inv("address")} />
          </Field>
        </Section>

        <Section icon={Package} title={t.sections.shipment}>
          <Field label={t.codAmount} htmlFor="cod" error={errors.cod}>
            <Input id="cod" inputMode="numeric" dir="ltr" placeholder="0" value={v.cod} onChange={set("cod")} {...inv("cod")} />
          </Field>
          <Field label={t.deliveryFee} htmlFor="fee" error={errors.fee}>
            <Input id="fee" inputMode="numeric" dir="ltr" value={v.fee} onChange={set("fee")} {...inv("fee")} />
          </Field>
          <Field label={t.weight} htmlFor="weight" error={errors.weight} optional={dict.common.optional}>
            <Input id="weight" inputMode="decimal" dir="ltr" placeholder="1.5" value={v.weight} onChange={set("weight")} {...inv("weight")} />
          </Field>
          <Field label={t.notes} htmlFor="notes" optional={dict.common.optional}>
            <Input id="notes" placeholder={t.notesPlaceholder} value={v.notes} onChange={set("notes")} />
          </Field>
        </Section>

        <Section icon={UserCheck} title={t.sections.assignment}>
          <Field label={t.tracking} htmlFor="tracking" hint={t.trackingHint} className="sm:col-span-2">
            <div className="flex gap-2">
              <Input id="tracking" readOnly dir="ltr" value={tracking} className="font-mono font-semibold tracking-wider" />
              <Button variant="secondary" onClick={() => setTracking(generateTrackingNumber())}>
                <RefreshCw className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{t.regenerate}</span>
              </Button>
            </div>
          </Field>
          <Field label={t.agent} htmlFor="agent">
            <Select id="agent" value={v.agentId} onChange={set("agentId")}>
              <option value="">{t.noAgent}</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.full_name} · {a.wilaya_codes.map((c) => wilayaName(c, locale)).join(", ")}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t.initialStatus} htmlFor="initialStatus">
            <Select id="initialStatus" value={v.initialStatus} onChange={set("initialStatus")}>
              <option value="pending">{dict.status.pending}</option>
              <option value="confirmed">{dict.status.confirmed}</option>
            </Select>
          </Field>
        </Section>
      </div>

      <aside className="xl:sticky xl:top-24 xl:self-start">
        <Card>
          <div className="border-b border-silver/70 px-5 py-4">
            <h2 className="text-sm font-semibold">{t.summary}</h2>
          </div>
          <dl className="space-y-3 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">{t.tracking}</dt>
              <dd className="ltr-nums font-mono font-semibold">{tracking || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">{t.recipientName}</dt>
              <dd className="truncate font-medium">{v.recipientName || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">{t.wilaya}</dt>
              <dd className="font-medium">{v.wilaya ? wilayaName(Number(v.wilaya), locale) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">{t.codAmount}</dt>
              <dd className="tabular">{formatMoney(cod, locale)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">{t.deliveryFee}</dt>
              <dd className="tabular">{formatMoney(fee, locale)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-silver pt-3 text-base">
              <dt className="font-semibold">{t.total}</dt>
              <dd className="tabular font-bold text-brand">{formatMoney(cod + fee, locale)}</dd>
            </div>
          </dl>
          <div className="space-y-3 border-t border-silver/70 p-5">
            {submitted && (
              <Notice tone="warning" title={`${t.validTitle} · ${dict.backend.notSavedTitle}`}>
                {dict.backend.notSaved}
              </Notice>
            )}
            <Button type="submit" size="lg" className="w-full">
              {t.submit}
            </Button>
          </div>
        </Card>
      </aside>
    </form>
  );
}
