import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { DemoOrder } from "@/lib/demo/data";
import { agentById } from "@/lib/demo/data";
import { wilayaName } from "@/lib/domain/wilayas";
import { formatDate, formatMoney } from "@/lib/format";
import { Td } from "./table";

export function OrderRowCells({ order, locale, dict, compact }: { order: DemoOrder; locale: Locale; dict: Dictionary; compact?: boolean }) {
  const agent = agentById(order.agent_id);
  return (
    <>
      <Td>
        <Link href={href(locale, `/dashboard/orders/${order.id}`)} className="ltr-nums font-mono text-xs font-semibold text-brand hover:underline">
          {order.tracking_number}
        </Link>
      </Td>
      <Td>
        <p className="font-medium text-navy-900">{order.recipient_name}</p>
        <p className="ltr-nums text-xs text-gray-500">{order.recipient_phone}</p>
      </Td>
      <Td>
        <p>{wilayaName(order.destination_wilaya_code, locale)}</p>
        <p className="text-xs text-gray-500">{order.destination_commune}</p>
      </Td>
      {!compact && <Td>{agent ? agent.full_name : <span className="text-gray-400">{dict.orders.unassigned}</span>}</Td>}
      <Td className="tabular">{formatMoney(order.cod_amount, locale)}</Td>
      <Td>
        <StatusBadge status={order.status} label={dict.status[order.status]} />
      </Td>
      {!compact && <Td className="text-xs text-gray-500">{formatDate(order.created_at, locale, true)}</Td>}
    </>
  );
}
