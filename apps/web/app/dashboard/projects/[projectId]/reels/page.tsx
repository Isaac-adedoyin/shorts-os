import { listReels, listRenderJobs } from "@shorts/local-store";
import { Badge, statusBadgeVariant } from "../../../../../components/ui/badge";
import { TabBar } from "../../../../../components/ui/tabs";
import { formatDate } from "../../../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectReelsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [reels, jobs] = await Promise.all([listReels(projectId), listRenderJobs(projectId)]);

  const tabs = [
    { href: `/dashboard/projects/${projectId}`, label: "Overview" },
    { href: `/dashboard/projects/${projectId}/assets`, label: "Assets" },
    { href: `/dashboard/projects/${projectId}/generate`, label: "Generate" },
    { href: `/dashboard/projects/${projectId}/reels`, label: "Renders" },
  ];

  return (
    <>
      <div style={{ marginBottom: "24px" }}>
        <p className="section-label" style={{ marginBottom: "6px" }}>Project</p>
        <h1 className="page-title" style={{ marginBottom: "4px" }}>Renders</h1>
        <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
          {reels.length} reel{reels.length !== 1 ? "s" : ""} · {jobs.length} job{jobs.length !== 1 ? "s" : ""} in queue
        </p>
      </div>

      <TabBar tabs={tabs} activeHref={`/dashboard/projects/${projectId}/reels`} />

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px", alignItems: "start" }}>

        {/* Reels list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {reels.length > 0 ? (
            reels.map((reel) => (
              <div
                key={reel.id}
                style={{
                  background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px",
                  padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px"
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ fontSize: "14px", fontWeight: 700, color: "var(--text)", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {reel.title ?? "Untitled reel"}
                  </h2>
                  <p style={{ fontSize: "12px", color: "var(--text-faint)" }}>
                    {formatDate(reel.created_at)}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                  <Badge variant={statusBadgeVariant(reel.status)}>{reel.status}</Badge>
                  {reel.output_url ? (
                    <a
                      href={reel.output_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      Download MP4
                    </a>
                  ) : null}
                </div>
              </div>
            ))
          ) : (
            <div style={{
              textAlign: "center", padding: "60px 24px",
              background: "var(--surface)", border: "1px dashed var(--border-strong)",
              borderRadius: "14px"
            }}>
              <p style={{ fontSize: "32px", marginBottom: "12px" }}>🎬</p>
              <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>No renders yet</p>
              <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
                Go to the <a href={`/dashboard/projects/${projectId}/generate`} style={{ color: "var(--indigo)" }}>Generate</a> tab to create your first reel.
              </p>
            </div>
          )}
        </div>

        {/* Render queue */}
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: "14px", padding: "20px"
        }}>
          <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "16px" }}>Render Queue</h3>
          {jobs.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {jobs.map((job) => (
                <div key={job.id} style={{
                  padding: "12px 14px", borderRadius: "10px",
                  background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                    <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
                      {job.provider ?? "local-render-worker"}
                    </p>
                    <Badge variant={statusBadgeVariant(job.status)}>{job.status}</Badge>
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "4px" }}>
                    {formatDate(job.created_at)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>No active render jobs.</p>
          )}
        </div>

      </div>
    </>
  );
}
