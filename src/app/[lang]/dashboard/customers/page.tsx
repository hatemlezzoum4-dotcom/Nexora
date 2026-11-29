import type { Metadata } from "next";
import { Repeat, UserPlus, Users } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { CustomersTable } from "@/components/dashboard/customers-table";
import { Button } from "@/components/ui/button";
import { demoCustomers } from "@/lib/demo/data";
import { formatNumber } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.customers.title };
}

export default async function CustomersPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.customers;
  const repeat = demoCustomers.filter((c) => c.orders > 1).length;
  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={<Button disabled title={dict.common.comingSoon}><UserPlus className="h-4 w-4" aria-hidden />{t.add}</Button>}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.total} value={formatNumber(demoCustomers.length, locale)} icon={Users} />
        <StatCard label={t.repeat} value={formatNumber(repeat, locale)} icon={Repeat} tone="green" />
        <StatCard label={t.newThisMonth} value={formatNumber(4, locale)} icon={UserPlus} tone="orange" />
      </div>
      <CustomersTable locale={locale} dict={dict} />
    </>
  );
}
