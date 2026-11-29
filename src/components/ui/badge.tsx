import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { STATUS_TONE, type OrderStatus, type StatusTone } from "@/lib/domain/order-status";

const tones: Record<StatusTone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  orange: "bg-orange-50 text-orange-700 ring-orange-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  gray: "bg-gray-100 text-gray-600 ring-gray-200",
};

const dots: Record<StatusTone, string> = {
  neutral: "bg-slate-400",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  orange: "bg-orange-500",
  green: "bg-emerald-500",
  red: "bg-red-500",
  gray: "bg-gray-400",
};

export function Badge({ tone = "neutral", children, dot }: { tone?: StatusTone; children: ReactNode; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        tones[tone],
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dots[tone])} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return (
    <Badge tone={STATUS_TONE[status]} dot>
      {label}
    </Badge>
  );
}

export function statusDotClass(status: OrderStatus) {
  return dots[STATUS_TONE[status]];
}
