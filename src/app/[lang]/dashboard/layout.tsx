import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { DashboardShell } from "@/components/dashboard/shell";
import { demoSubscription } from "@/lib/demo/data";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.common.dashboard, robots: { index: false } };
}

export default async function DashboardLayout({ children }: LayoutProps<"/[lang]/dashboard">) {
  const { locale, dict } = await getDictionary();
  const { orders, ordersLimit } = demoSubscription.usage;
  return (
    <DashboardShell locale={locale} dict={dict} usage={{ used: orders, limit: ordersLimit }}>
      {children}
    </DashboardShell>
  );
}
