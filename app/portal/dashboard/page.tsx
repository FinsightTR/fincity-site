import { WorkspaceModulePage } from "../workspace-module-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard | FinCity Portal" };

export default async function DashboardPage() {
  return <WorkspaceModulePage slug="dashboard" />;
}
