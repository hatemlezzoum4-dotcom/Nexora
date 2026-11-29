import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("h-9 w-9 shrink-0", className)}>
      <rect width="40" height="40" rx="10" fill="#2563EB" />
      <path d="M12 28V12l16 16V12" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="28" cy="12" r="3.4" fill="#F97316" stroke="#fff" strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} dir="ltr">
      <LogoMark />
      <span
        className={cn(
          "font-display text-lg font-extrabold tracking-[0.18em]",
          tone === "light" ? "text-white" : "text-navy-900",
        )}
      >
        NEXORA
      </span>
    </span>
  );
}
