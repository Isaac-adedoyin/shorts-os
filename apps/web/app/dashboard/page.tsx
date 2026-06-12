import { listProjects, listAssets, listReels } from "@shorts/local-store";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const [projects, assets, reels] = await Promise.all([
    listProjects(),
    listAssets(),
    listReels()
  ]);

  return (
    <>
      {/* Hero Section */}
      <div style={{
        position: "relative",
        marginBottom: "40px",
        padding: "40px 48px",
        borderRadius: "24px",
        background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.05) 100%)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        overflow: "hidden",
        boxShadow: "0 20px 40px -10px rgba(0,0,0,0.3)"
      }}>
        {/* Decorative background blurs */}
        <div style={{
          position: "absolute", top: "-50%", right: "-10%", width: "400px", height: "400px",
          background: "radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)",
          filter: "blur(40px)", zIndex: 0, pointerEvents: "none"
        }} />
        <div style={{
          position: "absolute", bottom: "-50%", left: "-10%", width: "300px", height: "300px",
          background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
          filter: "blur(40px)", zIndex: 0, pointerEvents: "none"
        }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--indigo)", marginBottom: "8px", letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Workspace
          </p>
          <h1 style={{ fontSize: "36px", fontWeight: 800, color: "white", marginBottom: "12px", letterSpacing: "-0.02em" }}>
            Welcome back to Shorts OS
          </h1>
          <p style={{ fontSize: "16px", color: "var(--text-muted)", maxWidth: "500px", lineHeight: 1.6 }}>
            Your automated video generation engine is ready. Create new projects, upload assets, and start generating reels.
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px", color: "var(--text)" }}>System Status</h2>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "40px" }}>
        
        {/* Projects Stat */}
        <Link href="/dashboard/projects" className="stat-card hover-scale" style={{ textDecoration: "none", display: "block" }}>
          <div style={{
            background: "rgba(15, 23, 41, 0.6)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "16px",
            padding: "24px",
            position: "relative",
            overflow: "hidden",
            transition: "all 0.2s ease"
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "2px", background: "linear-gradient(90deg, var(--indigo), transparent)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-faint)" }}>Total Projects</p>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(99,102,241,0.1)", color: "var(--indigo)", display: "grid", placeItems: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              </div>
            </div>
            <p style={{ fontSize: "40px", fontWeight: 800, color: "white", lineHeight: 1 }}>{projects.length}</p>
          </div>
        </Link>

        {/* Assets Stat */}
        <Link href="/dashboard/assets" className="stat-card hover-scale" style={{ textDecoration: "none", display: "block" }}>
          <div style={{
            background: "rgba(15, 23, 41, 0.6)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "16px",
            padding: "24px",
            position: "relative",
            overflow: "hidden",
            transition: "all 0.2s ease"
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "2px", background: "linear-gradient(90deg, var(--violet), transparent)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-faint)" }}>Media Assets</p>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(139,92,246,0.1)", color: "var(--violet)", display: "grid", placeItems: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
            </div>
            <p style={{ fontSize: "40px", fontWeight: 800, color: "white", lineHeight: 1 }}>{assets.length}</p>
          </div>
        </Link>

        {/* Reels Stat */}
        <Link href="/dashboard/reels" className="stat-card hover-scale" style={{ textDecoration: "none", display: "block" }}>
          <div style={{
            background: "rgba(15, 23, 41, 0.6)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "16px",
            padding: "24px",
            position: "relative",
            overflow: "hidden",
            transition: "all 0.2s ease"
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "2px", background: "linear-gradient(90deg, var(--sky), transparent)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-faint)" }}>Generated Reels</p>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(56,189,248,0.1)", color: "var(--sky)", display: "grid", placeItems: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
              </div>
            </div>
            <p style={{ fontSize: "40px", fontWeight: 800, color: "white", lineHeight: 1 }}>{reels.length}</p>
          </div>
        </Link>
      </div>

      {/* Quick Actions & Recent Activity (Placeholder structure) */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        
        {/* Quick Actions */}
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px", color: "var(--text)" }}>Quick Links</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Link href="/dashboard/projects" className="btn hover-scale" style={{ 
              display: "flex", alignItems: "center", gap: "12px", background: "var(--surface)", 
              border: "1px solid var(--border)", padding: "16px 20px", borderRadius: "12px",
              color: "var(--text)", textDecoration: "none"
            }}>
              <div style={{ width: 36, height: 36, borderRadius: "10px", background: "rgba(99,102,241,0.1)", color: "var(--indigo)", display: "grid", placeItems: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <p style={{ fontSize: "14px", fontWeight: 600 }}>Create New Project</p>
                <p style={{ fontSize: "12px", color: "var(--text-faint)", marginTop: "2px" }}>Start a fresh rendering pipeline</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </Link>

            <Link href="/dashboard/reels" className="btn hover-scale" style={{ 
              display: "flex", alignItems: "center", gap: "12px", background: "var(--surface)", 
              border: "1px solid var(--border)", padding: "16px 20px", borderRadius: "12px",
              color: "var(--text)", textDecoration: "none"
            }}>
              <div style={{ width: 36, height: 36, borderRadius: "10px", background: "rgba(139,92,246,0.1)", color: "var(--violet)", display: "grid", placeItems: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <p style={{ fontSize: "14px", fontWeight: 600 }}>View Render Queue</p>
                <p style={{ fontSize: "12px", color: "var(--text-faint)", marginTop: "2px" }}>Check status of background jobs</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </Link>
          </div>
        </div>

        {/* System Health */}
        <div>
           <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px", color: "var(--text)" }}>System Health</h2>
          <div style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "16px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px",
            textAlign: "center",
            height: "172px"
          }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(52, 211, 153, 0.1)", display: "grid", placeItems: "center", marginBottom: "16px", color: "var(--success)" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "4px" }}>Engine Online</p>
            <p style={{ fontSize: "13px", color: "var(--text-faint)" }}>Local rendering backend is ready.</p>
          </div>
        </div>

      </div>

      <style>{`
        .hover-scale {
          transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .hover-scale:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -10px rgba(0,0,0,0.5);
        }
        .stat-card:hover {
          border-color: rgba(255, 255, 255, 0.15) !important;
          background: rgba(20, 30, 50, 0.6) !important;
        }
      `}</style>
    </>
  );
}
