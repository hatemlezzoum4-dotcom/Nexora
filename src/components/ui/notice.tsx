import type { ReactNode } from "react";
import { AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";

const styles = {
  info: { box: "bg-blue-50 text-blue-900 ring-blue-200", icon: Info, iconClass: "text-blue-600" },
  warning: { box: "bg-amber-50 text-amber-900 ring-amber-200", icon: AlertTriangle, iconClass: "text-amber-600" },
  success: { box: "bg-emerald-50 text-emerald-900 ring-emerald-200", icon: CheckCircle2, iconClass: "text-emerald-600" },
  error: { box: "bg-red-50 text-red-900 ring-red-200", icon: AlertTriangle, iconClass: "text-red-600" },
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof styles;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const s = styles[tone];
  const Icon = s.icon;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg p-3 text-sm ring-1 ring-inset", s.box, className)}>
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", s.iconClass)} aria-hidden />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}
