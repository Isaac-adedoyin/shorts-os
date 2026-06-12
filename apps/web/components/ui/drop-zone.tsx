"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type DropZoneProps = {
  projectId: string;
  categoryId?: string;
};

async function extractMetadata(file: File): Promise<{ width?: number; height?: number; durationMs?: number }> {
  if (file.type.startsWith("image/")) {
    const url = URL.createObjectURL(file);
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image metadata failed"));
      image.src = url;
    });
    URL.revokeObjectURL(url);
    return { width: image.width, height: image.height };
  }
  if (file.type.startsWith("video/")) {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Video metadata failed"));
      video.src = url;
    });
    URL.revokeObjectURL(url);
    return { width: video.videoWidth, height: video.videoHeight, durationMs: Math.round(video.duration * 1000) };
  }
  return {};
}

export function DropZone({ projectId, categoryId }: DropZoneProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadFiles(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    setStatus(`Uploading ${files.length} file${files.length > 1 ? "s" : ""}…`);

    try {
      for (const file of files) {
        const meta = await extractMetadata(file);
        const payload = new FormData();
        payload.set("file", file);
        if (categoryId) payload.set("categoryId", categoryId);
        if (meta.width != null) payload.set("width", String(meta.width));
        if (meta.height != null) payload.set("height", String(meta.height));
        if (meta.durationMs != null) payload.set("durationMs", String(meta.durationMs));

        const res = await fetch(`/api/projects/${projectId}/assets`, { method: "POST", body: payload });
        if (!res.ok) throw new Error("Upload failed for: " + file.name);
      }

      setStatus(`✓ ${files.length} asset${files.length > 1 ? "s" : ""} uploaded`);
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/") || f.type.startsWith("audio/")
    );
    uploadFiles(files);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    uploadFiles(files);
  }

  return (
    <div
      className={`drop-zone${dragging ? " dragging" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label="Upload media assets"
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
    >
      {/* Upload icon */}
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: "rgba(99,102,241,0.12)",
        border: "1px solid rgba(99,102,241,0.25)",
        display: "grid", placeItems: "center",
        color: "var(--indigo)"
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 16 12 12 8 16" />
          <line x1="12" y1="12" x2="12" y2="21" />
          <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
        </svg>
      </div>

      <div>
        <p style={{ fontWeight: 600, color: "var(--text)", fontSize: "14px" }}>
          {dragging ? "Drop files here" : "Drag & drop or click to upload"}
        </p>
        <p style={{ color: "var(--text-faint)", fontSize: "12px", marginTop: "4px" }}>
          Images, videos, and audio — any number of files
        </p>
      </div>

      {status && (
        <p style={{ fontSize: "13px", color: uploading ? "var(--text-muted)" : "var(--success)", fontWeight: 500 }}>
          {status}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/*,audio/*"
        style={{ display: "none" }}
        onChange={onInputChange}
      />
    </div>
  );
}
