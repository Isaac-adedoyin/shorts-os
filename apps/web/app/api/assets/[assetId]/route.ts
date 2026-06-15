import { getAsset } from "@shorts/local-store";
import fs from "node:fs/promises";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ assetId: string }> }
) {
  const { assetId } = await params;
  const asset = await getAsset(assetId);

  if (!asset) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  if (asset.public_url && !asset.public_url.includes(`/api/assets/${assetId}`)) {
    if (asset.public_url.startsWith("http://") || asset.public_url.startsWith("https://")) {
      return NextResponse.redirect(asset.public_url);
    }
  }

  try {
    const file = await fs.readFile(asset.storage_path);
    return new NextResponse(file, {
      headers: {
        "Content-Type": asset.mime_type ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });
  } catch {
    return NextResponse.json({ error: "Asset file missing." }, { status: 404 });
  }
}
