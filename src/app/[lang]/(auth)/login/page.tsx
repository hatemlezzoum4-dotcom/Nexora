import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { AuthHeading, BackendNotice } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.auth.login.title };
}

export default async function LoginPage() {
  const { locale, dict } = await getDictionary();
  return (
    <>
      <AuthHeading title={dict.auth.login.title} subtitle={dict.auth.login.subtitle} />
      <BackendNotice dict={dict} />
      <LoginForm locale={locale} dict={dict} />
    </>
  );
}
