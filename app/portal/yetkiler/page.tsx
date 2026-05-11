import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { redirect } from "next/navigation";

import { getModuleAccess, getWorkspaceContext } from "@/lib/workspaceData";
import { userManagementModuleConfig } from "@/lib/workspaceModules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yetkiler | FinCity Portal" };

function WorkspaceNotice({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <section className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <LockKeyhole className="mt-1 h-5 w-5 text-slate-500" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-slate-950">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function YetkilerPage() {
  const result = await getWorkspaceContext();

  if (result.status === "unauthenticated") {
    redirect("/login?next=/portal/yetkiler");
  }

  if (result.status === "unconfigured") {
    return (
      <WorkspaceNotice
        title="Çalışma alanı bağlantısı bekleniyor"
        message="Portal bağlantısı hazırlandığında yetki matrisi görüntülenebilecek."
      />
    );
  }

  if (result.status !== "ready") {
    return (
      <WorkspaceNotice
        title="Çalışma alanı yetkiniz henüz tanımlanmamış."
        message="Bu alan yalnızca profile ve şirket üyeliği tanımlı kullanıcılar için kullanılabilir."
      />
    );
  }

  const { workspace } = result;
  const userManagementAccess = getModuleAccess(workspace, userManagementModuleConfig);

  if (!userManagementAccess.canOpen) {
    return (
      <WorkspaceNotice
        title="Bu alanı görüntüleme yetkiniz bulunmuyor."
        message="Yetki matrisi yalnızca kullanıcı yönetimi modülünü görebilen çalışma alanı kullanıcılarına açıktır."
      />
    );
  }

  const activeModules = workspace.modules.filter((module) => module.isEnabled);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <p className="mb-3 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Yetki matrisi
          </p>
          <h1 className="text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
            Portal Yetkileri
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            Şirket üyeliği, rol ve modül görüntüleme yetkileri çalışma alanı kayıtlarından okunur.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <Building2 className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-500">Şirket</p>
              <p className="mt-1 font-semibold text-slate-950">{workspace.companyName}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <UserRound className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-500">Kullanıcı</p>
              <p className="mt-1 font-semibold text-slate-950">{workspace.userName}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <BadgeCheck className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-500">Rol</p>
              <p className="mt-1 font-semibold text-slate-950">{workspace.roleLabel}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[360px_1fr]">
        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Aktif modüller</h2>
          <p className="mt-2 text-sm text-slate-600">
            Şirketiniz için açık olan modül kayıtları.
          </p>

          {activeModules.length ? (
            <ul className="mt-5 space-y-3">
              {activeModules.map((module) => (
                <li
                  key={module.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                >
                  <p className="font-semibold text-slate-950">{module.title}</p>
                  <p className="mt-1 text-slate-600">{module.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Henüz kayıt bulunmuyor.
            </div>
          )}
        </aside>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Yetki matrisi</h2>
          <p className="mt-2 text-sm text-slate-600">
            Role permissions tablosundaki görüntüleme izinleri.
          </p>

          {workspace.permissions.length ? (
            <div className="mt-5 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Modül</th>
                    <th className="px-4 py-3 font-semibold">Görüntüleme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {workspace.permissions.map((permission) => (
                    <tr key={permission.id}>
                      <td className="px-4 py-3 font-medium text-slate-950">
                        {permission.title}
                      </td>
                      <td className="px-4 py-3">
                        {permission.canView ? (
                          <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Açık
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Kapalı
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Henüz kayıt bulunmuyor.
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
