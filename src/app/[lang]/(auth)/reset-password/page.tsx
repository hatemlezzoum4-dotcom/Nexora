import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { AuthHeading, BackendNotice } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.auth.reset.title };
}

export default async function Page() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <AuthHeading title={dict.auth.reset.title} subtitle={dict.auth.reset.subtitle} />
      <BackendNotice dict={dict} />
      <ResetPasswordForm locale={locale} dict={dict} />
    </>
  );
}
