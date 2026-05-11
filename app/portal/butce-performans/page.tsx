import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bütçe & Performans | FinCity Portal" };

export default async function ButcePerformansPage() {
  return <WorkspaceModulePage slug="butce-performans" />;
}
