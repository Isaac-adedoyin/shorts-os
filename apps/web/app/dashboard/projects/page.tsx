import { listProjects } from "@shorts/local-store";
import Link from "next/link";
import { Badge, nicheBadgeVariant } from "../../../components/ui/badge";
import { NewProjectDrawer } from "../../../components/projects/project-create-form";
import { formatDate } from "../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const projects = await listProjects();

  return (
    <>
      {/* Page header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <p className="section-label" style={{ marginBottom: "6px" }}>Workspace</p>
          <h1 className="page-title">Projects</h1>
        </div>
        <NewProjectDrawer />
      </div>

      {/* Project grid */}
      {projects.length > 0 ? (
        <div className="project-grid">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/dashboard/projects/${project.id}`}
              className="project-card"
              style={{ display: "block", textDecoration: "none" }}
            >
              {/* Top row */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "16px" }}>
                <div
                  style={{
                    width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                    background: "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.18))",
                    border: "1px solid rgba(99,102,241,0.25)",
                    display: "grid", placeItems: "center",
                    fontSize: "15px", fontWeight: 800, color: "#a5b4fc"
                  }}
                >
                  {project.name.charAt(0).toUpperCase()}
                </div>
                <Badge variant={nicheBadgeVariant(project.niche)}>
                  {project.niche ?? "General"}
                </Badge>
              </div>

              {/* Name + description */}
              <h2 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text)", marginBottom: "6px" }}>
                {project.name}
              </h2>
              <p style={{
                fontSize: "13px", color: "var(--text-faint)", lineHeight: 1.6,
                display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                overflow: "hidden", marginBottom: "20px"
              }}>
                {project.description ?? "No description yet."}
              </p>

              {/* Footer row */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
                <p style={{ fontSize: "11px", color: "var(--text-faint)" }}>
                  {formatDate(project.created_at)}
                </p>
                <span style={{ fontSize: "13px", color: "var(--indigo)", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}>
                  Open
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* Empty state */
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: "16px",
          padding: "80px 24px", textAlign: "center",
          background: "var(--surface)", border: "1px dashed var(--border-strong)",
          borderRadius: "20px"
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
            display: "grid", placeItems: "center", color: "var(--indigo)"
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              <line x1="12" y1="11" x2="12" y2="17" /><line x1="9" y1="14" x2="15" y2="14" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>No projects yet</p>
            <p style={{ fontSize: "13px", color: "var(--text-faint)", maxWidth: "340px" }}>
              Create your first project to start building your automated reel pipeline.
            </p>
          </div>
          <NewProjectDrawer />
        </div>
      )}
    </>
  );
}
