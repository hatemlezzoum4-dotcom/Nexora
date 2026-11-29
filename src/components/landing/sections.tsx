import {
  BarChart3,
  Check,
  ClipboardList,
  Lock,
  Route,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/cn";

function SectionHeading({ eyebrow, title, subtitle, light }: { eyebrow: string; title: string; subtitle: string; light?: boolean }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={cn("text-sm font-semibold tracking-wide uppercase", light ? "text-accent" : "text-brand")}>{eyebrow}</p>
      <h2 className={cn("font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl", light ? "text-white" : "text-navy-900")}>
        {title}
      </h2>
      <p className={cn("mt-4 text-base leading-relaxed", light ? "text-white/65" : "text-gray-600")}>{subtitle}</p>
    </div>
  );
}

export function Segments({ dict }: { dict: Dictionary }) {
  return (
    <section className="border-b border-silver bg-white py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500">{dict.logos.title}</p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {dict.logos.segments.map((s) => (
            <li key={s} className="font-display text-sm font-bold tracking-wide text-navy-700/60 uppercase">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const featureIcons = [ClipboardList, UserCheck, Route, Smartphone, Users, BarChart3];

export function Features({ dict }: { dict: Dictionary }) {
  const t = dict.features;
  return (
    <section id="features" className="scroll-mt-20 bg-canvas py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((f, i) => {
            const Icon = featureIcons[i] ?? ClipboardList;
            return (
              <div key={f.title} className="group rounded-2xl border border-silver bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-base font-semibold text-navy-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-5 overflow-hidden rounded-2xl bg-navy-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <ShieldCheck className="h-6 w-6 text-accent" aria-hidden />
          </span>
          <div>
            <h3 className="text-lg font-semibold">{t.security.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/70">{t.security.desc}</p>
          </div>
          <Lock className="ms-auto hidden h-16 w-16 text-white/5 sm:block" aria-hidden />
        </div>
      </div>
    </section>
  );
}

export function HowItWorks({ dict }: { dict: Dictionary }) {
  const t = dict.how;
  return (
    <section id="how" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <ol className="relative mt-14 grid gap-8 md:grid-cols-4">
          <div className="absolute inset-x-[12%] top-6 hidden h-px bg-gradient-to-r from-brand/0 via-brand/40 to-brand/0 md:block" aria-hidden />
          {t.steps.map((s, i) => (
            <li key={s.title} className="relative text-center">
              <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-brand ring-2 ring-brand/20">
                {i + 1}
              </span>
              <h3 className="mt-5 text-base font-semibold text-navy-900">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-60 text-sm leading-relaxed text-gray-600">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Pricing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.pricing;
  return (
    <section id="pricing" className="scroll-mt-20 bg-navy-900 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} light />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {t.plans.map((p) => {
            const featured = p.id === "business";
            return (
              <div
                key={p.id}
                className={cn(
                  "relative flex flex-col rounded-2xl p-7",
                  featured ? "bg-white text-navy-900 shadow-float ring-2 ring-brand" : "bg-navy-800 text-white ring-1 ring-white/10",
                )}
              >
                {featured && (
                  <span className="absolute -top-3 start-7 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">{t.popular}</span>
                )}
                <h3 className="font-display text-lg font-bold">{p.name}</h3>
                <p className={cn("mt-1 text-sm", featured ? "text-gray-600" : "text-white/60")}>{p.desc}</p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  {p.price === null ? (
                    <span className="font-display text-3xl font-extrabold">{t.onQuote}</span>
                  ) : (
                    <>
                      <span className="font-display tabular text-4xl font-extrabold">{formatMoney(p.price, locale)}</span>
                      <span className={cn("text-sm", featured ? "text-gray-500" : "text-white/50")}>{t.perMonth}</span>
                    </>
                  )}
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className={cn("mt-0.5 h-4 w-4 shrink-0", featured ? "text-brand" : "text-accent")} aria-hidden />
                      <span className={featured ? "text-gray-700" : "text-white/80"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <LinkButton
                  href={p.price === null ? "#contact" : href(locale, "/register")}
                  variant={featured ? "primary" : "outline-light"}
                  className="mt-8 w-full"
                >
                  {p.price === null ? t.ctaEnterprise : t.cta}
                </LinkButton>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-white/40">{t.note}</p>
      </div>
    </section>
  );
}
