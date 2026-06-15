import { Card } from "../../components/ui/card";
import { requireUser } from "../../lib/auth";

export const dynamic = "force-dynamic";

function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <span style={{ color: "var(--success)", fontWeight: 700, fontSize: "13px" }}>✓ Configured</span>
  ) : (
    <span style={{ color: "var(--danger)", fontWeight: 700, fontSize: "13px" }}>✗ Missing</span>
  );
}

export default async function SettingsPage() {
  const { user } = await requireUser();

  const checks: Array<{ label: string; ok?: boolean; value?: string }> = [
    { label: "Gemini API Key", ok: !!(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY) },
    { label: "Chrome executable", ok: !!process.env.CHROME_EXECUTABLE },
    { label: "Queue mode", value: process.env.QUEUE_MODE ?? "inline" },
    { label: "Cloudinary cloud", ok: !!process.env.CLOUDINARY_CLOUD_NAME },
  ];

  return (
    <div style={{ maxWidth: "680px" }}>
      <div style={{ marginBottom: "32px" }}>
        <p className="section-label" style={{ marginBottom: "6px" }}>Configuration</p>
        <h1 className="page-title">Settings</h1>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* Account */}
        <Card variant="accent">
          <h2 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px" }}>Account</h2>
          <div style={{
            display: "flex", alignItems: "center", gap: "14px", padding: "14px 16px",
            background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: "10px"
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.3)",
              display: "grid", placeItems: "center", fontWeight: 800, fontSize: "13px", color: "#a5b4fc"
            }}>
              {user.email?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div>
              <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text)" }}>{user.email}</p>
              <p style={{ fontSize: "12px", color: "var(--text-faint)", marginTop: "2px" }}>Local workspace</p>
            </div>
          </div>
        </Card>

        {/* Environment */}
        <Card>
          <h2 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px" }}>Environment</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {checks.map((check) => (
              <div
                key={check.label}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 16px", borderRadius: "10px",
                  background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)"
                }}
              >
                <p style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 500 }}>{check.label}</p>
                {"ok" in check ? (
                  <CheckIcon ok={check.ok ?? false} />
                ) : (
                  <span style={{
                    fontSize: "12px", fontWeight: 600, color: "var(--indigo)",
                    background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)",
                    padding: "3px 10px", borderRadius: "6px"
                  }}>
                    {check.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Workspace mode */}
        <Card>
          <h2 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "12px" }}>Workspace mode</h2>
          <p style={{ fontSize: "13px", color: "var(--text-faint)", lineHeight: 1.7 }}>
            This workspace runs on a local file-backed store. Project settings, assets, reels, hooks, and scripts are persisted to disk. Rendering is handled by a separate worker process.
          </p>
        </Card>

      </div>
    </div>
  );
}
