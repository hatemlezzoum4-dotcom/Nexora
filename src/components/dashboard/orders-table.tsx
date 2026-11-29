"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Select, inputClass } from "@/components/ui/form";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { cn } from "@/lib/cn";
import { demoAgents, demoOrders } from "@/lib/demo/data";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/domain/order-status";
import { WILAYAS, wilayaName } from "@/lib/domain/wilayas";
import { OrderRowCells } from "./order-row-cells";
import { Table, Th } from "./table";

type Tab = "all" | "active" | "delivered" | "issues";
const TAB_FILTER: Record<Tab, (s: OrderStatus) => boolean> = {
  all: () => true,
  active: (s) => ["pending", "confirmed", "picked_up", "in_transit", "out_for_delivery"].includes(s),
  delivered: (s) => s === "delivered",
  issues: (s) => ["failed_attempt", "returned", "cancelled"].includes(s),
};

export function OrdersTable({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [tab, setTab] = useState<Tab>("all");
  const [status, setStatus] = useState("");
  const [agent, setAgent] = useState("");
  const [wilaya, setWilaya] = useState("");

  const usedWilayas = useMemo(
    () => WILAYAS.filter((w) => demoOrders.some((o) => o.destination_wilaya_code === w.code)),
    [],
  );

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/\s/g, "");
    return demoOrders.filter((o) => {
      if (!TAB_FILTER[tab](o.status)) return false;
      if (status && o.status !== status) return false;
      if (agent && (agent === "none" ? o.agent_id !== null : o.agent_id !== agent)) return false;
      if (wilaya && o.destination_wilaya_code !== Number(wilaya)) return false;
      if (!needle) return true;
      return [o.tracking_number, o.recipient_name, o.recipient_phone, o.destination_commune, wilayaName(o.destination_wilaya_code, locale)]
        .some((f) => f.toLowerCase().replace(/\s/g, "").includes(needle));
    });
  }, [q, tab, status, agent, wilaya, locale]);

  const counts = useMemo(
    () => Object.fromEntries((Object.keys(TAB_FILTER) as Tab[]).map((k) => [k, demoOrders.filter((o) => TAB_FILTER[k](o.status)).length])) as Record<Tab, number>,
    [],
  );

  const hasFilters = q || status || agent || wilaya || tab !== "all";

  return (
    <Card>
      <div className="flex gap-1 overflow-x-auto border-b border-silver px-3 pt-2" role="tablist">
        {(Object.keys(TAB_FILTER) as Tab[]).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
              tab === k ? "border-brand text-brand" : "border-transparent text-gray-500 hover:text-navy-900",
            )}
          >
            {dict.orders.tabs[k]}
            <span className={cn("tabular rounded-full px-1.5 py-0.5 text-[11px]", tab === k ? "bg-brand-soft text-brand" : "bg-gray-100 text-gray-500")}>
              {counts[k]}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 border-b border-silver p-4 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={dict.dashboard.topbar.search}
            aria-label={dict.common.search}
            className={cn(inputClass, "ps-9")}
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={dict.orders.columns.status}>
          <option value="">{dict.orders.filters.allStatuses}</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{dict.status[s]}</option>
          ))}
        </Select>
        <Select value={agent} onChange={(e) => setAgent(e.target.value)} aria-label={dict.orders.columns.agent}>
          <option value="">{dict.orders.filters.allAgents}</option>
          <option value="none">{dict.orders.unassigned}</option>
          {demoAgents.map((a) => (
            <option key={a.id} value={a.id}>{a.full_name}</option>
          ))}
        </Select>
        <Select value={wilaya} onChange={(e) => setWilaya(e.target.value)} aria-label={dict.orders.columns.destination}>
          <option value="">{dict.orders.filters.allWilayas}</option>
          {usedWilayas.map((w) => (
            <option key={w.code} value={w.code}>{w[locale]}</option>
          ))}
        </Select>
      </div>

      <div className="flex items-center justify-between px-4 py-2.5 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          <span className="tabular">{rows.length}</span> {dict.common.results}
        </span>
        {hasFilters && (
          <button
            onClick={() => { setQ(""); setStatus(""); setAgent(""); setWilaya(""); setTab("all"); }}
            className="font-semibold text-brand hover:text-brand-dark"
          >
            {dict.common.clearFilters}
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-16 text-center text-sm text-gray-500">{dict.common.noResults}</p>
      ) : (
        <Table className="border-t border-silver">
          <thead>
            <tr>
              <Th>{dict.orders.columns.tracking}</Th>
              <Th>{dict.orders.columns.recipient}</Th>
              <Th>{dict.orders.columns.destination}</Th>
              <Th>{dict.orders.columns.agent}</Th>
              <Th>{dict.orders.columns.cod}</Th>
              <Th>{dict.orders.columns.status}</Th>
              <Th>{dict.orders.columns.date}</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver/70">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50/60">
                <OrderRowCells order={o} locale={locale} dict={dict} />
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
