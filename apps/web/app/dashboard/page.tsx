import { listProjects } from "@shorts/local-store";
import { ProjectCreateForm } from "../../components/project-create-form";
import { Card, Badge } from "../../components/ui";
import { formatDate } from "../../lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const projects = await listProjects();

  return (
    <>
      <section className="glass rounded-[28px] p-8">
        <Badge>Persistent AI content workspace</Badge>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Control multi-project reel automation from one system.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          Create projects, centralize reusable media, generate scripts, and queue renders without rebuilding context every time.
        </p>
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <div className="space-y-4">
          {projects.map((project) => (
            <Card key={project.id} className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{project.name}</h2>
                  <p className="mt-1 text-sm text-slate-400">{project.description ?? "No description yet."}</p>
                </div>
                <Badge>{project.niche ?? "General"}</Badge>
              </div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Created {formatDate(project.created_at)}
              </p>
              <a
                href={`/dashboard/projects/${project.id}`}
                className="inline-flex rounded-xl bg-white/6 px-4 py-2 text-sm text-slate-100"
              >
                Open workspace
              </a>
            </Card>
          ))}
        </div>
        <ProjectCreateForm />
      </div>
    </>
  );
}
