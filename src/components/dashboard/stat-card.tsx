import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  icon: LucideIcon;
  tone?: "blue" | "orange" | "green" | "navy";
}) {
  const tones = {
    blue: "bg-brand-soft text-brand",
    orange: "bg-accent-soft text-accent",
    green: "bg-emerald-50 text-emerald-600",
    navy: "bg-slate-100 text-navy-800",
  };
  const up = (delta ?? 0) >= 0;
  return (
    <div className="rounded-xl border border-silver/80 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <span className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg", tones[tone])}>
          <Icon className="h-4.5 w-4.5" aria-hidden />
        </span>
      </div>
      <p className="font-display tabular mt-2 text-2xl font-extrabold text-navy-900">{value}</p>
      {delta !== undefined && (
        <p className="mt-2 flex items-center gap-1.5 text-xs">
          <span className={cn("inline-flex items-center gap-0.5 font-semibold", up ? "text-emerald-600" : "text-red-600")}>
            {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            <span className="ltr-nums">{up ? "+" : ""}{delta.toFixed(1)}%</span>
          </span>
          <span className="text-gray-400">{deltaLabel}</span>
        </p>
      )}
    </div>
  );
}
