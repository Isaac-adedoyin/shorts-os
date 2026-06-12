import { getProject, listAssets, listReels } from "@shorts/local-store";
import { Badge, nicheBadgeVariant } from "../../../../components/ui/badge";
import { TabBar } from "../../../../components/ui/tabs";
import { ProjectEditor } from "../../../../components/projects/project-editor";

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

  const tabs = [
    { href: `/dashboard/projects/${projectId}`, label: "Overview" },
    { href: `/dashboard/projects/${projectId}/assets`, label: "Assets" },
    { href: `/dashboard/projects/${projectId}/generate`, label: "Generate" },
    { href: `/dashboard/projects/${projectId}/reels`, label: "Renders" },
  ];

  const completedReels = reels.filter((r) => r.status === "completed").length;

  return (
    <>
      {/* Project header */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <Badge variant={nicheBadgeVariant(project?.niche)}>
            {project?.niche ?? "General"}
          </Badge>
          {project?.target_audience && (
            <Badge variant="default">{project.target_audience}</Badge>
          )}
        </div>
        <h1 className="page-title" style={{ marginBottom: "6px" }}>{project?.name ?? "Project"}</h1>
        <p style={{ fontSize: "14px", color: "var(--text-faint)", maxWidth: "600px", lineHeight: 1.7 }}>
          {project?.description}
        </p>
      </div>

      {/* Stat chips */}
      <div className="stat-row">
        <div className="stat-chip">
          <span className="stat-chip-value">{assets.length}</span>
          <span className="stat-chip-label">Assets</span>
        </div>
        <div className="stat-chip">
          <span className="stat-chip-value">{reels.length}</span>
          <span className="stat-chip-label">Renders</span>
        </div>
        <div className="stat-chip">
          <span className="stat-chip-value">{completedReels}</span>
          <span className="stat-chip-label">Completed</span>
        </div>
        {project?.brand_tone && (
          <div className="stat-chip" style={{ flex: 1, minWidth: "180px" }}>
            <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--text)" }}>{project.brand_tone}</span>
            <span className="stat-chip-label">Brand tone</span>
          </div>
        )}
      </div>

      {/* Tab bar */}
      <TabBar tabs={tabs} activeHref={`/dashboard/projects/${projectId}`} />

      {/* Quick action cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "12px", marginBottom: "32px" }}>
        {[
          { href: `/dashboard/projects/${projectId}/assets`, label: "Media Library", desc: "Upload & manage project assets", icon: "🖼️" },
          { href: `/dashboard/projects/${projectId}/generate`, label: "Generate Reel", desc: "Create an automated video", icon: "⚡" },
          { href: `/dashboard/projects/${projectId}/reels`, label: "View Renders", desc: "Browse completed & queued jobs", icon: "🎬" },
          { href: `/preview/${projectId}`, label: "Phone Preview", desc: "Live mobile preview of the feed", icon: "📱" },
        ].map((action) => (
          <a
            key={action.href}
            href={action.href}
            className="action-card"
          >
            <span style={{ fontSize: "22px", marginBottom: "10px", display: "block" }}>{action.icon}</span>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text)", marginBottom: "4px" }}>{action.label}</p>
            <p style={{ fontSize: "12px", color: "var(--text-faint)" }}>{action.desc}</p>
          </a>
        ))}
      </div>

      {/* Project editor */}
      {project ? <ProjectEditor project={project} /> : null}
    </>
  );
}
