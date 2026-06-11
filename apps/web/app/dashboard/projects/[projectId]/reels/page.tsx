import { listReels, listRenderJobs } from "@shorts/local-store";
import { Card, Badge } from "../../../../../components/ui";
import { formatDate } from "../../../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectReelsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [reels, jobs] = await Promise.all([listReels(projectId), listRenderJobs(projectId)]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
      <div className="space-y-4">
        {reels.map((reel) => (
          <Card key={reel.id} className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{reel.title ?? "Untitled reel"}</h2>
                <p className="mt-1 text-sm text-slate-400">Created {formatDate(reel.created_at)}</p>
              </div>
              <Badge>{reel.status}</Badge>
            </div>
            {reel.output_url ? (
              <a
                href={reel.output_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-xl bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950"
              >
                Download MP4
              </a>
            ) : (
              <p className="text-sm text-slate-400">Output not available yet.</p>
            )}
          </Card>
        ))}
      </div>
      <Card>
        <h3 className="text-lg font-semibold">Render Queue</h3>
        <div className="mt-4 space-y-3">
          {jobs.length ? (
            jobs.map((job) => (
              <div key={job.id} className="rounded-2xl border border-white/8 bg-white/4 p-4">
                <p className="text-sm font-medium">{job.provider ?? "local-render-worker"}</p>
                <p className="mt-1 text-sm text-slate-400">{job.status}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                  {formatDate(job.created_at)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-400">No render jobs yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
