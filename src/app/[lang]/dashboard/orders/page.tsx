import type { Metadata } from "next";
import { Suspense } from "react";
import { Download, Plus } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { href } from "@/i18n/config";
import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersTable } from "@/components/dashboard/orders-table";
import { Button, LinkButton } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.orders.title };
}

export default async function OrdersPage() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <PageHeader
        title={dict.orders.title}
        subtitle={dict.orders.subtitle}
        actions={
          <>
            <Button variant="secondary" disabled title={dict.common.comingSoon}>
              <Download className="h-4 w-4" aria-hidden />
              {dict.common.export}
            </Button>
            <LinkButton href={href(locale, "/dashboard/orders/new")}>
              <Plus className="h-4 w-4" aria-hidden />
              {dict.dashboard.topbar.newOrder}
            </LinkButton>
          </>
        }
      />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white shadow-card" />}>
        <OrdersTable locale={locale} dict={dict} />
      </Suspense>
    </>
  );
}
