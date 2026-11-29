import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { href } from "@/i18n/config";
import { PageHeader } from "@/components/dashboard/page-header";
import { OrderForm } from "@/components/dashboard/order-form";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.orderForm.title };
}

export default async function NewOrderPage() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <Link href={href(locale, "/dashboard/orders")} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-900">
        <ArrowLeft className="rtl-flip h-4 w-4" aria-hidden />
        {dict.orders.title}
      </Link>
      <PageHeader title={dict.orderForm.title} subtitle={dict.orderForm.subtitle} />
      <OrderForm locale={locale} dict={dict} />
    </>
  );
}
