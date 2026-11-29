import { getDictionary } from "@/i18n/get-dictionary";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { Features, HowItWorks, Pricing, Segments } from "@/components/landing/sections";
import { ContactSection } from "@/components/landing/contact";
import { SiteFooter } from "@/components/landing/site-footer";

export default async function LandingPage() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <SiteHeader locale={locale} dict={dict} />
      <main>
        <Hero locale={locale} dict={dict} />
        <Segments dict={dict} />
        <Features dict={dict} />
        <HowItWorks dict={dict} />
        <Pricing locale={locale} dict={dict} />
        <ContactSection dict={dict} email={siteConfig.contactEmail} />
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </>
  );
}
