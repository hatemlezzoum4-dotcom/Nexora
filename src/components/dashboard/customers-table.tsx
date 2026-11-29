"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { inputClass } from "@/components/ui/form";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { cn } from "@/lib/cn";
import { demoCustomers } from "@/lib/demo/data";
import { wilayaName } from "@/lib/domain/wilayas";
import { formatDate, formatNumber } from "@/lib/format";
import { Avatar, Table, Td, Th } from "./table";

export function CustomersTable({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.customers;
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase().replace(/\s/g, "");
    if (!n) return demoCustomers;
    return demoCustomers.filter((c) =>
      [c.full_name, c.phone, wilayaName(c.wilaya_code, locale)].some((f) => f.toLowerCase().replace(/\s/g, "").includes(n)),
    );
  }, [q, locale]);

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-silver p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={dict.common.search} aria-label={dict.common.search} className={cn(inputClass, "ps-9")} />
        </div>
        <p className="text-xs text-gray-500"><span className="tabular">{rows.length}</span> {dict.common.results}</p>
      </div>
      {rows.length === 0 ? (
        <p className="px-4 py-16 text-center text-sm text-gray-500">{dict.common.noResults}</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>{t.columns.name}</Th>
              <Th>{t.columns.phone}</Th>
              <Th>{t.columns.wilaya}</Th>
              <Th>{t.columns.orders}</Th>
              <Th>{t.columns.lastOrder}</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver/70">
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50/60">
                <Td>
                  <span className="flex items-center gap-3">
                    <Avatar name={c.full_name} />
                    <span className="font-medium text-navy-900">{c.full_name}</span>
                  </span>
                </Td>
                <Td><span className="ltr-nums">{c.phone}</span></Td>
                <Td>{wilayaName(c.wilaya_code, locale)}</Td>
                <Td className="tabular font-semibold">{formatNumber(c.orders, locale)}</Td>
                <Td className="text-xs text-gray-500">{formatDate(c.last_order_at, locale)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
