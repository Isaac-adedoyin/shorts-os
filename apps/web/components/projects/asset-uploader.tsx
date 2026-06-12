"use client";

import type { AssetCategoryRecord } from "@shorts/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";

type Props = {
  projectId: string;
  categories: AssetCategoryRecord[];
};

type FileMeta = {
  width?: number;
  height?: number;
  durationMs?: number;
};

async function extractMetadata(file: File): Promise<FileMeta> {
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
    return {
      width: video.videoWidth,
      height: video.videoHeight,
      durationMs: Math.round(video.duration * 1000)
    };
  }

  return {};
}

export function AssetUploader({ projectId, categories }: Props) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleUpload(formData: FormData) {
    const files = formData.getAll("files") as File[];
    const categoryId = String(formData.get("categoryId") || "");

    if (!files.length || !files[0]?.name) {
      setStatus("Choose at least one asset.");
      return;
    }

    setIsUploading(true);
    setStatus("Uploading assets...");

    try {
      for (const file of files) {
        const meta = await extractMetadata(file);
        const payload = new FormData();
        payload.set("file", file);
        if (categoryId) {
          payload.set("categoryId", categoryId);
        }
        if (meta.width != null) {
          payload.set("width", String(meta.width));
        }
        if (meta.height != null) {
          payload.set("height", String(meta.height));
        }
        if (meta.durationMs != null) {
          payload.set("durationMs", String(meta.durationMs));
        }

        const response = await fetch(`/api/projects/${projectId}/assets`, {
          method: "POST",
          body: payload
        });

        if (!response.ok) {
          throw new Error("Asset upload failed.");
        }
      }

      setStatus("Upload complete.");
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Upload Media Assets</h3>
        <p className="mt-1 text-sm text-slate-400">
          Upload screenshots, demo videos, brand files, and creator media into the project library.
        </p>
      </div>
      <form action={handleUpload} className="space-y-3">
        <Input name="files" type="file" multiple accept="image/*,video/*,audio/*" />
        <select
          name="categoryId"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100 outline-none"
          defaultValue=""
        >
          <option value="">Auto / uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {status ? <p className="text-sm text-slate-300">{status}</p> : null}
        <Button type="submit" disabled={isUploading}>
          {isUploading ? "Uploading..." : "Upload assets"}
        </Button>
      </form>
    </Card>
  );
}
