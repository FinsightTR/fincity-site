import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { redirect } from "next/navigation";

import {
  getModuleAccess,
  getModuleHref,
  getWorkspaceContext,
  type WorkspaceContextResult,
} from "@/lib/workspaceData";
import { workspaceModuleConfigs } from "@/lib/workspaceModules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Portal | Fincity" };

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

function renderWorkspaceFallback(result: Exclude<WorkspaceContextResult, { status: "ready" }>) {
  if (result.status === "unconfigured") {
    return (
      <WorkspaceNotice
        title="Çalışma alanı bağlantısı bekleniyor"
        message="Portal bağlantısı hazırlandığında yetkili kullanıcılar şirket çalışma alanına erişebilecek."
      />
    );
  }

  return (
    <WorkspaceNotice
      title="Çalışma alanı yetkiniz henüz tanımlanmamış."
      message="Bu alan yalnızca profile ve şirket üyeliği tanımlı kullanıcılar için kullanılabilir."
    />
  );
}

export default async function PortalPage() {
  const result = await getWorkspaceContext();

  if (result.status === "unauthenticated") {
    redirect("/login?next=/portal");
  }

  if (result.status !== "ready") {
    return renderWorkspaceFallback(result);
  }

  const { workspace } = result;
  const moduleCards = workspaceModuleConfigs
    .map((config) => {
      const access = getModuleAccess(workspace, config);
      const href = access.canOpen ? getModuleHref(config, access) : null;
      const isPendingExternalLink =
        config.slug === "mali-surecler" && access.module?.isExternal && !href;

      return { config, access, href, isPendingExternalLink };
    })
    .filter(({ access }) => access.isVisible);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Güvenli çalışma alanı
              </p>
              <h1 className="text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
                FinCity Portal
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
                Yetki bazlı modüller, şirket üyeliğiniz ve Supabase Auth oturumunuz üzerinden açılır.
              </p>
            </div>

            <form action="/auth/signout" method="post">
              <button className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                Çıkış Yap
              </button>
            </form>
          </div>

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

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">Modüller</h2>
            <p className="mt-1 text-sm text-slate-600">
              Şirketiniz için aktif olan yetkili çalışma alanı modülleri.
            </p>
          </div>
          <a
            href="/portal/yetkiler"
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Yetkiler
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {moduleCards.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {moduleCards.map(({ config, access, href, isPendingExternalLink }) => {
              const title = access.module?.title ?? config.title;
              const description = access.module?.description ?? config.description;
              const statusText = isPendingExternalLink
                ? "Bağlantı yakında tanımlanacak"
                : access.message ?? "Aç";

              if (!href || !access.canOpen) {
                return (
                  <article
                    key={config.slug}
                    className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
                      <LockKeyhole className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                    <p className="mt-5 inline-flex rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">
                      {statusText}
                    </p>
                  </article>
                );
              }

              return (
                <a
                  key={config.slug}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
                    <ArrowUpRight
                      className="h-5 w-5 text-slate-400 transition group-hover:text-emerald-700"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                  <p className="mt-5 inline-flex rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
                    {statusText}
                  </p>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            Henüz kayıt bulunmuyor.
          </div>
        )}
      </section>
    </main>
  );
}
