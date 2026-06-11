"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input } from "./ui";

export function ReelGenerator({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [angle, setAngle] = useState("");
  const [outputMode, setOutputMode] = useState<"reel" | "video">("reel");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const queueMode = process.env.NEXT_PUBLIC_QUEUE_MODE ?? "inline";

  async function generate() {
    setIsLoading(true);
    setStatus("Creating render job...");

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
          ? "Generation started inline. A randomized silent video should appear shortly."
          : "Render job queued. Start the worker to process it."
      );
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Generate Automated Reel</h3>
        <p className="mt-1 text-sm text-slate-400">
          The pipeline randomizes hooks, visual sequences, pacing, subtitles, and CTAs before rendering a silent vertical video.
        </p>
      </div>
      <div className="space-y-3">
        <label className="block text-sm text-slate-300">
          Content angle
          <Input value={angle} onChange={(event) => setAngle(event.target.value)} className="mt-2" placeholder="Leave blank to randomize" />
        </label>
        <div className="flex gap-2">
          <Button type="button" variant={outputMode === "reel" ? "primary" : "secondary"} onClick={() => setOutputMode("reel")}>
            Reel Mode
          </Button>
          <Button type="button" variant={outputMode === "video" ? "primary" : "secondary"} onClick={() => setOutputMode("video")}>
            Video Mode
          </Button>
        </div>
        {status ? <p className="text-sm text-slate-300">{status}</p> : null}
        <Button onClick={generate} disabled={isLoading}>
          {isLoading ? "Queueing..." : "Generate reel"}
        </Button>
      </div>
    </Card>
  );
}
