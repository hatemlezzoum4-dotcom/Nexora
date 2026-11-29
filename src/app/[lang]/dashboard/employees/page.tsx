import type { Metadata } from "next";
import { ShieldCheck, UserPlus } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, Table, Td, Th } from "@/components/dashboard/table";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoEmployees } from "@/lib/demo/data";
import type { MemberRole } from "@/lib/domain/types";
import { formatDate } from "@/lib/format";

const roles: MemberRole[] = ["owner", "admin", "dispatcher", "support", "accountant"];
const roleTone = { owner: "orange", admin: "blue", dispatcher: "indigo", support: "neutral", accountant: "green" } as const;
const statusTone = { active: "green", invited: "blue", suspended: "red" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return { title: dict.employees.title };
}

export default async function EmployeesPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.employees;
  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={<Button disabled title={dict.common.comingSoon}><UserPlus className="h-4 w-4" aria-hidden />{t.invite}</Button>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card>
          <Table>
            <thead>
              <tr>
                <Th>{t.columns.name}</Th>
                <Th>{t.columns.role}</Th>
                <Th>{t.columns.status}</Th>
                <Th>{t.columns.joined}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/70">
              {demoEmployees.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50/60">
                  <Td>
                    <span className="flex items-center gap-3">
                      <Avatar name={m.full_name} />
                      <span>
                        <span className="block font-medium text-navy-900">{m.full_name}</span>
                        <span className="ltr-nums block text-xs text-gray-500">{m.email}</span>
                      </span>
                    </span>
                  </Td>
                  <Td><Badge tone={roleTone[m.role]}>{t.roles[m.role]}</Badge></Td>
                  <Td><Badge tone={statusTone[m.status]} dot>{t.statusLabels[m.status]}</Badge></Td>
                  <Td className="text-xs text-gray-500">{formatDate(m.joined_at, locale)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card className="self-start">
          <CardHeader title={t.permissions} />
          <ul className="divide-y divide-silver/70">
            {roles.map((r) => (
              <li key={r} className="flex gap-3 px-5 py-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-navy-900">{t.roles[r]}</p>
                  <p className="text-xs leading-relaxed text-gray-500">{t.roleDesc[r]}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
