import { getProject, listAssets, listReels } from "@shorts/local-store";
import { Badge, Card } from "../../../../components/ui";
import { ProjectEditor } from "../../../../components/project-editor";

export const dynamic = "force-dynamic";

export default async function ProjectOverviewPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [project, assets, reels] = await Promise.all([
    getProject(projectId),
    listAssets(projectId),
    listReels(projectId)
  ]);
  const assetCount = assets.length;
  const reelCount = reels.length;

  return (
    <>
      <section className="glass rounded-[28px] p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>{project?.niche ?? "Project"}</Badge>
          <Badge>{project?.target_audience ?? "Audience not set"}</Badge>
        </div>
        <h1 className="mt-4 text-4xl font-semibold">{project?.name}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">{project?.description}</p>
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-400">Assets</p>
          <p className="mt-3 text-4xl font-semibold">{assetCount ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-400">Reels</p>
          <p className="mt-3 text-4xl font-semibold">{reelCount ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-400">Brand tone</p>
          <p className="mt-3 text-lg font-medium">{project?.brand_tone ?? "Not set"}</p>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <a href={`/dashboard/projects/${projectId}/assets`} className="glass rounded-2xl p-5 text-sm text-slate-100">
          Open media library
        </a>
        <a href={`/dashboard/projects/${projectId}/generate`} className="glass rounded-2xl p-5 text-sm text-slate-100">
          Generate automated reel
        </a>
        <a href={`/dashboard/projects/${projectId}/reels`} className="glass rounded-2xl p-5 text-sm text-slate-100">
          View reel history
        </a>
        <a href={`/preview/${projectId}`} className="glass rounded-2xl p-5 text-sm text-slate-100 md:col-span-3">
          Open phone preview
        </a>
      </div>
      {project ? <ProjectEditor project={project} /> : null}
    </>
  );
}
