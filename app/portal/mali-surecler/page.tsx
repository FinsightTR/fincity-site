import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mali Süreçler | FinCity Portal" };

export default async function MaliSureclerPage() {
  return <WorkspaceModulePage slug="mali-surecler" />;
}
