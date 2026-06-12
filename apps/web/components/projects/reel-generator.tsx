"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/button";

export function ReelGenerator({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [angle, setAngle] = useState("");
  const [outputMode, setOutputMode] = useState<"reel" | "video">("reel");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const queueMode = process.env.NEXT_PUBLIC_QUEUE_MODE ?? "inline";

  async function generate() {
    setIsLoading(true);
    setStatus("Creating render job…");
    setIsError(false);

    try {
      const response = await fetch(`/api/projects/${projectId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ angle: angle || undefined, templateKey: "saas_promo", outputMode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error ?? "Failed to queue reel generation.");
      }

      setStatus(
        queueMode === "inline"
          ? "Generation started. A randomized silent video should appear shortly."
          : "Render job queued. The worker will process it."
      );
      router.refresh();
    } catch (error) {
      setIsError(true);
      setStatus(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Angle input */}
      <div className="form-field">
        <label className="form-label">Content angle</label>
        <input
          className="form-input"
          value={angle}
          onChange={(e) => setAngle(e.target.value)}
          placeholder="Leave blank to randomize…"
        />
      </div>

      {/* Mode toggle */}
      <div className="form-field">
        <label className="form-label">Output mode</label>
        <div style={{ display: "flex", gap: "8px" }}>
          {(["reel", "video"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setOutputMode(mode)}
              style={{
                flex: 1, height: "40px", borderRadius: "10px", border: "1px solid",
                fontSize: "13px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
                borderColor: outputMode === mode ? "rgba(99,102,241,0.5)" : "var(--border-strong)",
                background: outputMode === mode ? "rgba(99,102,241,0.12)" : "var(--surface)",
                color: outputMode === mode ? "#a5b4fc" : "var(--text-faint)",
              }}
            >
              {mode === "reel" ? "📱 Reel" : "🎬 Video"}
            </button>
          ))}
        </div>
      </div>

      {/* Status message */}
      {status && (
        <p className={`form-feedback ${isError ? "form-feedback-error" : "form-feedback-success"}`}>
          {status}
        </p>
      )}

      {/* Generate button */}
      <Button
        onClick={generate}
        disabled={isLoading}
        size="lg"
        style={{ width: "100%" }}
      >
        {isLoading ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 1s linear infinite" }}>
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            Queueing…
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            Generate Reel
          </>
        )}
      </Button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
