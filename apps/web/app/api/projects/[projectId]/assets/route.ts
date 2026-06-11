import { createAsset, listAssets } from "@shorts/local-store";
import { NextResponse } from "next/server";

function detectKind(mimeType: string | null | undefined) {
  if (!mimeType) return "other";
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return "other";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  return NextResponse.json({ assets: await listAssets(projectId) });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required." }, { status: 400 });
  }

  const categoryId = String(formData.get("categoryId") || "") || null;
  const width = Number(formData.get("width") || 0) || null;
  const height = Number(formData.get("height") || 0) || null;
  const durationMs = Number(formData.get("durationMs") || 0) || null;
  const localUserId = process.env.LOCAL_USER_ID ?? "11111111-1111-1111-1111-111111111111";
  const arrayBuffer = await file.arrayBuffer();
  const asset = await createAsset({
    projectId,
    categoryId,
    uploadedBy: localUserId,
    name: file.name,
    mimeType: file.type,
    fileSizeBytes: file.size,
    width,
    height,
    durationMs,
    kind: detectKind(file.type),
    fileName: file.name,
    fileBuffer: new Uint8Array(arrayBuffer)
  });

  return NextResponse.json({ asset });
}
