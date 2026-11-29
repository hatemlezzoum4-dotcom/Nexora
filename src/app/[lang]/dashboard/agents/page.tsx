import type { Metadata } from "next";
import { Bike, Car, Package, Target, Truck, UserPlus } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar, Table, Td, Th } from "@/components/dashboard/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoAgents } from "@/lib/demo/data";
import type { VehicleType } from "@/lib/domain/types";
import { wilayaName } from "@/lib/domain/wilayas";
import { formatNumber } from "@/lib/format";

const vehicleIcon: Record<VehicleType, typeof Bike> = { motorcycle: Bike, car: Car, van: Truck, truck: Truck };
const statusTone = { active: "green", on_leave: "orange", inactive: "gray" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.agents.title };
}

export default async function AgentsPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.agents;
  const onDuty = demoAgents.filter((a) => a.status === "active").length;
  const parcels = demoAgents.reduce((s, a) => s + a.active_parcels, 0);
  const delivered = demoAgents.reduce((s, a) => s + a.delivered_30d, 0);
  const failed = demoAgents.reduce((s, a) => s + a.failed_30d, 0);
  const avg = Math.round((delivered / (delivered + failed)) * 1000) / 10;

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={<Button disabled title={dict.common.comingSoon}><UserPlus className="h-4 w-4" aria-hidden />{t.add}</Button>}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.onDuty} value={`${formatNumber(onDuty, locale)} / ${formatNumber(demoAgents.length, locale)}`} icon={Truck} />
        <StatCard label={t.activeParcels} value={formatNumber(parcels, locale)} icon={Package} tone="orange" />
        <StatCard label={t.avgSuccess} value={`${formatNumber(avg, locale)} %`} icon={Target} tone="green" />
      </div>
      <Card>
        <Table>
          <thead>
            <tr>
              <Th>{t.columns.name}</Th>
              <Th>{t.columns.vehicle}</Th>
              <Th>{t.columns.zones}</Th>
              <Th>{t.columns.status}</Th>
              <Th>{t.columns.active}</Th>
              <Th>{t.columns.successRate}</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver/70">
            {demoAgents.map((a) => {
              const Icon = vehicleIcon[a.vehicle_type];
              const rate = Math.round((a.delivered_30d / (a.delivered_30d + a.failed_30d)) * 1000) / 10;
              return (
                <tr key={a.id} className="hover:bg-gray-50/60">
                  <Td>
                    <span className="flex items-center gap-3">
                      <Avatar name={a.full_name} />
                      <span>
                        <span className="block font-medium text-navy-900">{a.full_name}</span>
                        <span className="ltr-nums block text-xs text-gray-500">{a.phone}</span>
                      </span>
                    </span>
                  </Td>
                  <Td>
                    <span className="inline-flex items-center gap-2 text-gray-700"><Icon className="h-4 w-4 text-gray-400" aria-hidden />{t.vehicle[a.vehicle_type]}</span>
                  </Td>
                  <Td>
                    <span className="flex flex-wrap gap-1">
                      {a.wilaya_codes.map((c) => (
                        <span key={c} className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700">{wilayaName(c, locale)}</span>
                      ))}
                    </span>
                  </Td>
                  <Td><Badge tone={statusTone[a.status]} dot>{t.statusLabels[a.status]}</Badge></Td>
                  <Td className="tabular font-semibold">{formatNumber(a.active_parcels, locale)}</Td>
                  <Td>
                    <span className="flex items-center gap-3">
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${rate}%` }} />
                      </span>
                      <span className="tabular text-xs font-semibold">{formatNumber(rate, locale)}%</span>
                    </span>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
