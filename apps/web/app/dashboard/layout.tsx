import { listProjects } from "@shorts/local-store";
import { Sidebar } from "../../components/ui/sidebar";
import { CommandBar } from "../../components/ui/command-bar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const projects = await listProjects();
  const projectsForBar = projects.map((p) => ({ id: p.id, name: p.name }));

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <CommandBar projects={projectsForBar} />
        {children}
      </div>
    </div>
  );
}
