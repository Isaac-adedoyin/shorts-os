import { listAssets, listProjects } from "@shorts/local-store";
import { Badge } from "../../../components/ui/badge";
import { formatDate } from "../../../lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function GlobalAssetsPage() {
  const [assets, projects] = await Promise.all([
    listAssets(),
    listProjects()
  ]);

  // Create a map of project ID -> project name for quick lookup
  const projectMap = new Map(projects.map(p => [p.id, p.name]));

  return (
    <>
      <div style={{ marginBottom: "32px" }}>
        <p className="section-label" style={{ marginBottom: "6px" }}>Global</p>
        <h1 className="page-title" style={{ marginBottom: "4px" }}>Media Library</h1>
        <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
          {assets.length} asset{assets.length !== 1 ? "s" : ""} across all projects
        </p>
      </div>

      {/* Asset grid */}
      {assets.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
          {assets.map((asset) => {
            const isImage = asset.mime_type?.startsWith("image/");
            const isVideo = asset.mime_type?.startsWith("video/");
            const projectName = projectMap.get(asset.project_id) ?? "Unknown Project";

            return (
              <div
                key={asset.id}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "14px",
                  overflow: "hidden",
                  transition: "border-color 0.15s"
                }}
              >
                {/* Media preview */}
                <div style={{ height: "160px", background: "rgba(2,6,23,0.4)", overflow: "hidden", position: "relative" }}>
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.public_url ?? `/api/assets/${asset.id}`}
                      alt={asset.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : isVideo ? (
                    <video
                      src={asset.public_url ?? `/api/assets/${asset.id}`}
                      controls
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-faint)", fontSize: "12px" }}>
                      {asset.name}
                    </div>
                  )}
                  {/* Project overlay badge */}
                  <div style={{ position: "absolute", top: "8px", right: "8px" }}>
                    <Link href={`/dashboard/projects/${asset.project_id}/assets`}>
                      <Badge variant="default" className="hover-badge">
                        {projectName}
                      </Badge>
                    </Link>
                  </div>
                </div>

                {/* Asset info */}
                <div style={{ padding: "12px 14px" }}>
                  <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)", marginBottom: "8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {asset.name}
                  </p>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <Badge variant="default">{asset.kind}</Badge>
                    <Badge variant={asset.processing_status === "ready" ? "success" : "warning"}>
                      {asset.processing_status}
                    </Badge>
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "8px" }}>
                    {formatDate(asset.created_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          textAlign: "center", padding: "60px 24px",
          background: "var(--surface)", border: "1px dashed var(--border-strong)",
          borderRadius: "14px"
        }}>
          <p style={{ fontSize: "32px", marginBottom: "12px" }}>📂</p>
          <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>No assets uploaded</p>
          <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
            Go to any project to upload media.
          </p>
        </div>
      )}
    </>
  );
}
