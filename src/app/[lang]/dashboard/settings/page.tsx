import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { SettingsForm } from "@/components/dashboard/settings-form";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.settings.title };
}

export default async function SettingsPage() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <PageHeader title={dict.settings.title} subtitle={dict.settings.subtitle} />
      <SettingsForm locale={locale} dict={dict} />
    </>
  );
}
