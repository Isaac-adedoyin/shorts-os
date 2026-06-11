import { getRenderFilePath } from "@shorts/local-store";
import fs from "node:fs/promises";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reelId: string }> }
) {
  const { reelId } = await params;
  const filePath = getRenderFilePath(reelId);

  try {
    const file = await fs.readFile(filePath);
    return new NextResponse(file, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${reelId}.mp4"`
      }
    });
  } catch {
    return NextResponse.json({ error: "Render not found." }, { status: 404 });
  }
}
