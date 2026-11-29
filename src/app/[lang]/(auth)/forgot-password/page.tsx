import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { AuthHeading, BackendNotice } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.auth.forgot.title };
}

export default async function Page() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <AuthHeading title={dict.auth.forgot.title} subtitle={dict.auth.forgot.subtitle} />
      <BackendNotice dict={dict} />
      <ForgotPasswordForm locale={locale} dict={dict} />
    </>
  );
}
