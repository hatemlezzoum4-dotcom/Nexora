import type { ReactNode } from "react";
import { Notice } from "@/components/ui/notice";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-gray-600">{subtitle}</p>
    </div>
  );
}

/** Shown on every auth form while Supabase environment variables are missing. */
export function BackendNotice({ dict, children }: { dict: Dictionary; children?: ReactNode }) {
  if (isSupabaseConfigured) return null;
  return (
    <Notice tone="warning" title={dict.backend.notConfiguredTitle} className="mb-6">
      {dict.backend.notConfigured}
      {children}
    </Notice>
  );
}
