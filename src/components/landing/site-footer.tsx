import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="bg-navy-950 text-white/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm">{dict.footer.tagline}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{dict.footer.product}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href="#features" className="hover:text-white">{dict.nav.features}</a></li>
            <li><a href="#how" className="hover:text-white">{dict.nav.how}</a></li>
            <li><a href="#pricing" className="hover:text-white">{dict.nav.pricing}</a></li>
            <li><a href="#contact" className="hover:text-white">{dict.nav.contact}</a></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{dict.footer.account}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href={href(locale, "/login")} className="hover:text-white">{dict.common.login}</Link></li>
            <li><Link href={href(locale, "/register")} className="hover:text-white">{dict.common.register}</Link></li>
            <li><Link href={href(locale, "/forgot-password")} className="hover:text-white">{dict.auth.login.forgot}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs sm:px-6 lg:px-8">
          © 2026 NEXORA. {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
