export const locales = ["fr", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export const localeDirection: Record<Locale, "ltr" | "rtl"> = {
  fr: "ltr",
  ar: "rtl",
};

export const localeLabels: Record<Locale, string> = {
  fr: "Français",
  ar: "العربية",
};

/** BCP-47 tag used for number / date formatting. */
export const intlLocale: Record<Locale, string> = {
  fr: "fr-DZ",
  ar: "ar-DZ",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Build a locale-prefixed path: href("fr", "/dashboard") -> "/fr/dashboard" */
export function href(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}
