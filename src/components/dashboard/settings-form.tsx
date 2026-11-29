"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Building2, Globe, Bell, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { WILAYAS } from "@/lib/domain/wilayas";
import { cn } from "@/lib/cn";

function Section({ icon: Icon, title, children }: { icon: typeof Bell; title: string; children: ReactNode }) {
  return (
    <Card>
      <div className="flex items-center gap-3 border-b border-silver/70 px-5 py-4">
        <Icon className="h-4.5 w-4.5 text-brand" aria-hidden />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2.5">
      <span className="text-sm text-gray-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-gray-200")}
      >
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "start-5.5" : "start-0.5")} />
      </button>
    </label>
  );
}

export function SettingsForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.settings;
  const [notif, setNotif] = useState({ newOrder: true, failed: true, daily: false });
  const [attempted, setAttempted] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
  }

  return (
    <form onSubmit={onSubmit} onChange={() => setAttempted(false)} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Section icon={Building2} title={t.sections.profile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.companyName} htmlFor="s-name"><Input id="s-name" defaultValue="Demo Express SARL" /></Field>
            <Field label={t.taxId} htmlFor="s-nif" optional={dict.common.optional}><Input id="s-nif" dir="ltr" defaultValue="" /></Field>
            <Field label={t.email} htmlFor="s-email"><Input id="s-email" type="email" dir="ltr" defaultValue="contact@demo-express.test" /></Field>
            <Field label={t.phone} htmlFor="s-phone"><Input id="s-phone" type="tel" dir="ltr" defaultValue="0555 00 11 22" /></Field>
            <Field label={t.wilaya} htmlFor="s-wilaya">
              <Select id="s-wilaya" defaultValue="16">
                {WILAYAS.map((w) => <option key={w.code} value={w.code}>{String(w.code).padStart(2, "0")} — {w[locale]}</option>)}
              </Select>
            </Field>
            <Field label={t.address} htmlFor="s-address"><Input id="s-address" defaultValue="Zone d'activité, Bab Ezzouar" /></Field>
          </div>
        </Section>

        <Section icon={Globe} title={t.sections.localization}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.defaultLanguage} htmlFor="s-lang">
              <Select id="s-lang" defaultValue={locale}>
                {locales.map((l) => <option key={l} value={l}>{localeLabels[l]}</option>)}
              </Select>
            </Field>
            <Field label={t.timezone} htmlFor="s-tz"><Input id="s-tz" dir="ltr" defaultValue="Africa/Algiers (UTC+1)" readOnly /></Field>
            <Field label={t.currency} htmlFor="s-cur"><Input id="s-cur" dir="ltr" defaultValue="DZD" readOnly /></Field>
          </div>
        </Section>
      </div>

      <div className="space-y-6">
        <Section icon={Bell} title={t.sections.notifications}>
          <div className="divide-y divide-silver/70">
            <Toggle label={t.notif.newOrder} checked={notif.newOrder} onChange={(v) => { setNotif({ ...notif, newOrder: v }); setAttempted(false); }} />
            <Toggle label={t.notif.failed} checked={notif.failed} onChange={(v) => { setNotif({ ...notif, failed: v }); setAttempted(false); }} />
            <Toggle label={t.notif.daily} checked={notif.daily} onChange={(v) => { setNotif({ ...notif, daily: v }); setAttempted(false); }} />
          </div>
        </Section>

        <Section icon={Lock} title={t.sections.security}>
          <ul className="space-y-2 text-sm">
            {Object.values(t.securityItems).map((label) => (
              <li key={label} className="flex items-center justify-between rounded-lg px-3 py-2.5 ring-1 ring-silver">
                <span>{label}</span>
                <span className="text-xs text-gray-400">{dict.common.comingSoon}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50/50 p-4">
            <p className="text-xs font-semibold tracking-wide text-red-700 uppercase">{t.dangerZone}</p>
            <Button variant="secondary" className="mt-3 text-red-600" disabled>{t.deleteCompany}</Button>
          </div>
        </Section>

        <div className="space-y-3">
          {attempted && <Notice tone="warning" title={dict.backend.notSavedTitle}>{dict.backend.notSaved}</Notice>}
          <Button type="submit" size="lg" className="w-full">{dict.common.save}</Button>
        </div>
      </div>
    </form>
  );
}
