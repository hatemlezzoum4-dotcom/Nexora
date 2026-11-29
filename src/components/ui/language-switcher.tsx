"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { locales, localeLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function LanguageSwitcher({ locale, tone = "dark" }: { locale: Locale; tone?: "dark" | "light" }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/(fr|ar)(?=\/|$)/, "");
  const other = locales.find((l) => l !== locale) ?? locale;

  return (
    <Link
      href={`/${other}${rest}`}
      hrefLang={other}
      onClick={() => {
        document.cookie = `NEXT_LOCALE=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
        tone === "light" ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-navy-700 hover:bg-gray-100",
      )}
      aria-label={localeLabels[other]}
    >
      <Languages className="h-4 w-4" aria-hidden />
      <span>{localeLabels[other]}</span>
    </Link>
  );
}
