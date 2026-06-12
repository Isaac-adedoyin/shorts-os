import { listAssetCategories, listAssets } from "@shorts/local-store";
import { Badge } from "../../../../../components/ui/badge";
import { TabBar } from "../../../../../components/ui/tabs";
import { DropZone } from "../../../../../components/ui/drop-zone";
import { formatDate } from "../../../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectAssetsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [assets, categories] = await Promise.all([listAssets(projectId), listAssetCategories(projectId)]);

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
        <h1 className="page-title" style={{ marginBottom: "4px" }}>Media Library</h1>
        <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>
          {assets.length} asset{assets.length !== 1 ? "s" : ""} uploaded
        </p>
      </div>

      <TabBar tabs={tabs} activeHref={`/dashboard/projects/${projectId}/assets`} />

      {/* Upload zone */}
      <div style={{ marginBottom: "28px" }}>
        <DropZone projectId={projectId} />
      </div>

      {/* Asset grid */}
      {assets.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
          {assets.map((asset) => {
            const isImage = asset.mime_type?.startsWith("image/");
            const isVideo = asset.mime_type?.startsWith("video/");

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
                <div style={{ height: "160px", background: "rgba(2,6,23,0.4)", overflow: "hidden" }}>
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
          textAlign: "center", padding: "48px 24px",
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: "14px", color: "var(--text-faint)", fontSize: "14px"
        }}>
          No assets yet — drop some files above to get started.
        </div>
      )}
    </>
  );
}
