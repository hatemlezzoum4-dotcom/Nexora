import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Manrope } from "next/font/google";
import { lang } from "next/root-params";
import { locales, localeDirection, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import "../globals.css";

const latin = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const displayLatin = Manrope({ subsets: ["latin"], variable: "--font-display-latin", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return {
    title: { default: dict.meta.title, template: "%s · NEXORA" },
    description: dict.meta.description,
  };
}

export const viewport: Viewport = {
  themeColor: "#101827",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const value = await lang();
  const locale = isLocale(value) ? value : "fr";
  return (
    <html
      lang={locale}
      dir={localeDirection[locale]}
      className={`${latin.variable} ${displayLatin.variable} ${arabic.variable} h-full`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
