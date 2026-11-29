import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy-900 px-6 text-center text-white">
      <Logo tone="light" />
      <p className="font-display text-6xl font-bold">404</p>
      <p className="text-white/70">Page introuvable · الصفحة غير موجودة</p>
      <Link href="/" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold hover:bg-brand-dark">
        NEXORA
      </Link>
    </main>
  );
}
