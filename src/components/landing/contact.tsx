"use client";

import { useState, type FormEvent } from "react";
import { Clock, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import type { Dictionary } from "@/i18n/dictionaries/fr";

/**
 * No backend is involved: the form composes a `mailto:` link so the visitor's
 * own mail client sends the message. Nothing is stored by NEXORA.
 */
export function ContactSection({ dict, email }: { dict: Dictionary; email: string }) {
  const t = dict.contact;
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", message: "" });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const subject = `NEXORA — ${form.company || form.name}`;
    const body = `${form.message}\n\n${form.name}\n${form.company}\n${form.email}\n${form.phone}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section id="contact" className="scroll-mt-20 bg-canvas py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">{t.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{t.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-gray-600">{t.subtitle}</p>
          <dl className="mt-10 space-y-5">
            <div className="flex gap-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand shadow-card ring-1 ring-silver">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <dt className="text-sm text-gray-500">{t.channels.email}</dt>
                <dd className="font-medium text-navy-900">
                  <a href={`mailto:${email}`} className="hover:text-brand">
                    {email}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand shadow-card ring-1 ring-silver">
                <Clock className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <dt className="text-sm text-gray-500">{t.channels.hours}</dt>
                <dd className="font-medium text-navy-900">{t.channels.hoursValue}</dd>
              </div>
            </div>
          </dl>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-silver bg-white p-6 shadow-card sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.name} htmlFor="c-name">
              <Input id="c-name" required value={form.name} onChange={set("name")} autoComplete="name" />
            </Field>
            <Field label={t.company} htmlFor="c-company">
              <Input id="c-company" value={form.company} onChange={set("company")} autoComplete="organization" />
            </Field>
            <Field label={t.email} htmlFor="c-email">
              <Input id="c-email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
            </Field>
            <Field label={t.phone} htmlFor="c-phone">
              <Input id="c-phone" type="tel" dir="ltr" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </Field>
            <Field label={t.message} htmlFor="c-message" className="sm:col-span-2">
              <Textarea id="c-message" required rows={5} value={form.message} onChange={set("message")} />
            </Field>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">{t.mailtoNote}</p>
            <Button type="submit">
              <Send className="rtl-flip h-4 w-4" aria-hidden />
              {t.send}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
