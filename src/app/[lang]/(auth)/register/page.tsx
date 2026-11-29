import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { AuthHeading, BackendNotice } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.auth.register.title };
}

export default async function Page() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <AuthHeading title={dict.auth.register.title} subtitle={dict.auth.register.subtitle} />
      <BackendNotice dict={dict} />
      <RegisterForm locale={locale} dict={dict} />
    </>
  );
}
