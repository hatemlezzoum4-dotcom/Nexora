import Link from "next/link";
import { CheckCircle2, Package, Truck, Wallet } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { href } from "@/i18n/config";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, Table, Th } from "@/components/dashboard/table";
import { OrderRowCells } from "@/components/dashboard/order-row-cells";
import { statusDotClass } from "@/components/ui/badge";
import { demoAgents, demoKpis, demoOrders, demoWeekly } from "@/lib/demo/data";
import type { OrderStatus } from "@/lib/domain/order-status";
import { formatMoney, formatNumber } from "@/lib/format";

const breakdown: { status: OrderStatus; count: number }[] = [
  { status: "delivered", count: 219 },
  { status: "out_for_delivery", count: 48 },
  { status: "in_transit", count: 38 },
  { status: "confirmed", count: 27 },
  { status: "pending", count: 19 },
  { status: "failed_attempt", count: 11 },
  { status: "returned", count: 6 },
];

export default async function OverviewPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.overview;
  const max = Math.max(...demoWeekly.map((d) => d.created));
  const total = breakdown.reduce((a, b) => a + b.count, 0);
  const topAgents = [...demoAgents].sort((a, b) => b.delivered_30d - a.delivered_30d).slice(0, 5);

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t.kpis.ordersToday} value={formatNumber(demoKpis.ordersToday.value, locale)} delta={demoKpis.ordersToday.delta} deltaLabel={t.vsYesterday} icon={Package} />
        <StatCard label={t.kpis.inTransit} value={formatNumber(demoKpis.inTransit.value, locale)} delta={demoKpis.inTransit.delta} deltaLabel={t.vsYesterday} icon={Truck} tone="orange" />
        <StatCard label={t.kpis.deliveryRate} value={`${formatNumber(demoKpis.deliveryRate.value, locale)} %`} delta={demoKpis.deliveryRate.delta} deltaLabel={t.vsYesterday} icon={CheckCircle2} tone="green" />
        <StatCard label={t.kpis.codToCollect} value={formatMoney(demoKpis.codToCollect.value, locale)} delta={demoKpis.codToCollect.delta} deltaLabel={t.vsYesterday} icon={Wallet} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t.weeklyVolume}
            action={
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-200" />{t.created}</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand" />{t.delivered}</span>
              </div>
            }
          />
          <div className="px-5 pt-6 pb-4">
            <div className="flex h-56 items-end gap-3 sm:gap-6" role="img" aria-label={t.weeklyVolume}>
              {demoWeekly.map((d, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className="flex h-full w-full items-end justify-center gap-1">
                    <div className="w-1/2 max-w-5 rounded-t bg-blue-200" style={{ height: `${(d.created / max) * 100}%` }} title={`${d.created}`} />
                    <div className="w-1/2 max-w-5 rounded-t bg-brand" style={{ height: `${(d.delivered / max) * 100}%` }} title={`${d.delivered}`} />
                  </div>
                  <span className="text-[11px] text-gray-500">{t.days[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title={t.statusBreakdown} />
          <div className="p-5">
            <div className="flex h-2.5 overflow-hidden rounded-full">
              {breakdown.map((b) => (
                <div key={b.status} className={statusDotClass(b.status)} style={{ width: `${(b.count / total) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {breakdown.map((b) => (
                <li key={b.status} className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5 text-gray-700">
                    <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass(b.status)}`} />
                    {dict.status[b.status]}
                  </span>
                  <span className="tabular font-semibold text-navy-900">{formatNumber(b.count, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t.recentOrders}
            action={<Link href={href(locale, "/dashboard/orders")} className="text-sm font-semibold text-brand hover:text-brand-dark">{t.viewAll}</Link>}
          />
          <Table>
            <thead>
              <tr>
                <Th>{dict.orders.columns.tracking}</Th>
                <Th>{dict.orders.columns.recipient}</Th>
                <Th>{dict.orders.columns.destination}</Th>
                <Th>{dict.orders.columns.cod}</Th>
                <Th>{dict.orders.columns.status}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/70">
              {demoOrders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-gray-50/60">
                  <OrderRowCells order={o} locale={locale} dict={dict} compact />
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader
            title={t.topAgents}
            action={<Link href={href(locale, "/dashboard/agents")} className="text-sm font-semibold text-brand hover:text-brand-dark">{t.viewAll}</Link>}
          />
          <ul className="divide-y divide-silver/70">
            {topAgents.map((a, i) => {
              const rate = (a.delivered_30d / (a.delivered_30d + a.failed_30d)) * 100;
              return (
                <li key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="tabular w-4 text-xs font-semibold text-gray-400">{i + 1}</span>
                  <Avatar name={a.full_name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-navy-900">{a.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {formatNumber(a.delivered_30d, locale)} {t.deliveries}
                    </p>
                  </div>
                  <span className="tabular text-sm font-semibold text-emerald-600">{formatNumber(Math.round(rate * 10) / 10, locale)}%</span>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
