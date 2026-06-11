import { getProject, listAssets, listGeneratedScripts, listHooks, listReels } from "@shorts/local-store";
import { ReelGenerator } from "../../../components/reel-generator";
import { Badge } from "../../../components/ui";
import { formatDate } from "../../../lib/utils";

export const dynamic = "force-dynamic";

function statusTone(status: string) {
  if (status === "completed") return "bg-emerald-400/15 text-emerald-200 border-emerald-300/20";
  if (status === "failed") return "bg-rose-400/15 text-rose-200 border-rose-300/20";
  return "bg-sky-400/15 text-sky-200 border-sky-300/20";
}

export default async function PhonePreviewPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [project, assets, reels, hooks, scripts] = await Promise.all([
    getProject(projectId),
    listAssets(projectId).then((items) => items.slice(0, 8)),
    listReels(projectId).then((items) => items.slice(0, 4)),
    listHooks(projectId).then((items) => items.slice(0, 3)),
    listGeneratedScripts(projectId).then((items) => items.slice(0, 2))
  ]);

  if (!project) {
    return (
      <div className="phone-preview-wrap">
        <div className="phone-frame">
          <div className="phone-screen flex items-center justify-center p-8 text-center text-slate-300">
            Project not found.
          </div>
        </div>
      </div>
    );
  }

  const latestReel = reels[0] ?? null;

  return (
    <div className="phone-preview-wrap">
      <div className="phone-frame">
        <div className="phone-screen">
          <div className="phone-statusbar">
            <span>9:41</span>
            <span>Preview</span>
          </div>

          <div className="phone-scroll">
            <section className="phone-hero">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-sky-200/70">Shorts OS</p>
                  <h1 className="mt-2 text-2xl font-semibold leading-tight">{project.name}</h1>
                </div>
                <div className="phone-avatar">AI</div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">{project.description ?? "No project description yet."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>{project.niche ?? "General"}</Badge>
                <Badge>{project.target_audience ?? "Audience"}</Badge>
              </div>
            </section>

            <section className="phone-section">
              <div className="phone-card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Latest output</p>
                    <h2 className="mt-2 text-lg font-semibold">{latestReel?.title ?? "No reel yet"}</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {latestReel ? `Updated ${formatDate(latestReel.created_at)}` : "Generate a reel to populate the preview feed."}
                    </p>
                  </div>
                  {latestReel ? (
                    <div className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusTone(latestReel.status)}`}>
                      {latestReel.status}
                    </div>
                  ) : null}
                </div>
                {latestReel?.output_url ? (
                  <a href={latestReel.output_url} className="phone-cta mt-4 inline-flex">
                    Download latest MP4
                  </a>
                ) : null}
              </div>
            </section>

            <section className="phone-section">
              <ReelGenerator projectId={projectId} />
            </section>

            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Asset strip</h3>
                <span>{assets.length} loaded</span>
              </div>
              <div className="phone-asset-strip">
                {assets.length ? (
                  assets.map((asset) => {
                    const isImage = asset.mime_type?.startsWith("image/");
                    const isVideo = asset.mime_type?.startsWith("video/");
                    return (
                      <div key={asset.id} className="phone-asset-tile">
                        <div className="phone-asset-media">
                          {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.public_url ?? `/api/assets/${asset.id}`} alt={asset.name} className="h-full w-full object-cover" />
                          ) : isVideo ? (
                            <video src={asset.public_url ?? `/api/assets/${asset.id}`} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-slate-500">{asset.name}</div>
                          )}
                        </div>
                        <p className="mt-2 truncate text-xs text-slate-300">{asset.name}</p>
                      </div>
                    );
                  })
                ) : (
                  <div className="phone-card text-sm text-slate-400">Upload assets to see the mobile feed populate.</div>
                )}
              </div>
            </section>

            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Hooks</h3>
                <span>randomized</span>
              </div>
              <div className="space-y-3">
                {hooks.length ? (
                  hooks.map((hook, index) => (
                    <div key={hook.id} className="phone-card">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Hook {index + 1}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-100">{hook.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="phone-card text-sm text-slate-400">No hooks yet.</div>
                )}
              </div>
            </section>

            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Script beats</h3>
                <span>latest</span>
              </div>
              <div className="space-y-3">
                {scripts.length ? (
                  scripts.map((script) => (
                    <div key={script.id} className="phone-card">
                      <p className="text-sm font-semibold text-slate-100">{script.title}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{script.script_text}</p>
                    </div>
                  ))
                ) : (
                  <div className="phone-card text-sm text-slate-400">No scripts yet.</div>
                )}
              </div>
            </section>

            <section className="phone-section pb-8">
              <div className="phone-section-head">
                <h3>Recent renders</h3>
                <span>{reels.length}</span>
              </div>
              <div className="space-y-3">
                {reels.length ? (
                  reels.map((reel) => (
                    <div key={reel.id} className="phone-card">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-100">{reel.title ?? "Untitled reel"}</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(reel.created_at)}</p>
                        </div>
                        <div className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${statusTone(reel.status)}`}>
                          {reel.status}
                        </div>
                      </div>
                      {reel.output_url ? (
                        <a href={reel.output_url} className="mt-3 inline-flex text-sm font-medium text-sky-300">
                          Open render
                        </a>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div className="phone-card text-sm text-slate-400">No renders yet.</div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
