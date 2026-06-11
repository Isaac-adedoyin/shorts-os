import { listProjects } from "@shorts/local-store";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const projects = await listProjects();

  return (
    <div className="shell">
      <div className="page-wrap grid min-h-screen gap-6 py-6 md:grid-cols-[260px,1fr]">
        <aside className="glass rounded-[28px] p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sky-200/60">Shorts OS</p>
            <h2 className="mt-3 text-2xl font-semibold">Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">Local visual reel engine</p>
          </div>
          <nav className="mt-8 space-y-2">
            <Link href="/dashboard" className="block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/6">
              Overview
            </Link>
            <Link href="/preview" className="block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/6">
              Phone Preview
            </Link>
            <Link href="/settings" className="block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/6">
              Settings
            </Link>
          </nav>
          <div className="mt-8">
            <p className="px-3 text-xs uppercase tracking-[0.24em] text-slate-500">Projects</p>
            <div className="mt-3 space-y-2">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/dashboard/projects/${project.id}`}
                  className="block rounded-xl border border-white/6 bg-white/4 px-3 py-2 text-sm text-slate-200 hover:border-sky-300/30"
                >
                  {project.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}
