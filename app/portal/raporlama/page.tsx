import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Raporlama | FinCity Portal" };

export default async function RaporlamaPage() {
  return <WorkspaceModulePage slug="raporlama" />;
}
