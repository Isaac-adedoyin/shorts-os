import { listGeneratedScripts, listHooks, listReels } from "@shorts/local-store";
import { ReelGenerator } from "../../../../../components/projects/reel-generator";
import { Card } from "../../../../../components/ui/card";
import { Badge, statusBadgeVariant } from "../../../../../components/ui/badge";
import { TabBar } from "../../../../../components/ui/tabs";
import { formatDate } from "../../../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectGeneratePage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [hooks, scripts, reels] = await Promise.all([
    listHooks(projectId).then((items) => items.slice(0, 5)),
    listGeneratedScripts(projectId).then((items) => items.slice(0, 3)),
    listReels(projectId).then((items) => items.slice(0, 8))
  ]);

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
        <h1 className="page-title">Generate Reel</h1>
      </div>

      <TabBar tabs={tabs} activeHref={`/dashboard/projects/${projectId}/generate`} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }}>

        {/* Left — Generator */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Card variant="accent">
            <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>New Render</h3>
            <p style={{ fontSize: "13px", color: "var(--text-faint)", marginBottom: "20px", lineHeight: 1.6 }}>
              The pipeline randomizes hooks, visual sequences, pacing, and CTAs before rendering a silent vertical video.
            </p>
            <ReelGenerator projectId={projectId} />
          </Card>

          {/* Hooks preview */}
          {hooks.length > 0 && (
            <Card>
              <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "14px", color: "var(--text)" }}>Recent hooks</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {hooks.map((hook, i) => (
                  <div key={hook.id} style={{ padding: "12px 14px", borderRadius: "10px", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                    <p style={{ fontSize: "10px", fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Hook {i + 1}</p>
                    <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.6 }}>{hook.content}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right — Render queue */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Card>
            <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "16px" }}>Render queue</h3>
            {reels.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {reels.map((reel) => (
                  <div key={reel.id} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
                    padding: "12px 14px", borderRadius: "10px",
                    background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)"
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {reel.title ?? "Untitled reel"}
                      </p>
                      <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "2px" }}>
                        {formatDate(reel.created_at)}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                      <Badge variant={statusBadgeVariant(reel.status)}>{reel.status}</Badge>
                      {reel.output_url && (
                        <a href={reel.output_url} target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: "var(--indigo)", fontWeight: 600 }}>
                          Download
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: "13px", color: "var(--text-faint)", padding: "12px 0" }}>
                No renders yet. Generate your first reel to get started.
              </p>
            )}
          </Card>

          {/* Scripts preview */}
          {scripts.length > 0 && (
            <Card>
              <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "14px" }}>Recent scripts</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {scripts.map((script) => (
                  <div key={script.id} style={{ padding: "12px 14px", borderRadius: "10px", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                    <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>{script.title}</p>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.7 }}>{script.script_text}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
