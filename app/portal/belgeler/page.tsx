import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Belgeler | FinCity Portal" };

export default async function BelgelerPage() {
  return <WorkspaceModulePage slug="belgeler" />;
}
