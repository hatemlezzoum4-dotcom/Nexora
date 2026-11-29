import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { href } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, dict } = await getDictionary();
  const t = dict.auth;
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="absolute -bottom-32 -start-24 h-96 w-96 rounded-full bg-brand/30 blur-[100px]" aria-hidden />
        <Link href={href(locale)} className="relative">
          <Logo tone="light" />
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="font-display text-3xl leading-tight font-extrabold">{t.panelTitle}</h2>
          <p className="mt-4 text-white/65">{t.panelSubtitle}</p>
          <ul className="mt-8 space-y-3">
            {t.panelPoints.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-white/85">
                <CheckCircle2 className="h-5 w-5 text-accent" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-16 text-xs text-white/40">© 2026 NEXORA</p>
      </aside>

      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-4 py-4 sm:px-8">
          <Link href={href(locale)} className="lg:invisible">
            <Logo />
          </Link>
          <LanguageSwitcher locale={locale} />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pt-4 pb-16 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
