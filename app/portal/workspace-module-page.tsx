import { LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";

import WorkspaceModuleShell from "@/src/components/workspace-module-shell";
import {
  getModuleAccess,
  getWorkspaceContext,
  type WorkspaceContext,
  type WorkspaceRecordSummary,
} from "@/lib/workspaceData";
import {
  getWorkspaceModuleConfig,
  type WorkspaceModuleConfig,
  type WorkspaceModuleSection,
  type WorkspaceModuleSlug,
} from "@/lib/workspaceModules";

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

function formatSummaryItems(records: WorkspaceRecordSummary[]) {
  return records.map((record) => `${record.title}: ${record.description}`);
}

function buildSections(config: WorkspaceModuleConfig, workspace: WorkspaceContext) {
  return config.sections.map((section): WorkspaceModuleSection => {
    if (config.slug === "dashboard" && section.title === "Açık görevler") {
      return { ...section, items: formatSummaryItems(workspace.tasks) };
    }

    if (config.slug === "dashboard" && section.title === "Son dokümanlar") {
      return { ...section, items: formatSummaryItems(workspace.documents) };
    }

    if (config.slug === "belgeler" && section.title === "Doküman listesi") {
      return { ...section, items: formatSummaryItems(workspace.documents) };
    }

    return section;
  });
}

export async function WorkspaceModulePage({ slug }: { slug: WorkspaceModuleSlug }) {
  const config = getWorkspaceModuleConfig(slug);
  const result = await getWorkspaceContext();

  if (result.status === "unauthenticated") {
    redirect(`/login?next=/portal/${slug}`);
  }

  if (!config) {
    return (
      <WorkspaceNotice
        title="Modül bulunamadı"
        message="İstenen portal modülü bu çalışma alanında tanımlı değil."
      />
    );
  }

  if (result.status === "unconfigured") {
    return (
      <WorkspaceNotice
        title="Çalışma alanı bağlantısı bekleniyor"
        message="Portal bağlantısı hazırlandığında yetkili kullanıcılar bu modüle erişebilecek."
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
  const access = getModuleAccess(workspace, config);
  const moduleName = access.module?.title ?? config.title;
  const moduleDescription = access.module?.description ?? config.description;

  return (
    <WorkspaceModuleShell
      companyName={workspace.companyName}
      userName={workspace.userName}
      roleLabel={workspace.roleLabel}
      moduleName={moduleName}
      moduleDescription={moduleDescription}
      sections={buildSections(config, workspace)}
      deniedMessage={access.canOpen ? null : "Bu modülü görüntüleme yetkiniz bulunmuyor."}
    />
  );
}
