import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nakit Akışı | FinCity Portal" };

export default async function NakitAkisiPage() {
  return <WorkspaceModulePage slug="nakit-akisi" />;
}
