import { getProject, listAssets, listGeneratedScripts, listHooks, listReels } from "@shorts/local-store";
import { ReelGenerator } from "../../../components/projects/reel-generator";
import { Badge, nicheBadgeVariant, statusBadgeVariant } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { formatDate } from "../../../lib/utils";

export const dynamic = "force-dynamic";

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
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", padding: "32px 20px" }}>
        <div className="phone-frame">
          <div className="phone-screen" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "14px" }}>
            Project not found.
          </div>
        </div>
      </div>
    );
  }

  const latestReel = reels[0] ?? null;

  return (
    <div style={{ display: "flex", gap: "40px", alignItems: "flex-start", padding: "28px 32px", minHeight: "100vh" }}>

      {/* Phone frame */}
      <div className="phone-frame" style={{ flexShrink: 0 }}>
        <div className="phone-screen">
          <div className="phone-statusbar">
            <span>9:41</span>
            <span>Preview</span>
          </div>

          <div className="phone-scroll">
            {/* Hero section */}
            <section className="phone-hero">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <div>
                  <p style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.28em", color: "rgba(165,180,252,0.7)", marginBottom: "6px" }}>
                    Shorts OS
                  </p>
                  <h1 style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1.25 }}>{project.name}</h1>
                </div>
                <div className="phone-avatar">AI</div>
              </div>
              <p style={{ marginTop: "10px", fontSize: "13px", lineHeight: 1.6, color: "var(--text-muted)" }}>
                {project.description ?? "No project description yet."}
              </p>
              <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                <Badge variant={nicheBadgeVariant(project.niche)} style={{ fontSize: "10px" }}>{project.niche ?? "General"}</Badge>
                <Badge variant="default" style={{ fontSize: "10px" }}>{project.target_audience ?? "Audience"}</Badge>
              </div>
            </section>

            {/* Latest reel */}
            <section className="phone-section">
              <div className="phone-card">
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
                  <div>
                    <p style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-faint)" }}>Latest output</p>
                    <h2 style={{ marginTop: "6px", fontSize: "15px", fontWeight: 600 }}>{latestReel?.title ?? "No reel yet"}</h2>
                    <p style={{ marginTop: "4px", fontSize: "12px", color: "var(--text-faint)" }}>
                      {latestReel ? `Updated ${formatDate(latestReel.created_at)}` : "Generate a reel to populate the preview."}
                    </p>
                  </div>
                  {latestReel && (
                    <Badge variant={statusBadgeVariant(latestReel.status)} style={{ fontSize: "10px" }}>
                      {latestReel.status}
                    </Badge>
                  )}
                </div>
                {latestReel?.output_url && (
                  <a href={latestReel.output_url} className="phone-cta" style={{ display: "inline-flex", marginTop: "12px" }}>
                    Download latest MP4
                  </a>
                )}
              </div>
            </section>

            {/* Asset strip */}
            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Assets</h3>
                <span>{assets.length} loaded</span>
              </div>
              <div className="phone-asset-strip">
                {assets.length ? (
                  assets.map((asset) => {
                    const isImage = asset.mime_type?.startsWith("image/");
                    const isVideo = asset.mime_type?.startsWith("video/");
                    return (
                      <div key={asset.id}>
                        <div className="phone-asset-media">
                          {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.public_url ?? `/api/assets/${asset.id}`} alt={asset.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : isVideo ? (
                            <video src={asset.public_url ?? `/api/assets/${asset.id}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "var(--text-faint)" }}>
                              {asset.name}
                            </div>
                          )}
                        </div>
                        <p style={{ marginTop: "6px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text-muted)" }}>
                          {asset.name}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="phone-card" style={{ fontSize: "12px", color: "var(--text-faint)" }}>Upload assets to see them here.</div>
                )}
              </div>
            </section>

            {/* Hooks */}
            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Hooks</h3>
                <span>randomized</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {hooks.length ? (
                  hooks.map((hook, index) => (
                    <div key={hook.id} className="phone-card">
                      <p style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-faint)", marginBottom: "6px" }}>Hook {index + 1}</p>
                      <p style={{ fontSize: "12px", lineHeight: 1.6, color: "var(--text)" }}>{hook.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="phone-card" style={{ fontSize: "12px", color: "var(--text-faint)" }}>No hooks yet.</div>
                )}
              </div>
            </section>

            {/* Scripts */}
            <section className="phone-section">
              <div className="phone-section-head">
                <h3>Script beats</h3>
                <span>latest</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingBottom: "24px" }}>
                {scripts.length ? (
                  scripts.map((script) => (
                    <div key={script.id} className="phone-card">
                      <p style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>{script.title}</p>
                      <p style={{ fontSize: "12px", lineHeight: 1.7, color: "var(--text-muted)" }}>{script.script_text}</p>
                    </div>
                  ))
                ) : (
                  <div className="phone-card" style={{ fontSize: "12px", color: "var(--text-faint)" }}>No scripts yet.</div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Right panel — generator + back link */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px", paddingTop: "8px", minWidth: 0 }}>
        <a
          href={`/dashboard/projects/${projectId}`}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "var(--text-faint)", marginBottom: "4px" }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Back to {project.name}
        </a>

        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "4px" }}>Phone Preview</h2>
          <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>Live preview of the mobile feed.</p>
        </div>

        <Card variant="accent">
          <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "16px" }}>Generate Reel</h3>
          <ReelGenerator projectId={projectId} />
        </Card>

        {/* Recent renders */}
        {reels.length > 0 && (
          <Card>
            <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "14px" }}>Recent Renders</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {reels.map((reel) => (
                <div key={reel.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
                  padding: "10px 12px", borderRadius: "10px",
                  background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)"
                }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: "12px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {reel.title ?? "Untitled reel"}
                    </p>
                    <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "2px" }}>{formatDate(reel.created_at)}</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                    <Badge variant={statusBadgeVariant(reel.status)} style={{ fontSize: "10px" }}>{reel.status}</Badge>
                    {reel.output_url && (
                      <a href={reel.output_url} style={{ fontSize: "12px", color: "var(--indigo)", fontWeight: 600 }}>↓</a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
