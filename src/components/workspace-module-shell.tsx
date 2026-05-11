import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Inbox,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import type { WorkspaceModuleSection } from "@/lib/workspaceModules";

type WorkspaceModuleShellProps = {
  companyName: string;
  userName: string;
  roleLabel: string;
  moduleName: string;
  moduleDescription: string;
  sections: WorkspaceModuleSection[];
  deniedMessage?: string | null;
};

export default function WorkspaceModuleShell({
  companyName,
  userName,
  roleLabel,
  moduleName,
  moduleDescription,
  sections,
  deniedMessage,
}: WorkspaceModuleShellProps) {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/portal"
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              prefetch={false}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Portal
            </Link>

            <form action="/auth/signout" method="post">
              <button className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                Çıkış Yap
              </button>
            </form>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Güvenli çalışma alanı
              </p>
              <h1 className="text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
                {moduleName}
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
                {moduleDescription}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <dl className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <div>
                    <dt className="font-medium text-slate-500">Şirket</dt>
                    <dd className="font-semibold text-slate-950">{companyName}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <UserRound className="mt-0.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <div>
                    <dt className="font-medium text-slate-500">Kullanıcı</dt>
                    <dd className="font-semibold text-slate-950">{userName}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <BadgeCheck className="mt-0.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <div>
                    <dt className="font-medium text-slate-500">Rol</dt>
                    <dd className="font-semibold text-slate-950">{roleLabel}</dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
          Bu alan şirket üyeliği ve rol yetkileriyle korunur. Yetki kapsamı dışındaki içerikler görüntülenmez.
        </div>

        {deniedMessage ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-start gap-3">
              <LockKeyhole className="mt-1 h-5 w-5 text-amber-700" aria-hidden="true" />
              <div>
                <h2 className="text-lg font-semibold text-amber-950">{deniedMessage}</h2>
                <p className="mt-2 text-sm leading-6 text-amber-900">
                  Bu sayfanın içeriği yalnızca ilgili modül yetkisi olan çalışma alanı kullanıcılarına açıktır.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((section) => (
              <article
                key={section.title}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-slate-950">{section.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{section.description}</p>

                <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                  {section.items?.length ? (
                    <ul className="space-y-2">
                      {section.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <BadgeCheck className="mt-0.5 h-4 w-4 text-emerald-700" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                      <Inbox className="h-4 w-4" aria-hidden="true" />
                      Henüz kayıt bulunmuyor.
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
