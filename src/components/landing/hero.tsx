import { ArrowRight, Check, MapPin, Package, Truck } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { formatMoney, formatNumber } from "@/lib/format";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.hero;
  return (
    <section className="relative overflow-hidden bg-navy-900 pt-32 pb-20 text-white sm:pt-40 lg:pb-28">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden />
      <div className="absolute -top-40 start-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-brand/30 blur-[120px] rtl:translate-x-1/2" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-white/80 ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {t.badge}
          </span>
          <h1 className="font-display mt-6 text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {t.title}{" "}
            <span className="bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent">{t.titleHighlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{t.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href={href(locale, "/register")} variant="accent" size="lg">
              {t.ctaPrimary}
              <ArrowRight className="rtl-flip h-4 w-4" aria-hidden />
            </LinkButton>
            <LinkButton href="#pricing" variant="outline-light" size="lg">
              {t.ctaSecondary}
            </LinkButton>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
            {t.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-accent" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <DashboardMockup locale={locale} dict={dict} />
      </div>
    </section>
  );
}

function DashboardMockup({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const m = dict.hero.mockup;
  const bars = [42, 58, 51, 74, 63, 88, 70];
  const rows = [
    { id: "NX7KQ2M9XD4P", city: locale === "ar" ? "الجزائر" : "Alger", s: "out_for_delivery" as const },
    { id: "NX3HT8V2RZ6C", city: locale === "ar" ? "وهران" : "Oran", s: "in_transit" as const },
    { id: "NX2DX9K4QH7W", city: locale === "ar" ? "قسنطينة" : "Constantine", s: "delivered" as const },
  ];
  const tone = { out_for_delivery: "bg-orange-400", in_transit: "bg-indigo-400", delivered: "bg-emerald-400" };

  return (
    <div className="relative" aria-hidden>
      <div className="rounded-2xl bg-white/[0.04] p-2 shadow-float ring-1 ring-white/10 backdrop-blur">
        <div className="rounded-xl bg-white p-4 text-navy-900 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{m.today}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              {m.live}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: Package, label: m.orders, value: formatNumber(247, locale), c: "text-brand bg-brand-soft" },
              { icon: Check, label: m.delivered, value: formatNumber(219, locale), c: "text-emerald-600 bg-emerald-50" },
              { icon: Truck, label: m.inTransit, value: formatNumber(86, locale), c: "text-accent bg-accent-soft" },
            ].map((k) => (
              <div key={k.label} className="rounded-lg border border-silver p-3">
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${k.c}`}>
                  <k.icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-[11px] text-gray-500">{k.label}</p>
                <p className="tabular text-lg font-bold">{k.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex h-28 items-end gap-2 rounded-lg bg-canvas p-3">
            {bars.map((h, i) => (
              <div key={i} className="flex h-full flex-1 flex-col justify-end">
                <div className={`rounded-t ${i === 5 ? "bg-brand" : "bg-blue-200"}`} style={{ height: `${h}%` }} />
              </div>
            ))}
          </div>
          <ul className="mt-4 divide-y divide-silver/70 text-xs">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2">
                <span className="ltr-nums font-mono font-medium">{r.id}</span>
                <span className="flex items-center gap-1 text-gray-500">
                  <MapPin className="h-3 w-3" />
                  {r.city}
                </span>
                <span className="flex items-center gap-1.5 text-gray-700">
                  <span className={`h-2 w-2 rounded-full ${tone[r.s]}`} />
                  {dict.status[r.s]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="absolute -bottom-6 start-6 hidden rounded-xl bg-white px-4 py-3 text-navy-900 shadow-float sm:block">
        <p className="text-[11px] text-gray-500">{m.cod}</p>
        <p className="tabular text-base font-bold">{formatMoney(842300, locale)}</p>
      </div>
    </div>
  );
}
