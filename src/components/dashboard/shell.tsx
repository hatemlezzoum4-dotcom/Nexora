"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  Truck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LinkButton } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { cn } from "@/lib/cn";
import { getBrowserSupabase } from "@/lib/supabase/client";

const NAV = [
  { section: "operations", items: [
    { key: "overview", path: "/dashboard", icon: LayoutDashboard },
    { key: "orders", path: "/dashboard/orders", icon: Package },
    { key: "customers", path: "/dashboard/customers", icon: Users },
    { key: "agents", path: "/dashboard/agents", icon: Truck },
  ] },
  { section: "team", items: [
    { key: "employees", path: "/dashboard/employees", icon: UserCog },
    { key: "reports", path: "/dashboard/reports", icon: BarChart3 },
  ] },
  { section: "account", items: [
    { key: "billing", path: "/dashboard/billing", icon: CreditCard },
    { key: "settings", path: "/dashboard/settings", icon: Settings },
  ] },
] as const;

export function DashboardShell({
  locale,
  dict,
  usage,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  usage: { used: number; limit: number };
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 lg:block">
        <Sidebar locale={locale} dict={dict} usage={usage} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-navy-950/60" aria-label={dict.common.close} onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-72 max-w-[85%]">
            <Sidebar locale={locale} dict={dict} usage={usage} onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:ps-64">
        <Topbar locale={locale} dict={dict} onMenu={() => setOpen(true)} />
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900 sm:px-6">
          {dict.backend.demoBanner}
        </div>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

function Sidebar({
  locale,
  dict,
  usage,
  onClose,
}: {
  locale: Locale;
  dict: Dictionary;
  usage: { used: number; limit: number };
  onClose?: () => void;
}) {
  const pathname = usePathname() ?? "";
  const base = href(locale, "/dashboard");
  const pct = Math.min(100, Math.round((usage.used / usage.limit) * 100));

  return (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href={base}>
          <Logo tone="light" />
        </Link>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-2 text-white/70 hover:bg-white/10" aria-label={dict.common.close}>
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mx-3 mb-2 flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-xs font-bold">DX</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Demo Express</p>
          <p className="truncate text-xs text-white/50">{dict.dashboard.demoCompany}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {NAV.map((group) => (
          <div key={group.section}>
            <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-white/35 uppercase">
              {dict.dashboard.sections[group.section]}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const target = href(locale, item.path);
                const active = item.path === "/dashboard" ? pathname === target : pathname.startsWith(target);
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <Link
                      href={target}
                      aria-current={active ? "page" : undefined}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-brand text-white shadow-sm" : "text-white/70 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden />
                      {dict.dashboard.nav[item.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-xl bg-gradient-to-br from-navy-700 to-navy-800 p-4 ring-1 ring-white/10">
        <p className="text-xs font-semibold">{dict.dashboard.planCard.plan}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <p className="tabular mt-2 text-xs text-white/60">
          {usage.used.toLocaleString(locale === "ar" ? "ar-DZ" : "fr-DZ")} / {usage.limit.toLocaleString(locale === "ar" ? "ar-DZ" : "fr-DZ")}{" "}
          {dict.dashboard.planCard.usage}
        </p>
        <Link href={href(locale, "/dashboard/billing")} className="mt-3 inline-block text-xs font-semibold text-blue-300 hover:text-white">
          {dict.dashboard.planCard.upgrade}
        </Link>
      </div>
    </div>
  );
}

function Topbar({ locale, dict, onMenu }: { locale: Locale; dict: Dictionary; onMenu: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(href(locale, `/dashboard/orders${query ? `?q=${encodeURIComponent(query)}` : ""}`));
  }

  async function onLogout() {
    const supabase = getBrowserSupabase();
    if (supabase) await supabase.auth.signOut();
    router.replace(href(locale, "/login"));
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-silver bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button onClick={onMenu} className="rounded-lg p-2 text-navy-700 hover:bg-gray-100 lg:hidden" aria-label={dict.common.menu}>
        <Menu className="h-5 w-5" />
      </button>

      <form onSubmit={onSearch} className="relative hidden max-w-md flex-1 sm:block" role="search">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={dict.dashboard.topbar.search}
          aria-label={dict.common.search}
          className="h-10 w-full rounded-lg border-0 bg-canvas ps-9 pe-3 text-sm ring-1 ring-inset ring-silver placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand focus:outline-none"
        />
      </form>

      <div className="ms-auto flex items-center gap-1 sm:gap-2">
        <span className="hidden sm:block">
          <LinkButton href={href(locale, "/dashboard/orders/new")} size="md">
            <Plus className="h-4 w-4" aria-hidden />
            {dict.dashboard.topbar.newOrder}
          </LinkButton>
        </span>
        <span className="sm:hidden">
          <LinkButton href={href(locale, "/dashboard/orders/new")} size="md" className="w-10 px-0" aria-label={dict.dashboard.topbar.newOrder}>
            <Plus className="h-4 w-4" aria-hidden />
          </LinkButton>
        </span>
        <LanguageSwitcher locale={locale} />
        <button className="relative rounded-lg p-2 text-navy-700 hover:bg-gray-100" aria-label={dict.dashboard.topbar.notifications}>
          <Bell className="h-5 w-5" />
          <span className="absolute end-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-white" />
        </button>
        <span className="mx-1 hidden h-6 w-px bg-silver sm:block" />
        <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white sm:flex">SB</span>
        <button onClick={onLogout} className="rounded-lg p-2 text-navy-700 hover:bg-gray-100" aria-label={dict.common.logout} title={dict.common.logout}>
          <LogOut className="rtl-flip h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
