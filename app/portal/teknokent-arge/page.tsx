import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Teknokent / Ar-Ge | FinCity Portal" };

export default async function TeknokentArgePage() {
  return <WorkspaceModulePage slug="teknokent-arge" />;
}
