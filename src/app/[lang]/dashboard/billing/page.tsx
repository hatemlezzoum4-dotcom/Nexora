import type { Metadata } from "next";
import { Check, CreditCard, FileText } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { Table, Td, Th } from "@/components/dashboard/table";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { demoInvoices, demoSubscription } from "@/lib/demo/data";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.billing.title };
}

function Meter({ label, used, limit, locale }: { label: string; used: number; limit: number; locale: "fr" | "ar" }) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="tabular font-semibold">{formatNumber(used, locale)} / {formatNumber(limit, locale)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
        <div className={cn("h-full rounded-full", pct > 85 ? "bg-accent" : "bg-brand")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default async function BillingPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.billing;
  const sub = demoSubscription;
  const plan = dict.pricing.plans.find((p) => p.id === sub.plan)!;

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-1">
          <div className="bg-navy-900 p-6 text-white">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">{t.currentPlan}</p>
              <Badge tone="green" dot>{t.status[sub.status]}</Badge>
            </div>
            <p className="font-display mt-3 text-2xl font-extrabold">{plan.name}</p>
            <p className="mt-1 text-sm text-white/60">{plan.desc}</p>
            <p className="font-display tabular mt-5 text-3xl font-extrabold">
              {plan.price !== null ? formatMoney(plan.price, locale) : dict.pricing.onQuote}
              <span className="ms-1 text-sm font-normal text-white/50">{dict.pricing.perMonth}</span>
            </p>
          </div>
          <div className="space-y-4 p-6">
            <p className="text-sm text-gray-600">{t.renews} <span className="font-semibold text-navy-900">{formatDate(sub.renews_at, locale)}</span></p>
            <Button variant="secondary" className="w-full" disabled title={dict.common.comingSoon}>
              <CreditCard className="h-4 w-4" aria-hidden />
              {t.changePlan}
            </Button>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title={t.usage} />
          <div className="space-y-6 p-6">
            <Meter label={t.usageLabels.orders} used={sub.usage.orders} limit={sub.usage.ordersLimit} locale={locale} />
            <Meter label={t.usageLabels.agents} used={sub.usage.agents} limit={sub.usage.agentsLimit} locale={locale} />
            <Meter label={t.usageLabels.employees} used={sub.usage.employees} limit={sub.usage.employeesLimit} locale={locale} />
            <Notice tone="info">{t.paymentNote}</Notice>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title={t.invoices} />
        <Table>
          <thead>
            <tr>
              <Th>{t.columns.number}</Th>
              <Th>{t.columns.period}</Th>
              <Th>{t.columns.amount}</Th>
              <Th>{t.columns.status}</Th>
              <Th>{t.columns.date}</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-silver/70">
            {demoInvoices.map((inv) => (
              <tr key={inv.number}>
                <Td><span className="ltr-nums font-mono text-xs font-semibold">{inv.number}</span></Td>
                <Td><span className="ltr-nums">{inv.period}</span></Td>
                <Td className="tabular">{formatMoney(inv.amount, locale)}</Td>
                <Td><Badge tone="green" dot>{t.invoiceStatus[inv.status]}</Badge></Td>
                <Td className="text-xs text-gray-500">{formatDate(inv.date, locale)}</Td>
                <Td><button disabled className="text-gray-300" title={dict.common.comingSoon} aria-label="PDF"><FileText className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <h2 className="mt-10 mb-4 text-sm font-semibold text-navy-900">{t.compare}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {dict.pricing.plans.map((p) => {
          const current = p.id === sub.plan;
          return (
            <Card key={p.id} className={cn("p-5", current && "ring-2 ring-brand")}>
              <div className="flex items-center justify-between">
                <p className="font-display font-bold">{p.name}</p>
                {current && <Badge tone="blue">{t.current}</Badge>}
              </div>
              <p className="font-display tabular mt-2 text-xl font-extrabold">{p.price !== null ? formatMoney(p.price, locale) : dict.pricing.onQuote}</p>
              <ul className="mt-4 space-y-2 text-xs text-gray-600">
                {p.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex gap-2"><Check className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden />{f}</li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
