"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LinkButton } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const links = [
    { id: "features", label: dict.nav.features },
    { id: "how", label: dict.nav.how },
    { id: "pricing", label: dict.nav.pricing },
    { id: "contact", label: dict.nav.contact },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href={href(locale)} aria-label="NEXORA">
          <Logo tone="light" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher locale={locale} tone="light" />
          <LinkButton href={href(locale, "/login")} variant="outline-light">
            {dict.common.login}
          </LinkButton>
          <LinkButton href={href(locale, "/register")} variant="accent">
            {dict.common.register}
          </LinkButton>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-label={open ? dict.common.close : dict.common.menu}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="mx-4 rounded-2xl bg-navy-800 p-4 shadow-float ring-1 ring-white/10 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 hover:bg-white/5"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid gap-2 border-t border-white/10 pt-3">
            <LanguageSwitcher locale={locale} tone="light" />
            <LinkButton href={href(locale, "/login")} variant="outline-light">
              {dict.common.login}
            </LinkButton>
            <LinkButton href={href(locale, "/register")} variant="accent">
              {dict.common.register}
            </LinkButton>
          </div>
        </div>
      )}
    </header>
  );
}
