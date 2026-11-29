import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Phone } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { href, locales } from "@/i18n/config";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge, statusDotClass } from "@/components/ui/badge";
import { Avatar } from "@/components/dashboard/table";
import { StatusUpdater } from "@/components/dashboard/status-updater";
import { agentById, demoOrders } from "@/lib/demo/data";
import { wilayaName } from "@/lib/domain/wilayas";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

export function generateStaticParams() {
  return locales.flatMap((lang) => demoOrders.map((o) => ({ lang, id: o.id })));
}

async function findOrder(params: PageProps<"/[lang]/dashboard/orders/[id]">["params"]) {
  const { id } = await params;
  return demoOrders.find((o) => o.id === id);
}

export async function generateMetadata(props: PageProps<"/[lang]/dashboard/orders/[id]">): Promise<Metadata> {
  const order = await findOrder(props.params);
  return { title: order?.tracking_number ?? "—" };
}

export default function OrderDetailPage(props: PageProps<"/[lang]/dashboard/orders/[id]">) {
  // `params` is URL data: it must be read inside <Suspense> so navigation stays instant.
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetail params={props.params} />
    </Suspense>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-4 w-28 rounded bg-gray-200" />
      <div className="h-8 w-80 max-w-full rounded bg-gray-200" />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="h-96 rounded-xl bg-white shadow-card" />
        <div className="h-64 rounded-xl bg-white shadow-card" />
      </div>
    </div>
  );
}

async function OrderDetail({ params }: { params: PageProps<"/[lang]/dashboard/orders/[id]">["params"] }) {
  const order = await findOrder(params);
  if (!order) notFound();
  const { locale, dict } = await getDictionary();
  const t = dict.orderDetail;
  const agent = agentById(order.agent_id);
  const history = [...order.history].reverse();

  return (
    <>
      <Link href={href(locale, "/dashboard/orders")} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-900">
        <ArrowLeft className="rtl-flip h-4 w-4" aria-hidden />
        {dict.orders.title}
      </Link>
      <PageHeader
        title={`${t.title} ${order.tracking_number}`}
        subtitle={`${t.created} ${formatDate(order.created_at, locale, true)}`}
        actions={<StatusBadge status={order.status} label={dict.status[order.status]} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader title={t.recipient} />
              <dl className="space-y-3 p-5 text-sm">
                <div><dt className="text-xs text-gray-500">{dict.orderForm.recipientName}</dt><dd className="font-medium">{order.recipient_name}</dd></div>
                <div>
                  <dt className="text-xs text-gray-500">{dict.orderForm.recipientPhone}</dt>
                  <dd><a href={`tel:${order.recipient_phone.replace(/\s/g, "")}`} className="ltr-nums inline-flex items-center gap-1.5 font-medium text-brand"><Phone className="h-3.5 w-3.5" />{order.recipient_phone}</a></dd>
                </div>
                <div><dt className="text-xs text-gray-500">{dict.orderForm.address}</dt><dd>{order.address}</dd></div>
                <div><dt className="text-xs text-gray-500">{dict.orderForm.wilaya}</dt><dd>{wilayaName(order.destination_wilaya_code, locale)} · {order.destination_commune}</dd></div>
              </dl>
            </Card>
            <Card>
              <CardHeader title={t.shipment} />
              <dl className="space-y-3 p-5 text-sm">
                <div className="flex justify-between"><dt className="text-gray-500">{dict.orderForm.codAmount}</dt><dd className="tabular font-semibold">{formatMoney(order.cod_amount, locale)}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">{t.fee}</dt><dd className="tabular">{formatMoney(order.delivery_fee, locale)}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">{dict.orderForm.weight}</dt><dd className="tabular">{formatNumber(order.weight_kg, locale)}</dd></div>
                <div className="flex justify-between border-t border-silver pt-3"><dt className="font-semibold">{dict.orderForm.total}</dt><dd className="tabular font-bold text-brand">{formatMoney(order.cod_amount + order.delivery_fee, locale)}</dd></div>
              </dl>
            </Card>
          </div>

          <Card>
            <CardHeader title={t.timeline} />
            <ol className="p-5">
              {history.map((h, i) => (
                <li key={`${h.status}-${h.at}`} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < history.length - 1 && <span className="absolute start-[7px] top-4 h-full w-px bg-silver" aria-hidden />}
                  <span className={cn("relative mt-1 h-3.5 w-3.5 shrink-0 rounded-full ring-4 ring-white", statusDotClass(h.status))} />
                  <div>
                    <p className={cn("text-sm font-semibold", i === 0 ? "text-navy-900" : "text-gray-600")}>{dict.status[h.status]}</p>
                    <p className="text-xs text-gray-500">{formatDate(h.at, locale, true)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t.updateStatus} />
            <div className="p-5">
              <StatusUpdater current={order.status} dict={dict} />
            </div>
          </Card>
          <Card>
            <CardHeader title={t.assignment} />
            <div className="p-5">
              {agent ? (
                <div className="flex items-center gap-3">
                  <Avatar name={agent.full_name} className="h-10 w-10" />
                  <div>
                    <p className="text-sm font-semibold">{agent.full_name}</p>
                    <p className="ltr-nums text-xs text-gray-500">{agent.phone}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">{dict.orders.unassigned}</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
