import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, Download, Package, Undo2, Wallet } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar, Table, Td, Th } from "@/components/dashboard/table";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { demoAgents, demoDailyTrend, demoWilayaReport } from "@/lib/demo/data";
import { wilayaName } from "@/lib/domain/wilayas";
import { formatMoney, formatNumber } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.reports.title };
}

export default async function ReportsPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.reports;
  const max = Math.max(...demoDailyTrend);
  const volume = demoDailyTrend.reduce((a, b) => a + b, 0);
  const collected = demoWilayaReport.reduce((a, b) => a + b.cod, 0);

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={
          <>
            <span className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-3 text-sm font-medium ring-1 ring-silver">
              <CalendarDays className="h-4 w-4 text-gray-400" aria-hidden />
              {t.period}
            </span>
            <Button variant="secondary" disabled title={dict.common.comingSoon}>
              <Download className="h-4 w-4" aria-hidden />
              {dict.common.export}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t.kpis.volume} value={formatNumber(volume, locale)} delta={6.2} icon={Package} />
        <StatCard label={t.kpis.delivered} value={formatNumber(Math.round(volume * 0.912), locale)} delta={1.4} icon={CheckCircle2} tone="green" />
        <StatCard label={t.kpis.returned} value={formatNumber(Math.round(volume * 0.031), locale)} delta={-0.6} icon={Undo2} tone="orange" />
        <StatCard label={t.kpis.collected} value={formatMoney(collected, locale)} delta={7.9} icon={Wallet} tone="navy" />
      </div>

      <Card className="mt-6">
        <CardHeader title={t.trend} description={t.period} />
        <div className="flex h-48 items-end gap-1 px-5 pt-6 pb-5" role="img" aria-label={t.trend}>
          {demoDailyTrend.map((v, i) => (
            <div key={i} className="flex-1 rounded-t bg-brand/80 transition hover:bg-brand" style={{ height: `${(v / max) * 100}%` }} title={String(v)} />
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t.byWilaya} />
          <Table>
            <thead>
              <tr>
                <Th>{t.columns.wilaya}</Th>
                <Th>{t.columns.orders}</Th>
                <Th>{t.columns.rate}</Th>
                <Th>{t.columns.cod}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/70">
              {demoWilayaReport.map((w) => (
                <tr key={w.code}>
                  <Td className="font-medium">{wilayaName(w.code, locale)}</Td>
                  <Td className="tabular">{formatNumber(w.orders, locale)}</Td>
                  <Td>
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${w.rate}%` }} />
                      </span>
                      <span className="tabular text-xs font-semibold">{formatNumber(w.rate, locale)}%</span>
                    </span>
                  </Td>
                  <Td className="tabular">{formatMoney(w.cod, locale)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card>
          <CardHeader title={t.byAgent} />
          <Table>
            <thead>
              <tr>
                <Th>{t.columns.agent}</Th>
                <Th>{t.columns.delivered}</Th>
                <Th>{t.columns.failed}</Th>
                <Th>{t.columns.rate}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/70">
              {[...demoAgents].sort((a, b) => b.delivered_30d - a.delivered_30d).map((a) => (
                <tr key={a.id}>
                  <Td><span className="flex items-center gap-2.5"><Avatar name={a.full_name} className="h-7 w-7 text-[10px]" />{a.full_name}</span></Td>
                  <Td className="tabular">{formatNumber(a.delivered_30d, locale)}</Td>
                  <Td className="tabular text-red-600">{formatNumber(a.failed_30d, locale)}</Td>
                  <Td className="tabular font-semibold">{formatNumber(Math.round((a.delivered_30d / (a.delivered_30d + a.failed_30d)) * 1000) / 10, locale)}%</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </>
  );
}
