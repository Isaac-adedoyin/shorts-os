import { listReels, listRenderJobs, listProjects } from "@shorts/local-store";
import { Badge, statusBadgeVariant } from "../../../components/ui/badge";
import { formatDate } from "../../../lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function GlobalReelsPage() {
  const [reels, jobs, projects] = await Promise.all([
    listReels(),
    listRenderJobs(),
    listProjects()
  ]);

  // Create a map of project ID -> project name for quick lookup
  const projectMap = new Map(projects.map(p => [p.id, p.name]));

  return (
    <>
      <div style={{ marginBottom: "32px" }}>
        <p className="section-label" style={{ marginBottom: "6px" }}>Global</p>
        <h1 className="page-title" style={{ marginBottom: "4px" }}>Renders</h1>
        <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
          {reels.length} reel{reels.length !== 1 ? "s" : ""} · {jobs.length} job{jobs.length !== 1 ? "s" : ""} in queue across all projects
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px", alignItems: "start" }}>

        {/* Reels list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {reels.length > 0 ? (
            reels.map((reel) => {
              const projectName = projectMap.get(reel.project_id) ?? "Unknown Project";
              return (
                <div
                  key={reel.id}
                  style={{
                    background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px",
                    padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px"
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <h2 style={{ fontSize: "14px", fontWeight: 700, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {reel.title ?? "Untitled reel"}
                      </h2>
                      <Link href={`/dashboard/projects/${reel.project_id}/reels`}>
                        <span style={{ fontSize: "11px", color: "var(--indigo)", padding: "2px 6px", background: "rgba(99, 102, 241, 0.1)", borderRadius: "4px" }}>
                          {projectName}
                        </span>
                      </Link>
                    </div>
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
              );
            })
          ) : (
            <div style={{
              textAlign: "center", padding: "60px 24px",
              background: "var(--surface)", border: "1px dashed var(--border-strong)",
              borderRadius: "14px"
            }}>
              <p style={{ fontSize: "32px", marginBottom: "12px" }}>🎬</p>
              <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>No renders yet</p>
              <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
                Go to any project to generate a reel.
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
              {jobs.map((job) => {
                const projectName = projectMap.get(job.project_id) ?? "Unknown Project";
                return (
                  <div key={job.id} style={{
                    padding: "12px 14px", borderRadius: "10px",
                    background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
                          {job.provider}
                        </p>
                        <span style={{ fontSize: "10px", color: "var(--text-faint)", background: "var(--surface-raised)", padding: "2px 6px", borderRadius: "4px" }}>
                          {projectName}
                        </span>
                      </div>
                      <Badge variant={statusBadgeVariant(job.status)}>{job.status}</Badge>
                    </div>
                    {job.error_message && (
                      <div style={{ marginTop: "8px", padding: "8px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "6px" }}>
                        <p style={{ fontSize: "11px", color: "var(--red)", fontFamily: "monospace", wordBreak: "break-all" }}>
                          {job.error_message}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: "30px 20px", textAlign: "center", border: "1px dashed var(--border)", borderRadius: "10px" }}>
              <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>Queue is empty</p>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
